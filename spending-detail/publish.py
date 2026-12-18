import gzip, hashlib, json, pathlib, subprocess, sys, time, urllib.parse, urllib.request, urllib.error
root=pathlib.Path(__file__).resolve().parent
api="https://firebasehosting.googleapis.com/v1beta1"
sites=["poupe-mais-6a07f","poupmais"]
path="/assets/chunks/ChartsPage-QIXKSM7E.js"
expected="d1ef2f4c9a066f97c88c5c1bdfddc99c76eb071dcd3c440e155e636e58ac2272"
def public():
 req=urllib.request.Request("https://poupmais.web.app"+path+"?spenddetail=1",headers={"Cache-Control":"no-cache"})
 with urllib.request.urlopen(req,timeout=30) as r:return r.read()
source=public()
assert hashlib.sha256(source).hexdigest()==expected,"Versão pública mudou. Revisão necessária."
s=source.decode()
anchor="function ChartsPage(){"
assert s.count(anchor)==1
s=s.replace(anchor,(root/"detail.js").read_text()+"\n"+anchor,1)
anchor='loading?h("p",{role:"status"},"Carregando movimentações…"):error?h("p",{role:"alert"},error):h(React.Fragment,{},'
assert s.count(anchor)==1
s=s.replace(anchor,anchor+'\n      h(SpendDetail,{eligible:filtered}),',1)
subprocess.run(["node","--input-type=module","--check"],input=s,text=True,check=True)
data=s.encode()
print("Módulo validado",len(data),flush=True)
if "--publish" not in sys.argv:sys.exit()
token=subprocess.run(["gcloud","auth","print-access-token"],capture_output=True,text=True,check=True).stdout.strip()
def call(method,path,payload=None,binary=None):
 url=path if path.startswith("https://") else api+path
 headers={"Authorization":"Bearer "+token}
 body=None
 if payload is not None:body=json.dumps(payload).encode();headers["Content-Type"]="application/json"
 if binary is not None:body=binary;headers["Content-Type"]="application/octet-stream"
 if method in ("POST","PATCH") and body is None:body=b""
 req=urllib.request.Request(url,data=body,headers=headers,method=method)
 try:
  with urllib.request.urlopen(req,timeout=90) as r:raw=r.read()
 except urllib.error.HTTPError as e:raise RuntimeError("Firebase HTTP "+str(e.code)+" "+urllib.parse.urlparse(url).path) from None
 if binary is not None:return {}
 return json.loads(raw) if raw else {}
def active(site):
 return call("GET",f"/sites/{site}/releases?pageSize=1")["releases"][0]["version"]["name"]
def listing(v):
 out={};page=None
 while True:
  q="?pageSize=1000&status=ACTIVE"+("&pageToken="+urllib.parse.quote(page,safe="") if page else "")
  res=call("GET","/"+v+"/files"+q)
  for f in res.get("files",[]):
   if f.get("path") and f.get("hash"):out[f["path"]]=f["hash"]
  page=res.get("nextPageToken")
  if not page:return out
versions=[active(site) for site in sites]
files=[listing(v) for v in versions]
assert files[0]==files[1] and path in files[0] and "/index.html" in files[0],"Sites divergentes"
config=call("GET","/"+versions[0])["config"]
blob=gzip.compress(data,compresslevel=9,mtime=0);digest=hashlib.sha256(blob).hexdigest()
files[0][path]=digest
new=call("POST",f"/sites/{sites[0]}/versions",{"config":config})["name"]
res=call("POST","/"+new+":populateFiles",{"files":files[0]})
assert all(d==digest for d in res.get("uploadRequiredHashes",[]))
if res.get("uploadRequiredHashes"):
 url=res["uploadUrl"];assert url.startswith("https://upload-firebasehosting.googleapis.com/")
 call("POST",url+"/"+digest,binary=blob)
call("PATCH","/"+new+"?update_mask=status",{"status":"FINALIZED"})
assert [active(site) for site in sites]==versions,"Versão alterada durante publicação"
call("POST",f"/sites/{sites[0]}/releases?versionName="+urllib.parse.quote(new,safe=""))
print("Publicado original",flush=True)
op=call("POST",f"/sites/{sites[1]}/versions:clone",{"sourceVersion":new,"finalize":True})
for _ in range(90):
 if op.get("done"):break
 time.sleep(2);op=call("GET","/"+op["name"])
assert op.get("done") and "error" not in op
v=op["response"]["name"]
assert v.startswith(f"sites/{sites[1]}/versions/") and active(sites[1])==versions[1]
call("POST",f"/sites/{sites[1]}/releases?versionName="+urllib.parse.quote(v,safe=""))
print("Publicado endereço curto",flush=True)

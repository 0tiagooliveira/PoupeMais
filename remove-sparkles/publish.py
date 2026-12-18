#!/usr/bin/env python3
import gzip,hashlib,importlib.util,pathlib,subprocess,sys,time,urllib.parse
root=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("hosting",root.parent/"modern-overlay/deploy-modern-pierre-rest.py")
h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
original_site="poupe-mais-6a07f"; short="poupmais"
path="/assets/chunks/chunk-RQZ44AFC.js"
token=h.access_token()
def active(site):
 return h.call(token,"GET",f"/sites/{site}/releases?pageSize=1")["releases"][0]["version"]["name"]
source=active(original_site); target=active(short)
files=h.list_files(token,source); other=h.list_files(token,target)
if files!=other:raise RuntimeError("Os sites diferem. Revisar antes de sincronizar.")
h.WEB="https://"+original_site+".web.app"
data=h.public(path)
if hashlib.sha256(data).hexdigest()!="50379eb2bfebba31a9e4d47416338dbd00195f1240df5cc840e949690c716e5c":raise RuntimeError("Biblioteca de ícones divergente")
s=data.decode()
if s.count('var m=e(We)')!=1 or 'name:"sparkles"' not in s or 'm as J' not in s:raise RuntimeError("Ícone não identificado")
s=s.replace('var m=e(We)','var m=()=>null',1).encode()
subprocess.run(["node","--input-type=module","--check"],input=s,check=True)
print("Versões verificadas",source,target,flush=True)
if "--publish" not in sys.argv:sys.exit(0)
config=h.call(token,"GET","/"+source)["config"]
blob=gzip.compress(s,compresslevel=9,mtime=0);digest=hashlib.sha256(blob).hexdigest()
files[path]=digest
new=h.call(token,"POST",f"/sites/{original_site}/versions",{"config":config})["name"]
result=h.call(token,"POST","/"+new+":populateFiles",{"files":files})
needed=result.get("uploadRequiredHashes",[])
if any(x!=digest for x in needed):raise RuntimeError("Arquivos inesperados no upload")
if needed:
 url=result["uploadUrl"]
 if not url.startswith("https://upload-firebasehosting.googleapis.com/"):raise RuntimeError("URL inesperada")
 h.call(token,"POST",url+"/"+digest,binary=blob)
h.call(token,"PATCH","/"+new+"?update_mask=status",{"status":"FINALIZED"})
if active(original_site)!=source or active(short)!=target:raise RuntimeError("Versão alterada")
h.call(token,"POST",f"/sites/{original_site}/releases?versionName="+urllib.parse.quote(new,safe=""))
print("Publicado no endereço original",new,flush=True)
op=h.call(token,"POST",f"/sites/{short}/versions:clone",{"sourceVersion":new,"finalize":True})
for _ in range(60):
 if op.get("done"):break
 time.sleep(2);op=h.call(token,"GET","/"+op["name"])
if not op.get("done") or "error" in op:raise RuntimeError("Cópia não concluída")
v=op["response"]["name"]
if not v.startswith(f"sites/{short}/versions/") or active(short)!=target:raise RuntimeError("Destino mudou")
h.call(token,"POST",f"/sites/{short}/releases?versionName="+urllib.parse.quote(v,safe=""))
print("Publicado no endereço curto",v,flush=True)

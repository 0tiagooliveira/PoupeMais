#!/usr/bin/env python3
import gzip,hashlib,importlib.util,pathlib,re,subprocess,sys,urllib.parse
root=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("hosting",root.parent/"modern-overlay/deploy-modern-pierre-rest.py")
h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
def verify(path,data,files):
    for level in range(1,10):
        packed=gzip.compress(data,compresslevel=level,mtime=0)
        for os in (3,255):
            if hashlib.sha256(packed[:9]+bytes([os])+packed[10:]).hexdigest()==files.get(path):return
    raise RuntimeError("Arquivo divergente: "+path)
def once(s,a,b):
    if s.count(a)!=1:raise RuntimeError("Trecho divergente: "+a[:80])
    return s.replace(a,b,1)
def main():
    token=h.access_token()
    def active():return h.call(token,"GET",f"/sites/{h.SITE}/releases?pageSize=1")["releases"][0]["version"]["name"]
    version=active()
    original=h.call(token,"GET","/"+version)
    files=h.list_files(token,version)
    app=h.public("/assets/app.js?v=20261218-accounts-cards-3")
    page=h.public("/index.html")
    tx=h.public("/assets/chunks/TransactionsPage-XYQPDNDK.js")
    for path,data in [("/assets/app.js",app),("/index.html",page),("/assets/chunks/TransactionsPage-XYQPDNDK.js",tx)]:verify(path,data,files)
    app=once(app.decode(),"./chunks/TransactionsPage-XYQPDNDK.js","./chunks/TransactionsPage-URLV1.js")
    route='(0,E.jsx)(cl,{path:"/transactions/account/:accountId",element:(0,E.jsx)(ic,{title:"Extrato da conta"})})'
    app=once(app,route,route+',(0,E.jsx)(cl,{path:"/transactions/conta/:accountId",element:(0,E.jsx)(ic,{title:"Extrato da conta"})})')
    page=once(page.decode(),"/assets/app.js?v=20261218-accounts-cards-3","/assets/app.js?v=20261218-urls-1")
    import tempfile
    with tempfile.TemporaryDirectory() as d:
        a=pathlib.Path(d)/"tx.js";b=pathlib.Path(d)/"patched.js";a.write_bytes(tx)
        subprocess.run([sys.executable,str(root/"patch.py"),str(a),str(b)],check=True)
        patched=b.read_bytes()
    changes={"/assets/app.js":app.encode(),"/index.html":page.encode(),
             "/assets/chunks/TransactionsPage-URLV1.js":patched,
             "/assets/chunks/poup-url-v1.js":(root/"poup-url-v1.js").read_bytes()}
    blobs={}
    for path,data in changes.items():
        if path.endswith(".js"):subprocess.run(["node","--input-type=module","--check"],input=data,check=True)
        blob=gzip.compress(data,compresslevel=9,mtime=0);digest=hashlib.sha256(blob).hexdigest()
        files[path]=digest;blobs[digest]=blob
    print("Versão base",version,"arquivos validados",len(changes))
    if "--publish" not in sys.argv:return
    if active()!=version:raise RuntimeError("Versão alterada")
    new=h.call(token,"POST",f"/sites/{h.SITE}/versions",{"config":original["config"]})["name"]
    result=h.call(token,"POST","/"+new+":populateFiles",{"files":files})
    upload=result.get("uploadUrl","")
    if not upload.startswith("https://upload-firebasehosting.googleapis.com/") or any(x not in blobs for x in result.get("uploadRequiredHashes",[])):raise RuntimeError("Upload inesperado")
    for digest in result.get("uploadRequiredHashes",[]):h.call(token,"POST",upload+"/"+digest,binary=blobs[digest])
    h.call(token,"PATCH","/"+new+"?update_mask=status",{"status":"FINALIZED"})
    if active()!=version:raise RuntimeError("Outra publicação ocorreu")
    h.call(token,"POST",f"/sites/{h.SITE}/releases?versionName="+urllib.parse.quote(new,safe=""))
    print("Publicado",new)
if __name__=="__main__":main()

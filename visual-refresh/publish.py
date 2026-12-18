#!/usr/bin/env python3
"""Publish account and credit-card interfaces while retaining the existing Hosting release."""
import gzip,hashlib,importlib.util,pathlib,subprocess,sys,urllib.parse
root=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("hosting",root.parent/"modern-overlay/deploy-modern-pierre-rest.py")
h=importlib.util.module_from_spec(spec)
spec.loader.exec_module(h)
def replace(s,old,new):
    if s.count(old)!=1:raise RuntimeError("Referência inesperada: "+old)
    return s.replace(old,new,1)
def verify(path,data,files):
    for level in range(1,10):
        packed=gzip.compress(data,compresslevel=level,mtime=0)
        for os in (3,255):
            if hashlib.sha256(packed[:9]+bytes([os])+packed[10:]).hexdigest()==files.get(path):return
    raise RuntimeError("Arquivo público divergente: "+path)
def main():
    token=h.access_token()
    def active():
        return h.call(token,"GET",f"/sites/{h.SITE}/releases?pageSize=1")["releases"][0]["version"]["name"]
    version=active()
    if not version.startswith(f"sites/{h.SITE}/versions/"):raise RuntimeError("Versão inválida")
    original=h.call(token,"GET","/"+version)
    files=h.list_files(token,version)
    if len(files)<200:raise RuntimeError("Versão moderna ausente")
    app=h.public("/assets/app.js?verify="+version.rsplit("/",1)[-1])
    page=h.public("/index.html")
    verify("/assets/app.js",app,files)
    verify("/index.html",page,files)
    app=replace(app.decode(),"./chunks/Dashboard-D6EOLGD2.js","./chunks/poup-dashboard-v1.js")
    import re
    page,n=re.subn(r'/assets/app\.js\?v=[^"\']+',"/assets/app.js?v=20261218-visual-1",page.decode())
    if n!=1 or "poup-theme-v1.css" in page:raise RuntimeError("Entrada inesperada")
    page=replace(page,"</head>",'<link rel="stylesheet" href="/poup-theme-v1.css"/></head>')
    changes={"/assets/app.js":app.encode(),"/index.html":page.encode(),
      "/assets/chunks/poup-dashboard-v1.js":(root/"dashboard.js").read_bytes(),
      "/poup-theme-v1.css":(root/"theme.css").read_bytes()}
    for path,data in changes.items():
        if path.endswith(".js"):subprocess.run(["node","--input-type=module","--check"],input=data,check=True)
    blobs={}
    for path,data in changes.items():
        blob=gzip.compress(data,compresslevel=9,mtime=0)
        digest=hashlib.sha256(blob).hexdigest()
        files[path]=digest
        blobs[digest]=blob
    print("Base",version,"|",len(files),"arquivos | módulos validados")
    if "--publish" not in sys.argv:return
    if active()!=version or not isinstance(original.get("config"),dict):raise RuntimeError("Versão mudou")
    new=h.call(token,"POST",f"/sites/{h.SITE}/versions",{"config":original["config"]})["name"]
    if not new.startswith(f"sites/{h.SITE}/versions/"):raise RuntimeError("Versão inválida")
    result=h.call(token,"POST","/"+new+":populateFiles",{"files":files})
    needed=result.get("uploadRequiredHashes",[])
    upload=result.get("uploadUrl","")
    if not upload.startswith("https://upload-firebasehosting.googleapis.com/") or any(x not in blobs for x in needed):raise RuntimeError("Upload inesperado")
    for digest in needed:h.call(token,"POST",upload+"/"+digest,binary=blobs[digest])
    h.call(token,"PATCH","/"+new+"?update_mask=status",{"status":"FINALIZED"})
    if active()!=version:raise RuntimeError("Outra publicação ocorreu")
    h.call(token,"POST",f"/sites/{h.SITE}/releases?versionName="+urllib.parse.quote(new,safe=""))
    print("Publicação concluída:",new)
if __name__=="__main__":main()

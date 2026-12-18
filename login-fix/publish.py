#!/usr/bin/env python3
import gzip,hashlib,importlib.util,pathlib,subprocess,sys,urllib.parse
root=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("hosting",root.parent/"modern-overlay/deploy-modern-pierre-rest.py")
h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
def once(s,a,b):
    if s.count(a)!=1:raise RuntimeError("Trecho divergente: "+a[:60])
    return s.replace(a,b,1)
def verify(path,data,files):
    for level in range(1,10):
        p=gzip.compress(data,compresslevel=level,mtime=0)
        for os in (3,255):
            if hashlib.sha256(p[:9]+bytes([os])+p[10:]).hexdigest()==files.get(path):return
    raise RuntimeError("Arquivo divergente: "+path)
def run(site, publish):
    h.SITE=site;h.WEB="https://"+site+".web.app"
    token=h.access_token()
    def active():return h.call(token,"GET",f"/sites/{site}/releases?pageSize=1")["releases"][0]["version"]["name"]
    version=active(); original=h.call(token,"GET","/"+version);files=h.list_files(token,version)
    app=h.public("/assets/app.js");wrapper=h.public("/assets/chunks/LoginPage-DTCVHVE3.js");chunk=h.public("/assets/chunks/chunk-BXS7IJFQ.js")
    verify("/assets/app.js",app,files)
    for data,expected in [(wrapper,"13a657ecf88d163cabd126bf5d5213a21c530e9434af12d46f5dfc6d62c6c9c2"),(chunk,"7968ecbbbd5d42547a164fb480ce10d46fccac841a45b5675c4df770597efeb9")]:
        if hashlib.sha256(data).hexdigest()!=expected:raise RuntimeError("Conteúdo do login divergente")
    chunk=once(chunk.decode(),'(0,e.jsxs)("span",{className:"inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[.18em] text-primary",children:[(0,e.jsx)(F,{size:14}),"Seu dinheiro, mais claro"]}),',"")
    wrapper=once(wrapper.decode(),"./chunk-BXS7IJFQ.js","./login-layout-no-tag-v1.js")
    app=once(app.decode(),"./chunks/LoginPage-DTCVHVE3.js","./chunks/LoginPage-no-tag-v1.js")
    changes={"/assets/app.js":app.encode(),"/assets/chunks/LoginPage-no-tag-v1.js":wrapper.encode(),"/assets/chunks/login-layout-no-tag-v1.js":chunk.encode()}
    blobs={}
    for path,data in changes.items():
        subprocess.run(["node","--input-type=module","--check"],input=data,check=True)
        blob=gzip.compress(data,compresslevel=9,mtime=0);digest=hashlib.sha256(blob).hexdigest()
        files[path]=digest;blobs[digest]=blob
    print(site,"base",version,flush=True)
    if not publish:return
    new=h.call(token,"POST",f"/sites/{site}/versions",{"config":original["config"]})["name"]
    result=h.call(token,"POST","/"+new+":populateFiles",{"files":files})
    upload=result.get("uploadUrl","")
    if (result.get("uploadRequiredHashes") and not upload.startswith("https://upload-firebasehosting.googleapis.com/")) or any(x not in blobs for x in result.get("uploadRequiredHashes",[])):raise RuntimeError("Upload inesperado")
    for digest in result.get("uploadRequiredHashes",[]):h.call(token,"POST",upload+"/"+digest,binary=blobs[digest])
    h.call(token,"PATCH","/"+new+"?update_mask=status",{"status":"FINALIZED"})
    if active()!=version:raise RuntimeError("Outra publicação ocorreu")
    h.call(token,"POST",f"/sites/{site}/releases?versionName="+urllib.parse.quote(new,safe=""))
    print("Publicado",site,new,flush=True)
if __name__=="__main__":
    for site in (("poupmais",) if "--short-only" in sys.argv else ("poupe-mais-6a07f","poupmais")):run(site,"--publish" in sys.argv)

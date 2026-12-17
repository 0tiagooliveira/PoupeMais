#!/usr/bin/env python3
import argparse,gzip,hashlib,importlib.util,pathlib,subprocess,time,urllib.parse
root=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("hosting",root.parent/"modern-overlay/deploy-modern-pierre-rest.py")
h=importlib.util.module_from_spec(spec)
spec.loader.exec_module(h)
prefix="/assets/chunks/"
def once(s,old,new):
    if s.count(old)!=1:raise RuntimeError("Assinatura inesperada: "+old[:65])
    return s.replace(old,new,1)
def fetch(path):
    b=h.public(path)
    if b!=h.public(path+"?check="+str(time.time_ns())):raise RuntimeError("Arquivo público divergente: "+path)
    return b.decode()
def jscheck(b):
    subprocess.run(["node","--input-type=module","--check"],input=b,check=True)
def make_changes():
    import urllib.request
    page=urllib.request.urlopen("https://poupe-mais-6a07f.web.app/?verify="+str(time.time_ns()),timeout=30).read().decode()
    old='/assets/app.js?v=20261217-audit-1'
    if page.count(old)!=1:raise RuntimeError("Entrada inesperada")
    page=page.replace(old,'/assets/app.js?v=20261217-cards-2')
    import re
    page,count=re.subn(r'<script\b[^>]*\bsrc=["\']/?pierre-insights\.js[^"\']*["\'][^>]*>\s*</script>',"",page,flags=re.I)
    if count<1:raise RuntimeError("Painel de insights não encontrado")
    app=h.public("/assets/app.js?verify="+str(time.time_ns())).decode()
    old_import="./chunks/poup-audit-ui.js"
    if app.count(old_import)!=1:raise RuntimeError("Importação inesperada")
    app=app.replace(old_import,"./chunks/poup-audit-cards.js")
    return {"/index.html":page.encode(),"/assets/app.js":app.encode(),"/assets/chunks/poup-audit-cards.js":(root/"audit-v2.js").read_bytes()}
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--publish",action="store_true")
    args=parser.parse_args()
    token=h.access_token()
    def active():
        return h.call(token,"GET",f"/sites/{h.SITE}/releases?pageSize=1")["releases"][0]["version"]["name"]
    version=active()
    if not version.startswith(f"sites/{h.SITE}/versions/"):raise RuntimeError("Versão inválida")
    original=h.call(token,"GET","/"+version)
    files=h.list_files(token,version)
    if len(files)<200 or "/assets/app.js" not in files:raise RuntimeError("Versão moderna ausente")
    changes=make_changes()
    blobs={}
    for path,data in changes.items():
        if path.endswith('.js'):jscheck(data)
        blob=gzip.compress(data,compresslevel=9,mtime=0)
        digest=hashlib.sha256(blob).hexdigest()
        files[path]=digest
        blobs[digest]=blob
    print("Base",version,"|",len(files),"arquivos |",len(changes),"módulos validados")
    if not args.publish:return
    if active()!=version or not isinstance(original.get("config"),dict):raise RuntimeError("Versão mudou")
    new=h.call(token,"POST",f"/sites/{h.SITE}/versions",{"config":original["config"]})["name"]
    if not new.startswith(f"sites/{h.SITE}/versions/"):raise RuntimeError("Versão inválida")
    result=h.call(token,"POST","/"+new+":populateFiles",{"files":files})
    needed=result.get("uploadRequiredHashes",[])
    upload=result.get("uploadUrl","")
    if any(x not in blobs for x in needed) or not upload.startswith("https://upload-firebasehosting.googleapis.com/"):raise RuntimeError("Upload inesperado")
    for x in needed:h.call(token,"POST",upload+"/"+x,binary=blobs[x])
    h.call(token,"PATCH","/"+new+"?update_mask=status",{"status":"FINALIZED"})
    if active()!=version:raise RuntimeError("Outra publicação ocorreu; versão não lançada")
    h.call(token,"POST",f"/sites/{h.SITE}/releases?versionName="+urllib.parse.quote(new,safe=""))
    print("Publicação concluída:",new)
if __name__=="__main__":main()

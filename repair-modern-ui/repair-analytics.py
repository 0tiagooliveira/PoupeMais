#!/usr/bin/env python3
"""Publish configurable analytics and readable notification history to existing Hosting."""
import argparse
import gzip
import hashlib
import importlib.util
import pathlib
import subprocess
import time
import urllib.parse

root = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("hosting", root.parent / "modern-overlay/deploy-modern-pierre-rest.py")
h = importlib.util.module_from_spec(spec)
spec.loader.exec_module(h)
charts = "/assets/chunks/ChartsPage-QIXKSM7E.js"
notices = "/assets/chunks/chunk-ICS2N6SL.js"

def once(s, old, new):
    if s.count(old) != 1:
        raise RuntimeError("Assinatura inesperada: " + old[:65])
    return s.replace(old, new, 1)

def check_js(data):
    subprocess.run(["node","--input-type=module","--check"],input=data,check=True)

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--publish",action="store_true")
    args=p.parse_args()
    token=h.access_token()
    def active():
        return h.call(token,"GET",f"/sites/{h.SITE}/releases?pageSize=1")["releases"][0]["version"]["name"]
    version=active()
    if not version.startswith(f"sites/{h.SITE}/versions/"):
        raise RuntimeError("Versão inválida")
    original=h.call(token,"GET","/"+version)
    files=h.list_files(token,version)
    if len(files)<200 or charts not in files or notices not in files:
        raise RuntimeError("Arquivos esperados ausentes")
    public=h.public(notices)
    if public!=h.public(notices+"?check="+str(time.time_ns())):
        raise RuntimeError("Respostas públicas divergentes")
    n=public.decode()
    helper='''function noticeText(value,type){
      if(value && typeof value==="object") value=value.message||value.description||value.title||"";
      const text=typeof value==="string"?value.trim():"";
      return text||(type==="error"?"Erro sem detalhes registrado pelo aplicativo.":"Aviso sem detalhes registrado pelo aplicativo.");
    }
    '''
    n=once(n,'...a,timestamp:new Date(a.timestamp)','...a,message:noticeText(a.message||a.description||a.title||a.error,a.type),timestamp:new Date(a.timestamp)')
    n=once(n,'(r,a="info",i=5e3,p=!0)=>{let l=','(r,a="info",i=5e3,p=!0)=>{r=noticeText(r,a);let l=')
    n=helper+n
    c=(root/"charts.js").read_bytes()
    check_js(c)
    check_js(n.encode())
    patch={charts:c,notices:n.encode()}
    blobs={}
    for path,data in patch.items():
        blob=gzip.compress(data,compresslevel=9,mtime=0)
        digest=hashlib.sha256(blob).hexdigest()
        files[path]=digest
        blobs[digest]=blob
    print("Base",version,"|",len(files),"arquivos preservados | 2 módulos validados")
    if not args.publish:
        print("Diagnóstico apenas")
        return
    if active()!=version or not isinstance(original.get("config"),dict):
        raise RuntimeError("Versão mudou; publicação cancelada")
    new=h.call(token,"POST",f"/sites/{h.SITE}/versions",{"config":original["config"]})["name"]
    if not new.startswith(f"sites/{h.SITE}/versions/"):
        raise RuntimeError("Versão inválida")
    result=h.call(token,"POST","/"+new+":populateFiles",{"files":files})
    needed=result.get("uploadRequiredHashes",[])
    upload=result.get("uploadUrl","")
    if any(x not in blobs for x in needed) or not upload.startswith("https://upload-firebasehosting.googleapis.com/"):
        raise RuntimeError("Upload inesperado")
    for x in needed:
        h.call(token,"POST",upload+"/"+x,binary=blobs[x])
    h.call(token,"PATCH","/"+new+"?update_mask=status",{"status":"FINALIZED"})
    if active()!=version:
        raise RuntimeError("Outra publicação ocorreu; versão não lançada")
    h.call(token,"POST",f"/sites/{h.SITE}/releases?versionName="+urllib.parse.quote(new,safe=""))
    print("Publicação concluída:",new)

if __name__=="__main__":
    main()

#!/usr/bin/env python3
"""Patch the currently published modern UI, preserving all other Hosting files."""
import importlib.util
import pathlib
import re
import sys
import gzip
import hashlib
import urllib.parse

HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("hosting", HERE.parent / "modern-overlay/deploy-modern-pierre-rest.py")
hosting = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hosting)

ASSETS = "/assets/chunks/"
BANK = "OpenFinancePage-DKDAF4D5.js"
MONTH = "chunk-LKSGARXS.js"
BACKEND = "chunk-F2M252FV.js"
TRANSACTIONS = "TransactionsPage-XYQPDNDK.js"

def fetch(name):
    return hosting.public(ASSETS + name).decode("utf-8")

def replace_exact(text, old, new, count):
    if text.count(old) != count:
        raise RuntimeError("Versão inesperada: " + old[:65])
    return text.replace(old, new)

def verify_base(path, data, files):
    # Hosting hashes cover compressed upload bytes and cannot reliably be
    # reproduced across gzip implementations. Compare two live responses
    # with cache-busting and require the path in the active Hosting version.
    import time
    if path not in files:
        raise RuntimeError("Arquivo ausente na versão ativa: " + path)
    fresh = hosting.public(path + "?repair_check=" + str(time.time_ns()))
    if fresh != data:
        raise RuntimeError("Respostas públicas divergentes: " + path)

def patches(files):
    bank = fetch(BANK)
    month = fetch(MONTH)
    backend = fetch(BACKEND)
    transactions = fetch(TRANSACTIONS)
    app = hosting.public("/assets/app.js?v=20260913-5").decode("utf-8")
    for name, source in [(BANK,bank),(MONTH,month),(BACKEND,backend),(TRANSACTIONS,transactions)]:
        verify_base(ASSETS+name, source.encode(), files)
    verify_base("/assets/app.js", app.encode(), files)
    if "PluggyConnect" not in bank or "calendar-pop" not in month or "PLUGGY_AUTH_FAILED" not in backend:
        raise RuntimeError("A versão publicada mudou. Revisão manual necessária.")
    if BANK not in app or MONTH not in transactions:
        raise RuntimeError("Referências dos módulos inesperadas.")
    transactions = replace_exact(transactions, 'e.readOnly||e.provider==="pluggy"', 'e.readOnly', 3)
    app = replace_exact(app, 'z.data().readOnly||z.data().provider==="pluggy"', 'z.data().readOnly', 1)
    # Keep account/data deletion exports used by settings. Disable obsolete bank endpoints.
    marker = ",m=async()=>"
    if backend.count(marker) != 1 or not backend.rstrip().endswith('export{o as a,c as b,d as c,p as d,u as e,m as f,l as g};'):
        raise RuntimeError("Módulo de serviços inesperado.")
    tail = backend[backend.index(marker):]
    backend = ('var o=()=>({mode:"backend",apiUrl:"https://southamerica-east1-gen-lang-client-0689136674.cloudfunctions.net/openFinance"}),'
               'c=async()=>[],d=async()=>{throw new Error("Use o conector Pierre.")},'
               'p=d,u=d' + tail)
    return {
        ASSETS+BANK: (HERE/"banks.js").read_bytes(),
        ASSETS+MONTH: (HERE/"month.js").read_bytes(),
        ASSETS+BACKEND: backend.encode(),
        ASSETS+TRANSACTIONS: transactions.encode(),
        "/assets/app.js": app.encode(),
    }

def main():
    token = hosting.access_token()
    site = hosting.SITE
    releases = hosting.call(token,"GET",f"/sites/{site}/releases?pageSize=1").get("releases",[])
    version = releases[0]["version"]["name"] if releases else ""
    if not version.startswith(f"sites/{site}/versions/"):
        raise RuntimeError("Versão de produção desconhecida.")
    original = hosting.call(token,"GET","/"+version)
    files = hosting.list_files(token,version)
    if len(files)<200 or any(path not in files for path in ["/index.html","/assets/app.js"]+[ASSETS+n for n in [BANK,MONTH,BACKEND,TRANSACTIONS]]):
        raise RuntimeError("Arquivos de produção inesperados.")
    changes = patches(files)
    blobs = {}
    updated = dict(files)
    for path,data in changes.items():
        blob = gzip.compress(data,compresslevel=9,mtime=0)
        digest = hashlib.sha256(blob).hexdigest()
        updated[path] = digest
        blobs[digest] = blob
    print(f"Base {version}, {len(files)} arquivos preservados, {len(changes)} alterados.")
    if "--publish" not in sys.argv:
        print("Diagnóstico apenas.")
        return
    latest = hosting.call(token,"GET",f"/sites/{site}/releases?pageSize=1")["releases"][0]["version"]["name"]
    if latest != version or not isinstance(original.get("config"),dict):
        raise RuntimeError("A versão mudou ou a configuração está ausente.")
    new = hosting.call(token,"POST",f"/sites/{site}/versions",{"config":original["config"]})["name"]
    if not new.startswith(f"sites/{site}/versions/"):
        raise RuntimeError("Nova versão inválida.")
    result = hosting.call(token,"POST","/"+new+":populateFiles",{"files":updated})
    needed = result.get("uploadRequiredHashes",[])
    upload = result.get("uploadUrl","")
    if not upload.startswith("https://upload-firebasehosting.googleapis.com/") or any(h not in blobs for h in needed):
        raise RuntimeError("Upload inesperado.")
    for digest in needed:
        hosting.call(token,"POST",upload+"/"+digest,binary=blobs[digest])
    hosting.call(token,"PATCH","/"+new+"?update_mask=status",{"status":"FINALIZED"})
    latest = hosting.call(token,"GET",f"/sites/{site}/releases?pageSize=1")["releases"][0]["version"]["name"]
    if latest != version:
        raise RuntimeError("Outra publicação ocorreu durante o envio. Versão não lançada.")
    hosting.call(token,"POST",f"/sites/{site}/releases?versionName="+urllib.parse.quote(new,safe=""))
    print("Publicação concluída:",new)

if __name__ == "__main__":
    main()

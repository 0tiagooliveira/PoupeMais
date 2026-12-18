#!/usr/bin/env python3
"""Expose every item contributing to a card invoice. No Firestore writes."""
import argparse
import gzip
import hashlib
import importlib.util
import pathlib
import time
import urllib.parse

root = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("hosting", root.parent / "modern-overlay/deploy-modern-pierre-rest.py")
h = importlib.util.module_from_spec(spec)
spec.loader.exec_module(h)
path = "/assets/chunks/CreditCardsPage-SOPOYL4F.js"

def once(s, old, new):
    if s.count(old) != 1:
        raise RuntimeError("Assinatura inesperada: " + old[:70])
    return s.replace(old, new, 1)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--publish", action="store_true")
    args = parser.parse_args()
    token = h.access_token()
    def active():
        return h.call(token, "GET", f"/sites/{h.SITE}/releases?pageSize=1")["releases"][0]["version"]["name"]
    version = active()
    if not version.startswith(f"sites/{h.SITE}/versions/"):
        raise RuntimeError("Versão inválida")
    original = h.call(token, "GET", "/" + version)
    files = h.list_files(token, version)
    if len(files) < 200 or path not in files:
        raise RuntimeError("Versão moderna não encontrada")
    data = h.public(path)
    if data != h.public(path + "?check=" + str(time.time_ns())):
        raise RuntimeError("Respostas públicas divergentes")
    s = data.decode("utf-8")
    s = once(s, "d.transactions.slice(0,5).map", "d.transactions.map")
    s = once(s, 'children:"Nesta fatura"', 'children:["Itens da fatura · ",d?.transactions.length||0," · Despesas ",p((d?.transactions||[]).filter(t=>t.type==="expense").reduce((v,t)=>v+Number(t.amount),0))," · Créditos ",p((d?.transactions||[]).filter(t=>t.type!=="expense").reduce((v,t)=>v+Number(t.amount),0))]')
    s = once(s, 'children:p(a.amount)', 'children:(a.type==="expense"?"":"Crédito: ")+p(a.amount)')
    blob = gzip.compress(s.encode(), compresslevel=9, mtime=0)
    digest = hashlib.sha256(blob).hexdigest()
    print("Versão base", version, "| um módulo alterado |", len(files), "arquivos preservados")
    if not args.publish:
        return
    if active() != version or not isinstance(original.get("config"), dict):
        raise RuntimeError("Versão mudou; publicação cancelada")
    new = h.call(token, "POST", f"/sites/{h.SITE}/versions", {"config": original["config"]})["name"]
    if not new.startswith(f"sites/{h.SITE}/versions/"):
        raise RuntimeError("Versão inválida")
    files[path] = digest
    result = h.call(token, "POST", "/" + new + ":populateFiles", {"files": files})
    needed = result.get("uploadRequiredHashes", [])
    upload = result.get("uploadUrl", "")
    if any(x != digest for x in needed) or not upload.startswith("https://upload-firebasehosting.googleapis.com/"):
        raise RuntimeError("Upload inesperado")
    for x in needed:
        h.call(token, "POST", upload + "/" + x, binary=blob)
    h.call(token, "PATCH", "/" + new + "?update_mask=status", {"status": "FINALIZED"})
    if active() != version:
        raise RuntimeError("Outra publicação ocorreu; versão não lançada")
    h.call(token, "POST", f"/sites/{h.SITE}/releases?versionName=" + urllib.parse.quote(new, safe=""))
    print("Publicação concluída:", new)

if __name__ == "__main__":
    main()

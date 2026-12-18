#!/usr/bin/env python3
import importlib.util,pathlib,urllib.parse,time,json,subprocess,urllib.request
root=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("hosting",root.parent/"modern-overlay/deploy-modern-pierre-rest.py")
h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
token=h.access_token()
target="poupmais"
source=h.call(token,"GET",f"/sites/{h.SITE}/releases?pageSize=1")["releases"][0]["version"]["name"]
releases=h.call(token,"GET",f"/sites/{target}/releases?pageSize=1").get("releases",[])
if releases: raise RuntimeError("Destino já possui publicação. Revisar antes de substituir.")
op=h.call(token,"POST",f"/sites/{target}/versions:clone",{"sourceVersion":source,"finalize":True})
for _ in range(60):
    if op.get("done"): break
    time.sleep(2)
    op=h.call(token,"GET","/"+op["name"])
if not op.get("done") or "error" in op:raise RuntimeError("Clonagem não concluída")
version=op["response"]["name"]
if not version.startswith(f"sites/{target}/versions/"):raise RuntimeError("Versão inesperada")
h.call(token,"POST",f"/sites/{target}/releases?versionName="+urllib.parse.quote(version,safe=""))
print("Publicado em https://poupmais.web.app",version)
req=urllib.request.Request("https://identitytoolkit.googleapis.com/admin/v2/projects/poupe-mais-6a07f/config",headers={"Authorization":"Bearer "+token})
try:
    with urllib.request.urlopen(req,timeout=20) as r: config=json.load(r)
    print("Domínio autorizado no Firebase Auth:", "poupmais.web.app" in config.get("authorizedDomains",[]))
except Exception as e: print("Não foi possível verificar autorização do domínio:",type(e).__name__)

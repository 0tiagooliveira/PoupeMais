import importlib.util,pathlib,urllib.parse,time
root=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location("hosting",root.parent/"modern-overlay/deploy-modern-pierre-rest.py")
h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
t=h.access_token()
def active(site):return h.call(t,"GET",f"/sites/{site}/releases?pageSize=1")["releases"][0]["version"]["name"]
source=active("poupe-mais-6a07f")
target=active("poupmais")
if source!="sites/poupe-mais-6a07f/versions/dabdcf2f54078e82" or target!="sites/poupmais/versions/1cc067cd551345b7":raise RuntimeError("Versão mudou; revisar")
op=h.call(t,"POST","/sites/poupmais/versions:clone",{"sourceVersion":source,"finalize":True})
for _ in range(60):
 if op.get("done"):break
 time.sleep(2);op=h.call(t,"GET","/"+op["name"])
if not op.get("done") or "error" in op:raise RuntimeError("Cópia não concluída")
v=op["response"]["name"]
if not v.startswith("sites/poupmais/versions/") or active("poupmais")!=target:raise RuntimeError("Destino mudou")
h.call(t,"POST","/sites/poupmais/releases?versionName="+urllib.parse.quote(v,safe=""))
print("Publicado no endereço curto",v)

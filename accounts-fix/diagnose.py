import json,subprocess,urllib.request,urllib.error,collections
P="poupe-mais-6a07f"
def cmd(*a):return subprocess.check_output(a,text=True).strip()
token=cmd("gcloud","auth","print-access-token")
email=cmd("gcloud","config","get-value","account")
def req(url,body=None):
 h={"Authorization":"Bearer "+token,"Content-Type":"application/json"}
 q=urllib.request.Request(url,data=json.dumps(body).encode() if body is not None else None,headers=h)
 try:
  with urllib.request.urlopen(q,timeout=30) as r:return json.load(r)
 except urllib.error.HTTPError as e:raise RuntimeError("HTTP "+str(e.code)) from None
def val(v):
 for k in ("stringValue","integerValue","doubleValue","booleanValue","timestampValue"):
  if k in v:return v[k]
 return None
try:
 a=req("https://identitytoolkit.googleapis.com/v1/projects/"+P+"/accounts:lookup",{"email":[email]})
 users=a.get("users",[])
 if len(users)!=1:raise RuntimeError("Conta Firebase não localizada de forma única")
 uid=users[0]["localId"]
 base="https://firestore.googleapis.com/v1/projects/"+P+"/databases/(default)/documents/users/"+uid+"/"
 def docs(col):
  out=[];page=""
  while True:
   data=req(base+col+"?pageSize=300"+("&pageToken="+urllib.parse.quote(page,safe="") if page else ""))
   for d in data.get("documents",[]):out.append((d["name"].split("/")[-1],{k:val(v) for k,v in d.get("fields",{}).items()}))
   page=data.get("nextPageToken","")
   if not page:return out
 accounts=docs("accounts");cards=docs("credit_cards");tx=docs("transactions")
 print("Contas:",[(d.get("name"),d.get("type"),d.get("balance")) for _,d in accounts])
 print("Cartões:",[{k:d.get(k) for k in ("name","brand","limit","closingDay","dueDay","source","readOnly","invoiceBalance")} for _,d in cards])
 ids={i for i,_ in cards}
 groups=collections.Counter()
 for _,d in tx:
  if d.get("isIgnored"):continue
  if str(d.get("date",""))[:7]!="2026-12":continue
  groups[(d.get("accountId") in ids,d.get("cardId") in ids,d.get("sourceType"),str(d.get("accountName") or ""),str(d.get("cardName") or ""))]+=1
 print("Associações dezembro:",list(groups.items())[:35])
except Exception as e:print("Diagnóstico indisponível:",str(e)[:180])

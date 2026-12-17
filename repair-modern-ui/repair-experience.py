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
    notice=fetch(prefix+"chunk-ICS2N6SL.js")
    helper='''function noticeText(value,type){
      if(value&&typeof value==="object")value=value.message||value.description||value.title||"";
      const text=typeof value==="string"?value.trim():"";
      return text||(type==="error"?"Erro sem detalhes registrado pelo aplicativo.":"Aviso sem detalhes registrado pelo aplicativo.");
    }
    '''
    notice=once(notice,'...a,timestamp:new Date(a.timestamp)','...a,message:noticeText(a.message||a.description||a.title||a.error,a.type),timestamp:new Date(a.timestamp)')
    notice=once(notice,'(r,a="info",i=5e3,p=!0)=>{let l=','(r,a="info",i=5e3,p=!0,details)=>{r=noticeText(r,a);let l=')
    notice=once(notice,'addToHistory:p}','addToHistory:p,details}')
    notice=helper+notice
    app=fetch("/assets/app.js")
    app=once(app,'children:u.message','children:(0,_.jsx)(AuditNotice,{notice:u})')
    app='import {AuditNotice} from "./chunks/poup-audit-ui.js";\n'+app
    rules=fetch(prefix+"chunk-RWDQO7NA.js")
    rules=once(rules,'await p.collection("users").doc(f.uid).collection("automation_rules").add(a)','let ruleRef=await p.collection("users").doc(f.uid).collection("automation_rules").add(a)')
    rules=once(rules,',T&&T(a)',';T&&T(a)')
    rules=once(rules,'L&&await se(a)','L&&await se(a,ruleRef.id)')
    begin=rules.index("se=async t=>")
    finish=rules.index("};return(0,e.jsx)(G,",begin)+1
    replacement='''se=async (t,ruleId)=>{
      try{
        const snap=await p.collection("users").doc(f.uid).collection("transactions").orderBy("date","desc").limit(500).get();
        const batch=p.batch(),rows=[],condition=q(t.conditions.descriptionContains);
        for(const doc of snap.docs){
          const old=doc.data();
          if(old.readOnly||!old.description||!q(old.description).includes(condition))continue;
          if(t.conditions.accountId&&old.accountId!==t.conditions.accountId)continue;
          if(t.conditions.amountMin&&old.amount<parseFloat(t.conditions.amountMin))continue;
          if(t.conditions.amountMax&&old.amount>parseFloat(t.conditions.amountMax))continue;
          const patch={};
          if(t.actions.categoryId)patch.category=t.actions.categoryId;
          if(t.actions.renameTo)patch.description=t.actions.renameTo;
          if(t.actions.isIgnored!==undefined)patch.isIgnored=t.actions.isIgnored;
          const changes=auditChanges(old,patch);
          const actual=Object.fromEntries(Object.entries(changes).map(([k,v])=>[k,v.after]));
          if(!Object.keys(actual).length)continue;
          batch.update(doc.ref,actual);
          rows.push({id:doc.id,description:old.description,date:old.date,changes});
        }
        if(!rows.length){r("Nenhuma transação anterior corresponde aos critérios da regra.","info");return}
        await batch.commit();
        try{
          const auditKey=await saveAudit(f.uid,{ruleId,condition:t.conditions.descriptionContains,rows});
          r(rows.length+" transações antigas foram atualizadas com a regra.","success",5000,true,{auditKey});
        }catch{
          r(rows.length+" transações atualizadas. Não foi possível salvar os detalhes locais.","warning");
        }
      }catch(error){
        console.error("[AUTOMATION_RULE_ERROR]",error);
        r("Erro ao aplicar regra a transações anteriores.","warning");
      }
    }'''
    rules=rules[:begin]+replacement+rules[finish:]
    rules='''import {saveAudit} from "./poup-audit-ui.js";
    function auditChanges(old,patch){
      const out={};
      for(const [field,after] of Object.entries(patch)){
        const before=field==="isIgnored"?!!old[field]:old[field]??"";
        if(!Object.is(before,after))out[field]={before,after};
      }
      return out;
    }
    '''+rules
    ai=fetch(prefix+"AIAnalysisPage-O2UUU4TP.js")
    begin=ai.index('}catch(d){let b=d instanceof Error?d.message:')
    end=ai.index('}finally{_(!1)}',begin)
    ai=ai[:begin]+'''}catch(d){
      const b=localMentor(o,u);
      F(i=>[...i,{role:"assistant",content:b,timestamp:new Date}]);
      c("Serviço de IA indisponível. Resposta local exibida.","info");
    '''+ai[end:]
    ai='import {localMentor} from "./poup-mentor.js";\n'+ai
    return {
      "/assets/app.js":app.encode(),
      prefix+"chunk-ICS2N6SL.js":notice.encode(),
      prefix+"chunk-RWDQO7NA.js":rules.encode(),
      prefix+"AIAnalysisPage-O2UUU4TP.js":ai.encode(),
      prefix+"ChartsPage-QIXKSM7E.js":(root/"charts.js").read_bytes(),
      prefix+"poup-audit-ui.js":(root/"audit.js").read_bytes(),
      prefix+"poup-mentor.js":(root/"mentor.js").read_bytes(),
    }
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
        jscheck(data)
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

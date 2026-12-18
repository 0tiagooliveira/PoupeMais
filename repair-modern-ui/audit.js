import {b as useAuth} from "./chunk-44VRH273.js";
import {a as reactModule} from "./chunk-BCFAKGEX.js";
import {c as interop} from "./chunk-7SZRL6FY.js";
const React=interop(reactModule(),1),h=React.createElement;
function database(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open("poup-rule-audit",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("audits");
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
export async function saveAudit(uid,record){
  const db=await database(),key=uid+":"+crypto.randomUUID();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("audits","readwrite");
    tx.objectStore("audits").put({...record,createdAt:new Date().toISOString()},key);
    tx.oncomplete=()=>{db.close();resolve(key)};
    tx.onerror=()=>{db.close();reject(tx.error)};
    tx.onabort=()=>{db.close();reject(tx.error)};
  });
}
async function readAudit(key){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction("audits","readonly"),req=tx.objectStore("audits").get(key);
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
    tx.oncomplete=()=>db.close();
  });
}
const labels={category:"Categoria",description:"Descrição",isIgnored:"Oculto"};
const fmt=(field,value)=>field==="isIgnored"?(value?"Sim":"Não"):String(value??"Sem valor");
export function AuditNotice({notice}){
  const {currentUser}=useAuth();
  const ref=React.useRef(null),[record,setRecord]=React.useState(null),[status,setStatus]=React.useState("");
  const message=String(notice.message||"Aviso");
  const clickable=!!notice.details?.auditKey||/regra|aç[õo]es automáticas|transações antigas/i.test(message);
  const open=async()=>{
    setRecord(null);setStatus("Carregando detalhes…");ref.current?.showModal();
    if(!notice.details?.auditKey){setStatus("Esta execução antiga não registrou os valores anteriores. Confira a regra e os lançamentos no extrato.");return}
    if(!currentUser?.uid||!notice.details.auditKey.startsWith(currentUser.uid+":")){setStatus("Detalhes indisponíveis para esta conta.");return}
    try{const data=await readAudit(notice.details.auditKey);setRecord(data||null);setStatus(data?"":"Detalhes indisponíveis neste navegador.")}
    catch{setStatus("Não foi possível carregar os detalhes neste navegador.")}
  };
  if(!clickable)return h("span",{},message);
  return h(React.Fragment,{},
    h("button",{type:"button",onClick:open,style:{textAlign:"left",color:"var(--primary,#078653)",textDecoration:"underline",fontWeight:600}},message+" · Ver detalhes"),
    h("dialog",{ref,style:{position:"fixed",inset:0,margin:"auto",width:"min(600px,calc(100vw - 24px))",maxHeight:"85vh",overflowY:"auto",border:"1px solid #cadbd2",borderRadius:18,padding:20,background:"var(--surface-solid,#fff)",color:"var(--text-primary,#19352b)"},onClick:e=>{if(e.target===ref.current)ref.current.close()}},
      h("div",{style:{display:"flex",justifyContent:"space-between",gap:12}},h("strong",{style:{fontSize:19}},"Detalhes da regra"),h("button",{type:"button",onClick:()=>ref.current.close(),"aria-label":"Fechar"},"Fechar")),
      h("p",{style:{margin:"10px 0",fontSize:13}},message),
      status&&h("p",{role:"status"},status),
      record&&h(React.Fragment,{},h("p",{style:{fontSize:13}},"Texto buscado: "+record.condition),
        h("p",{style:{fontSize:12,opacity:.7}},"Detalhes salvos neste navegador. A busca retroativa considera os últimos 500 lançamentos."),
        ...record.rows.map((row,i)=>h("article",{key:row.id||i,style:{borderTop:"1px solid #dce5df",padding:"12px 0"}},
          h("strong",{},row.description||"Lançamento"),h("div",{style:{fontSize:12,opacity:.75}},String(row.date||"").slice(0,10)),
          ...Object.entries(row.changes).map(([field,v])=>h("p",{key:field,style:{fontSize:13,marginTop:5}},(labels[field]||field)+": "+fmt(field,v.before)+" → "+fmt(field,v.after)))))),
      h("div",{style:{marginTop:14,display:"flex",gap:14}},
        h("a",{href:"#/automation-rules",onClick:()=>ref.current.close(),style:{color:"var(--primary,#078653)"}},"Ver regras automáticas"),
        h("a",{href:"#/transactions",onClick:()=>ref.current.close(),style:{color:"var(--primary,#078653)"}},"Ver extrato"))));
}

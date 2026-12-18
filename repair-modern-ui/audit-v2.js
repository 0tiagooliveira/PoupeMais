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
const relevant=message=>/regra|aç[õo]es automáticas|transações antigas/i.test(message);
const card={display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,width:"100%",textAlign:"left",padding:"12px 14px",border:"1px solid #d6e7df",borderRadius:12,background:"#f2faf6",color:"#174b37",cursor:"pointer",font:"inherit",boxSizing:"border-box"};
const pill={display:"inline-flex",alignItems:"center",padding:"4px 8px",borderRadius:8,fontSize:12,overflowWrap:"anywhere"};
export function AuditNotice({notice}){
  const {currentUser}=useAuth();
  const ref=React.useRef(null),[record,setRecord]=React.useState(null),[status,setStatus]=React.useState("");
  const message=String(notice.message||"Aviso");
  if(!notice.details?.auditKey&&!relevant(message))return h("span",{},message);
  const open=async e=>{
    e.stopPropagation();setRecord(null);setStatus("Carregando alterações…");ref.current?.showModal();
    if(!notice.details?.auditKey){setStatus("Este aviso antigo não contém os lançamentos nem os valores anteriores. Não é possível confirmar quais campos mudaram.");return}
    if(!currentUser?.uid||!notice.details.auditKey.startsWith(currentUser.uid+":")){setStatus("Detalhes indisponíveis para esta conta.");return}
    try{const data=await readAudit(notice.details.auditKey);setRecord(data||null);setStatus(data?"":"Os detalhes não estão disponíveis neste navegador.")}
    catch{setStatus("Não foi possível carregar os detalhes neste navegador.")}
  };
  const close=()=>ref.current?.close();
  const rows=(record?.rows||[]).map((row,i)=>{
    const fields=Object.entries(row.changes||{}).map(([field,v])=>
      h("div",{key:field,style:{display:"grid",gap:5,borderTop:"1px solid #e4ece7",paddingTop:8}},
        h("strong",{style:{fontSize:12}},labels[field]||field),
        h("div",{style:{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}},
          h("span",{style:{...pill,background:"#f1f3f2",color:"#53635a"}},"Antes · "+fmt(field,v.before)),
          h("span",{"aria-hidden":true},"→"),
          h("span",{style:{...pill,background:"#dff4e7",color:"#165635"}},"Depois · "+fmt(field,v.after)))));
    return h("article",{key:row.id||i,style:{border:"1px solid #dce7e0",borderRadius:14,padding:14,display:"grid",gap:9}},
      h("div",{},h("strong",{style:{fontSize:14}},row.description||"Lançamento"),
        h("div",{style:{fontSize:12,color:"#52695d"}},String(row.date||"").slice(0,10))),...fields);
  });
  return h(React.Fragment,{},
    h("button",{type:"button",onClick:open,style:card},
      h("span",{style:{display:"grid",gap:4}},h("strong",{style:{fontSize:13}},"Alteração automática"),
        h("span",{style:{fontSize:12,fontWeight:400,color:"#426555"}},message)),
      h("span",{"aria-hidden":true,style:{fontSize:22,lineHeight:1,flexShrink:0}},"›")),
    h("dialog",{ref,onClick:e=>{e.stopPropagation();if(e.target===ref.current)close()},style:{position:"fixed",inset:0,margin:"auto",width:"min(560px, calc(100vw - 32px))",maxWidth:"calc(100vw - 32px)",maxHeight:"min(720px,85dvh)",overflowY:"auto",boxSizing:"border-box",border:"1px solid #d6e7df",borderRadius:20,padding:0,background:"#fff",color:"#193b2c",boxShadow:"0 16px 50px #173c3033"}},
      h("section",{style:{padding:22,display:"grid",gap:14}},
        h("header",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10}},
          h("div",{},h("div",{style:{fontSize:11,fontWeight:700,color:"#08764d",letterSpacing:1}},"HISTÓRICO DA REGRA"),h("h2",{style:{fontSize:22,margin:"4px 0"}},"O que foi alterado")),
          h("button",{type:"button",onClick:close,"aria-label":"Fechar detalhes",style:{border:0,borderRadius:20,background:"#e7f5ed",color:"#21563b",padding:"8px 12px",cursor:"pointer"}},"✕")),
        h("p",{style:{fontSize:13,margin:0,color:"#496657"}},message),
        status&&h("div",{role:"status",style:{background:"#fff5dc",border:"1px solid #f0dfb1",borderRadius:12,padding:14,fontSize:13,color:"#694b17"}},status),
        record&&h(React.Fragment,{},
          h("div",{style:{display:"flex",gap:8,flexWrap:"wrap"}},
            h("span",{style:{...pill,background:"#e5f5eb",color:"#17603b"}},record.rows.length+" lançamento(s)"),
            h("span",{style:{...pill,background:"#f0f3f1"}},"Regra: "+(record.condition||"Sem filtro informado"))),
          ...rows,h("p",{style:{fontSize:12,color:"#52695d",margin:0}},"Detalhes disponíveis neste navegador.")),
        h("button",{type:"button",onClick:close,style:{border:0,borderRadius:12,background:"#08764d",color:"white",padding:"11px 16px",fontWeight:600,cursor:"pointer"}},"Concluir"))));
}

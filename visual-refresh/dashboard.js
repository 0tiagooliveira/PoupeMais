import {b as useAuth} from "./chunk-44VRH273.js";
import {b as db} from "./chunk-GX4UVSAK.js";
import {a as reactModule} from "./chunk-BCFAKGEX.js";
import {c as interop} from "./chunk-7SZRL6FY.js";
import {Dashboard as OriginalDashboard} from "./Dashboard-D6EOLGD2.js";
const React=interop(reactModule(),1),h=React.createElement;
const money=n=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(Number(n)||0);
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const key=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
const shift=(d,n)=>new Date(d.getFullYear(),d.getMonth()+n,1);
const label=d=>new Intl.DateTimeFormat("pt-BR",{month:"long",year:"numeric"}).format(d);
const short=d=>new Intl.DateTimeFormat("pt-BR",{month:"short"}).format(d).replace(".","");
const icons={
 wallet:"M3 6h17v14H3z M3 6l13-3v3 M16 12h5v4h-5z",
 income:"M12 19V5 M6 11l6-6 6 6",expense:"M12 5v14 M6 13l6 6 6-6",
 chart:"M4 19V5 M4 19h16 M8 15l4-5 4 3 5-8",
 arrow:"M5 12h14 M13 6l6 6-6 6",chevron:"M9 6l6 6-6 6",
 card:"M3 6h18v12H3z M3 10h18",clock:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2"
};
function icon(n){return h("svg",{viewBox:"0 0 24 24",width:20,height:20,fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},h("path",{d:icons[n]}))}
function aggregate(rows,month){
 let income=0,expense=0,pending=0;const categories=new Map();
 for(const t of rows){
  if(t.isIgnored||String(t.date||"").slice(0,7)!==month)continue;
  const amount=Math.abs(Number(t.amount)||0),desc=norm(t.description),cat=norm(t.category);
  if(!Number.isFinite(amount))continue;
  if(t.status==="pending")pending+=amount;
  if(t.sourceType==="technical"||/^(aplicacao rdb|resgate rdb|pagamento de fatura|pagamento de cartao)/.test(desc)||t.isInternalTransfer===true||t.transferType==="internal")continue;
  if(t.type==="income")income+=amount;
  if(t.type==="expense"){expense+=amount;const name=t.category||"Sem categoria";categories.set(name,(categories.get(name)||0)+amount)}
 }
 return {income,expense,pending,categories:[...categories].sort((a,b)=>b[1]-a[1])};
}
export function Dashboard(){
 const {currentUser}=useAuth();
 const [data,setData]=React.useState({accounts:[],rows:[],loading:true,error:false});
 const [month,setMonth]=React.useState(()=>shift(new Date(),0)),[details,setDetails]=React.useState(false);
 React.useEffect(()=>{
  if(!currentUser?.uid)return;
  const root=db.collection("users").doc(currentUser.uid);
  let accounts=null,rows=null,failed=false;
  const sync=()=>setData({accounts:accounts||[],rows:rows||[],loading:!failed&&(accounts===null||rows===null),error:failed});
  const error=()=>{failed=true;sync()};
  const a=root.collection("accounts").onSnapshot(s=>{accounts=s.docs.map(d=>({id:d.id,...d.data()}));sync()},error);
  const b=root.collection("transactions").onSnapshot(s=>{rows=s.docs.map(d=>({id:d.id,...d.data()}));sync()},error);
  return()=>{a();b()};
 },[currentUser?.uid]);
 const totals=aggregate(data.rows,key(month));
 const history=Array.from({length:6},(_,i)=>{const d=shift(month,i-5);return {d,...aggregate(data.rows,key(d))}});
 const max=Math.max(1,...history.flatMap(x=>[x.income,x.expense]));
 const brl=data.accounts.filter(a=>!a.currency||a.currency==="BRL");
 const balance=brl.reduce((s,a)=>s+(Number(a.balance)||0),0);
 const metric=(title,value,kind,sub)=>h("article",{className:"pd-metric "+kind},h("span",{className:"pd-icon"},icon(kind)),h("div",{},h("p",{},title),h("strong",{},value),h("small",{},sub)));
 return h("div",{className:"pdash"},
  h("div",{className:"pd-heading"},h("div",{},h("p",{className:"pd-eyebrow"},"VISÃO FINANCEIRA"),h("h1",{},"Olá, "+(currentUser?.displayName?.split(" ")[0]||"Tiago")),h("p",{className:"pd-muted"},"Uma visão clara do seu dinheiro.")),
   h("div",{className:"pd-period"},h("button",{type:"button","aria-label":"Mês anterior",onClick:()=>setMonth(d=>shift(d,-1))},"‹"),h("span",{},label(month)),h("button",{type:"button","aria-label":"Próximo mês",onClick:()=>setMonth(d=>shift(d,1))},"›"))),
  data.error&&h("p",{role:"alert",className:"pd-error"},"Não foi possível carregar todos os dados. Atualize a página para tentar novamente."),
  data.loading?h("p",{role:"status",className:"pd-muted"},"Carregando sua visão financeira…"):h(React.Fragment,{},
   h("section",{className:"pd-top"},
    h("article",{className:"pd-balance"},h("div",{className:"pd-balance-top"},h("span",{className:"pd-wallet-icon"},icon("wallet")),h("span",{},"CONTAS E CARTEIRAS")),
     h("div",{},h("p",{},"Saldo registrado hoje"),h("strong",{},brl.length?money(balance):"—")),
     h("a",{href:"#/connected-banks"},"Ver contas ",icon("arrow"))),
    h("div",{className:"pd-metrics"},
     metric("Entradas",money(totals.income),"income","Registros do mês"),
     metric("Saídas",money(totals.expense),"expense","Registros do mês"),
     metric("Resultado",money(totals.income-totals.expense),"chart","Entradas menos saídas"))),
   h("div",{className:"pd-panels"},
    h("section",{className:"pd-panel pd-trend"},
     h("div",{className:"pd-panel-head"},h("div",{},h("p",{className:"pd-eyebrow"},"EVOLUÇÃO"),h("h2",{},"Fluxo mensal"),h("p",{className:"pd-muted"},"Entradas e saídas nos últimos seis meses."))),
     h("div",{className:"pd-legend"},h("span",{},h("i",{className:"pd-in"}),"Entradas"),h("span",{},h("i",{className:"pd-out"}),"Saídas")),
     h("div",{className:"pd-chart",role:"img","aria-label":history.map(x=>label(x.d)+", entradas "+money(x.income)+", saídas "+money(x.expense)).join("; ")},
      ...history.map(x=>h("div",{key:key(x.d),className:"pd-column "+(key(x.d)===key(month)?"selected":"")},
       h("div",{className:"pd-bars"},h("i",{className:"pd-in",style:{height:Math.max(1,x.income/max*100)+"%"}}),h("i",{className:"pd-out",style:{height:Math.max(1,x.expense/max*100)+"%"}})),h("span",{},short(x.d))))),
     h("p",{className:"pd-foot"},"Aplicações, resgates e pagamentos de fatura são excluídos. Confira transferências entre contas para interpretar o resultado.")),
    h("section",{className:"pd-panel pd-cats"},h("div",{className:"pd-panel-head"},h("div",{},h("p",{className:"pd-eyebrow"},"DISTRIBUIÇÃO"),h("h2",{},"Maiores gastos"))),
     totals.categories.length? h("div",{className:"pd-catlist"},...totals.categories.slice(0,4).map(([name,value],i)=>h("div",{key:name,className:"pd-cat"},
      h("div",{},h("span",{},name),h("strong",{},money(value))),h("div",{className:"pd-track"},h("i",{style:{width:(value/Math.max(1,totals.expense)*100)+"%",background:["#087f63","#32a387","#70bca3","#9acbb6"][i]}}))))):
      h("p",{className:"pd-muted"},"Sem despesas classificadas neste mês."),
     h("a",{className:"pd-textlink",href:"#/transactions"},"Ver movimentações ",icon("arrow")))),
   h("section",{className:"pd-more"},h("button",{type:"button",onClick:()=>setDetails(!details),"aria-expanded":details},h("span",{},h("strong",{},"Planejamento e detalhes"),h("small",{},"Acesse as ferramentas completas da visão geral.")),h("span",{className:details?"open":""},icon("chevron"))),
    details&&h(OriginalDashboard)))); 
}

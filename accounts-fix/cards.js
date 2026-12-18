import {a as CardModal} from "./chunk-6RMW4O4I.js";
import {a as cardStyle} from "./chunk-PCWAQNI5.js";
import {a as useCards} from "./chunk-VMKED6T7.js";
import {b as useAuth} from "./chunk-44VRH273.js";
import {a as reactModule} from "./chunk-BCFAKGEX.js";
import {b as db} from "./chunk-GX4UVSAK.js";
import {c as interop} from "./chunk-7SZRL6FY.js";
const React=interop(reactModule(),1), h=React.createElement;
const money=n=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(Number(n)||0);
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const date=v=>{if(!v)return null;const s=String(v);const m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],+m[2]-1,+m[3]):new Date(v)};
const dayLabel=d=>d.toLocaleDateString("pt-BR");
const monthLabel=d=>new Intl.DateTimeFormat("pt-BR",{month:"long",year:"numeric"}).format(d);
const icons={
 card:"M3 6h18v12H3z M3 10h18", plus:"M12 5v14 M5 12h14", left:"M15 18l-6-6 6-6",
 right:"M9 18l6-6-6-6", search:"M10 17a7 7 0 1 1 0-14 7 7 0 0 1 0 14z M15 15l6 6",
 receipt:"M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2z M8 9h8 M8 13h8",
 edit:"M4 20l4-1 12-12-3-3L5 16z", grid:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"
};
function icon(name,size=20){return h("svg",{width:size,height:size,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},h("path",{d:icons[name]}))}
const css=`
.pcui{--pc-surface:var(--surface-solid,#fff);--pc-border:var(--border-color,#dce6e0);--pc-text:var(--text-primary,#173c2b);--pc-muted:var(--text-secondary,#617569);--pc-green:#087b50;color:var(--pc-text);display:grid;gap:20px;padding-bottom:80px;min-width:0}
.pcui *{box-sizing:border-box}.pcui button,.pcui input,.pcui select{font:inherit}.pcui button{cursor:pointer}.pcui button:disabled{opacity:.4;cursor:default}.pcui button:focus-visible,.pcui input:focus-visible,.pcui select:focus-visible{outline:2px solid #0b9862;outline-offset:3px}
.pc-head,.pc-row,.pc-between{display:flex;align-items:center;justify-content:space-between;gap:12px}.pc-head{flex-wrap:wrap}.pcui h1,.pcui h2,.pcui p{margin:0}.pcui h1{font-size:clamp(25px,4vw,34px);letter-spacing:-.045em;font-weight:700}.pcui h2{font-size:20px;letter-spacing:-.035em;font-weight:650}.pc-sub{font-size:13px;color:var(--pc-muted);line-height:1.5}.pc-kicker{font-size:10px;letter-spacing:.12em;font-weight:750;color:var(--pc-green);text-transform:uppercase}
.pc-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--pc-border);border-radius:12px;background:var(--pc-surface);color:var(--pc-text);padding:10px 14px;font-weight:600;font-size:13px;min-height:40px}.pc-primary{background:#087b50;color:white;border-color:#087b50}.pc-btn:hover:not(:disabled){filter:brightness(.96)}
.pc-cards{display:flex;gap:12px;overflow:auto;padding:3px 3px 8px;scroll-snap-type:x proximity}.pc-card{flex:0 0 min(260px,80%);border:2px solid transparent;border-radius:20px;text-align:left;color:white;min-height:116px;padding:16px;display:grid;align-content:space-between;gap:14px;scroll-snap-align:start;box-shadow:0 5px 14px #142e2418}.pc-card[aria-pressed=true]{outline:2px solid #0b9862;outline-offset:2px}.pc-card small{font-size:11px;opacity:.85}.pc-card strong{font-size:19px;letter-spacing:-.025em;overflow-wrap:anywhere}.pc-cardmark{font-weight:700;font-size:15px}.pc-card-actions{display:flex;gap:8px;flex-wrap:wrap}
.pc-panel{background:var(--pc-surface);border:1px solid var(--pc-border);border-radius:22px;padding:clamp(15px,2.5vw,24px);min-width:0;box-shadow:0 5px 20px #1639260a}.pc-summary{display:grid;gap:18px}.pc-summary-main{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap}.pc-big{font-size:clamp(29px,5vw,43px);font-weight:750;letter-spacing:-.055em;color:var(--pc-green);font-variant-numeric:tabular-nums}.pc-badge{font-size:11px;font-weight:650;border-radius:20px;background:#e1f3e9;color:#17613d;padding:5px 10px;display:inline-flex}.pc-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.pc-metric{border:1px solid var(--pc-border);border-radius:14px;padding:12px;display:grid;gap:4px;min-width:0}.pc-metric strong{font-size:clamp(13px,2vw,19px);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}.pc-nav{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.pc-select,.pc-input{background:var(--pc-surface);border:1px solid var(--pc-border);border-radius:12px;padding:10px 12px;color:var(--pc-text);min-height:40px;min-width:0}.pc-select{flex:1}.pc-filter{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}.pc-search{display:flex;align-items:center;gap:8px;border:1px solid var(--pc-border);border-radius:12px;padding:0 10px;flex:1 1 190px;color:var(--pc-muted)}.pc-search input{border:0;background:transparent;color:var(--pc-text);padding:10px 0;min-width:0;width:100%;outline:0}.pc-list{display:grid}.pc-item{border-top:1px solid var(--pc-border);padding:0}.pc-itembtn{width:100%;border:0;background:transparent;color:inherit;display:flex;align-items:center;gap:11px;text-align:left;padding:13px 0}.pc-itembtn:hover{background:#0b986209}.pc-iconbox{width:40px;height:40px;flex-shrink:0;display:grid;place-items:center;border-radius:13px;background:#e4f4eb;color:#087b50;font-weight:700;font-size:13px}.pc-itemname{flex:1;min-width:0;display:grid;gap:3px;overflow-wrap:anywhere}.pc-amount{font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums;font-size:14px}.pc-detail{padding:10px 12px 14px 52px;display:grid;gap:5px;background:#0b986209;border-radius:12px;font-size:13px}.pc-empty{padding:28px 8px;text-align:center;color:var(--pc-muted);font-size:14px}.pc-overview{display:grid;gap:8px}.pc-monthrow{display:flex;align-items:center;justify-content:space-between;gap:12px;border:1px solid var(--pc-border);border-radius:12px;background:var(--pc-surface);color:var(--pc-text);padding:13px;text-align:left}.pc-monthrow:hover{border-color:#0b9862}.pc-note{font-size:12px;line-height:1.5;color:var(--pc-muted);border-left:3px solid #6eb99a;padding-left:10px}
@media(max-width:540px){.pcui{gap:15px}.pc-metrics{grid-template-columns:1fr 1fr}.pc-metric:last-child{grid-column:1/-1}.pc-head .pc-btn{width:100%}.pc-itembtn{gap:8px}.pc-iconbox{width:34px;height:34px}.pc-amount{font-size:12px}.pc-nav .pc-btn{padding:8px}.pc-panel{border-radius:17px}.pc-detail{padding-left:12px}}
`;
function cycle(card,offset){
 const close=Number(card.poupClosingDay??card.closingDay),due=Number(card.poupDueDay??card.dueDay);
 if(!Number.isInteger(close)||close<1||close>31||!Number.isInteger(due)||due<1||due>31)return null;
 const now=new Date(), closing=(year,month)=>new Date(year,month,Math.min(close,new Date(year,month+1,0).getDate()));
 const thisClose=closing(now.getFullYear(),now.getMonth());
 const end=closing(now.getFullYear(),now.getMonth()+(now>=thisClose?1:0)+offset);
 const start=closing(end.getFullYear(),end.getMonth()-1);
 const dueMonth=end.getMonth()+(due<=close?1:0);
 const dueDate=new Date(end.getFullYear(),dueMonth,Math.min(due,new Date(end.getFullYear(),dueMonth+1,0).getDate()));
 return {start,end,dueDate};
}
export function CreditCardsPage(){
 const {currentUser}=useAuth(),{cards,addCard,updateCard}=useCards();
 const [transactions,setTransactions]=React.useState([]),[selected,select]=React.useState(null),[offset,setOffset]=React.useState(0);
 const [mode,setMode]=React.useState("invoice"),[modal,setModal]=React.useState(false),[editing,setEditing]=React.useState(null);
 const [linkError,setLinkError]=React.useState("");
 const [config,setConfig]=React.useState(null),[configError,setConfigError]=React.useState("");
 const openConfig=c=>{setConfig({id:c.id,label:c.poupLabel||c.name||"",close:c.poupClosingDay??c.closingDay??"",due:c.poupDueDay??c.dueDay??""});setConfigError("")};
 const saveConfig=async e=>{
  e.preventDefault();if(!currentUser||!config)return;
  const close=Number(config.close),due=Number(config.due);
  if(!config.label.trim()||!Number.isInteger(close)||close<1||close>31||!Number.isInteger(due)||due<1||due>31){setConfigError("Informe um nome e dias válidos de 1 a 31.");return}
  try{await db.collection("users").doc(currentUser.uid).collection("credit_cards").doc(config.id).update({poupLabel:config.label.trim(),poupClosingDay:close,poupDueDay:due});setConfig(null)}
  catch{setConfigError("Não foi possível salvar a identificação. Tente novamente.")}
 };
 const [search,setSearch]=React.useState(""),[kind,setKind]=React.useState("all"),[sort,setSort]=React.useState("date"),[expanded,setExpanded]=React.useState(null);
 React.useEffect(()=>{if(!currentUser)return;return db.collection("users").doc(currentUser.uid).collection("transactions").orderBy("date","desc").onSnapshot(s=>setTransactions(s.docs.map(d=>({id:d.id,...d.data()}))),()=>setTransactions([]))},[currentUser]);
 const card=cards.find(c=>c.id===selected)||cards[0];
 const matches=(c,t)=>{
  if(t.isIgnored||t.readOnly&&t.sourceType==="technical")return false;
  if(t.poupCardId)return t.poupCardId===c.id;
  if(t.cardId)return t.cardId===c.id;
  if(t.accountId===c.id)return true;
  if(c.sourceAccountId&&t.sourceAccountId===c.sourceAccountId)return true;
  const name=norm(t.cardName||t.accountName),cn=norm(c.name);
  return !!(name&&cn&&name===cn&&t.sourceType!=="account");
 };
 const invoice=(c,o)=>{
  const period=cycle(c,o);if(!period)return {items:[],expenses:0,credits:0,total:0,start:null,end:null,dueDate:null};
  const items=transactions.filter(t=>{const d=date(t.date);return matches(c,t)&&d&&d>=period.start&&d<period.end});
  const expenses=items.filter(t=>t.type==="expense").reduce((s,t)=>s+(Number(t.amount)||0),0);
  const credits=items.filter(t=>t.type==="income"||t.type==="credit").reduce((s,t)=>s+(Number(t.amount)||0),0);
  return {...period,items,expenses,credits,total:expenses-credits};
 };
 const inv=card?invoice(card,offset):null;
 const unlinked=transactions.filter(t=>!t.isIgnored&&!cards.some(c=>matches(c,t))&&(t.sourceType==="card"||t.cardId||t.cardName||norm(t.accountName)==="platinum"));

 const associate=async(t,id)=>{
  if(!currentUser)return;
  try{setLinkError("");await db.collection("users").doc(currentUser.uid).collection("transactions").doc(t.id).update({poupCardId:id})}
  catch{setLinkError("Não foi possível salvar a associação. Tente novamente.")}
 };
 const choose=(c,o=0)=>{select(c.id);setOffset(o);setMode("invoice");setSearch("");setKind("all");setExpanded(null)};
 const openModal=c=>{setEditing(c);setModal(true)};
 const list=(inv?.items||[]).filter(t=>norm([t.description,t.category].join(" ")).includes(norm(search))&&(kind==="all"||(kind==="expense"?t.type==="expense":t.type!=="expense"))).sort((a,b)=>sort==="amount"?Number(b.amount)-Number(a.amount):String(b.date).localeCompare(String(a.date)));
 const limit=Number(card?.limit)||0,used=card?.usedLimit!=null?Number(card.usedLimit):null;
 const btn=(label,action,ico,extra="")=>h("button",{type:"button",className:"pc-btn "+extra,onClick:action},ico&&icon(ico,17),label);
 return h("div",{className:"pcui"},h("style",{},css),
  h("header",{className:"pc-head"},h("div",{},h("div",{className:"pc-kicker"},"Controle de crédito"),h("h1",{},"Cartões de crédito"),h("p",{className:"pc-sub"},"Acompanhe faturas, limites e parcelas.")),
   btn("Adicionar cartão",()=>openModal(null),"plus","pc-primary")),
  cards.length>0&&h("section",{},h("div",{className:"pc-between"},h("h2",{},"Seus cartões"),btn(mode==="invoice"?"Visão geral":"Voltar à fatura",()=>setMode(mode==="invoice"?"overview":"invoice"),"grid")),
   h("div",{className:"pc-cards"},...cards.map(c=>{const s=cardStyle(c);return h("button",{key:c.id,type:"button",className:"pc-card","aria-pressed":card?.id===c.id&&mode==="invoice",style:{background:s.gradient||"#176346"},onClick:()=>choose(c)},
    h("span",{className:"pc-between"},h("span",{className:"pc-cardmark"},s.mark||"Cartão"),icon("card",22)),
    h("span",{},h("strong",{},c.poupLabel||s.displayName||c.name||"Cartão"),h("br"),h("small",{},"•••• "+(c.lastFour||"----")+" · "+(c.brand||"Cartão"))))}))),
  !card&&h("section",{className:"pc-panel pc-empty"},"Nenhum cartão cadastrado. Adicione um cartão para acompanhar suas faturas."),
  card&&mode==="overview"&&h("section",{className:"pc-panel pc-overview"},h("h2",{},"Faturas por mês"),h("p",{className:"pc-sub"},"Selecione um cartão e mês para abrir os lançamentos."),
   ...Array.from({length:6},(_,n)=>h("div",{key:n,className:"pc-overview"},h("strong",{},(cycle(cards[0],n)?monthLabel(cycle(cards[0],n).dueDate):"Ciclo não informado")),...cards.map(c=>{const v=invoice(c,n);return h("button",{key:c.id,className:"pc-monthrow",onClick:()=>choose(c,n)},h("span",{},c.name),h("strong",{},v.dueDate?money(v.total):"Não informado"),icon("right",16))})))),
  card&&mode==="invoice"&&h(React.Fragment,{},
   h("section",{className:"pc-panel pc-summary"},
    h("div",{className:"pc-summary-main"},h("div",{},h("div",{className:"pc-kicker"},"Fatura selecionada"),h("h2",{style:{textTransform:"capitalize"}},inv.dueDate?monthLabel(inv.dueDate):"Ciclo não informado"),h("div",{className:"pc-big"},inv.dueDate&&inv.items.length?money(inv.total):"—")),
     h("div",{},h("span",{className:"pc-badge"},offset===0?"Ciclo atual":offset>0?"Prevista":"Ciclo anterior"),h("p",{className:"pc-sub"},inv.dueDate?"Vencimento "+dayLabel(inv.dueDate):"Informe fechamento e vencimento"))),
    inv.dueDate&&h("div",{className:"pc-nav"},h("button",{className:"pc-btn","aria-label":"Fatura anterior",disabled:offset<=-24,onClick:()=>{setOffset(o=>o-1);setExpanded(null)}},icon("left",18)),
     h("select",{className:"pc-select","aria-label":"Selecionar fatura",value:offset,onChange:e=>{setOffset(+e.target.value);setExpanded(null)}},...Array.from({length:49},(_,i)=>i-24).map(o=>h("option",{key:o,value:o},monthLabel(cycle(card,o).dueDate)))),
     h("button",{className:"pc-btn","aria-label":"Próxima fatura",disabled:offset>=24,onClick:()=>{setOffset(o=>o+1);setExpanded(null)}},icon("right",18)),
     offset!==0&&btn("Hoje",()=>setOffset(0))),
    h("div",{className:"pc-metrics"},...[
     ["Compras",inv.dueDate&&inv.items.length?money(inv.expenses):"Não calculado"],["Créditos",inv.dueDate&&inv.items.length?money(inv.credits):"Não calculado"],["Limite disponível",limit&&Number.isFinite(used)&&used!==null?money(Math.max(0,limit-used)):"Não informado"]
    ].map(([label,value])=>h("div",{key:label,className:"pc-metric"},h("span",{className:"pc-sub"},label),h("strong",{},value)))),
    limit>0&&used!==null&&Number.isFinite(used)&&h("div",{},h("div",{className:"pc-between"},h("span",{className:"pc-sub"},"Limite utilizado"),h("strong",{className:"pc-sub"},money(used)+" / "+money(limit))),
     h("div",{style:{height:7,borderRadius:10,background:"#dce9e1",overflow:"hidden",marginTop:7}},h("div",{style:{height:"100%",background:"#087b50",width:Math.min(100,Math.max(0,used/limit*100))+"%"}}))),
    inv.dueDate&&!inv.items.length&&h("p",{className:"pc-note"},"Nenhum lançamento vinculado a este ciclo. Confira o cadastro do cartão e a associação dos lançamentos."),
    norm(card.name)==="platinum"&&!card.poupLabel&&h("p",{className:"pc-note"},"O cadastro contém apenas “platinum”. Configure o nome do banco e confira as datas do ciclo."),
    !inv.dueDate&&h("p",{className:"pc-note"},"O ciclo precisa das datas reais de fechamento e vencimento."),
    offset===0&&inv.dueDate&&card.invoiceBalance!=null&&Math.abs(Number(card.invoiceBalance)-inv.total)>.01&&h("p",{className:"pc-note"},"Saldo de fatura informado pelo cartão: "+money(card.invoiceBalance)+". O total acima soma os lançamentos deste ciclo."),
    h("div",{className:"pc-card-actions"},btn("Configurar identificação e ciclo",()=>openConfig(card),"edit"),
      !card.readOnly&&card.provider!=="pluggy"&&btn("Editar cartão",()=>openModal(card),"edit"))),
   h("section",{className:"pc-panel"},h("div",{className:"pc-between"},h("div",{},h("h2",{},"Lançamentos da fatura"),h("p",{className:"pc-sub"},inv.start?dayLabel(inv.start)+" a "+dayLabel(new Date(inv.end.getFullYear(),inv.end.getMonth(),inv.end.getDate()-1))+" · "+inv.items.length+" itens":"Configure as datas do cartão para consultar o ciclo."))),
    h("div",{className:"pc-filter"},h("label",{className:"pc-search"},icon("search",18),h("input",{placeholder:"Buscar lançamento","aria-label":"Buscar lançamento",value:search,onChange:e=>setSearch(e.target.value)})),
     h("select",{className:"pc-select","aria-label":"Tipo de lançamento",value:kind,onChange:e=>setKind(e.target.value)},h("option",{value:"all"},"Todos os tipos"),h("option",{value:"expense"},"Compras"),h("option",{value:"credit"},"Créditos")),
     h("select",{className:"pc-select","aria-label":"Ordenar lançamentos",value:sort,onChange:e=>setSort(e.target.value)},h("option",{value:"date"},"Mais recentes"),h("option",{value:"amount"},"Maior valor"))),
    h("div",{className:"pc-list"},...(list.length?list.map(t=>h("div",{key:t.id,className:"pc-item"},
     h("button",{type:"button",className:"pc-itembtn","aria-expanded":expanded===t.id,onClick:()=>setExpanded(expanded===t.id?null:t.id)},
      h("span",{className:"pc-iconbox"},icon("receipt",20)),h("span",{className:"pc-itemname"},h("strong",{},t.description||"Lançamento"),h("span",{className:"pc-sub"},(date(t.date)?dayLabel(date(t.date)):"")+" · "+(t.category||"Sem categoria")+(t.totalInstallments>1?" · "+t.installmentNumber+"/"+t.totalInstallments:""))),
      h("span",{className:"pc-amount",style:{color:t.type==="expense"?"inherit":"#087b50"}},(t.type==="expense"?"":"＋ ")+money(t.amount)),icon(expanded===t.id?"left":"right",15)),
     expanded===t.id&&h("div",{className:"pc-detail"},h("strong",{},"Detalhes do lançamento"),h("span",{},"Cartão · "+card.name),h("span",{},"Categoria · "+(t.category||"Sem categoria")),h("span",{},"Tipo · "+(t.type==="expense"?"Compra":"Crédito")),t.poupCardId&&btn("Desfazer vínculo manual",()=>associate(t,null),"edit"),t.totalInstallments>1&&h("span",{},"Parcela · "+t.installmentNumber+"/"+t.totalInstallments))
    )):[h("p",{key:"empty",className:"pc-empty"},search||kind!=="all"?"Nenhum lançamento corresponde aos filtros.":"Nenhum lançamento neste ciclo.")])))),
  unlinked.length>0&&h("section",{className:"pc-panel"},h("h2",{},"Lançamentos de cartão sem vínculo"),
   h("p",{className:"pc-sub"},"Estes registros precisam de associação ao cartão e não entram no total da fatura."),
   linkError&&h("p",{role:"alert"},linkError),
   ...unlinked.slice(0,100).map(t=>h("div",{key:t.id,className:"pc-item pc-between",style:{flexWrap:"wrap",padding:"10px 0"}},
    h("span",{},t.description||"Lançamento"),h("strong",{},money(t.amount)),
    card&&btn("Vincular a "+card.name,()=>associate(t,card.id),"plus")))),
  config&&h("div",{role:"dialog","aria-modal":true,"aria-label":"Configurar cartão",style:{position:"fixed",inset:0,zIndex:1000,background:"#0006",display:"grid",placeItems:"center",padding:16}},
   h("form",{onSubmit:saveConfig,style:{background:"var(--surface-solid,#fff)",color:"var(--text-primary,#183b2b)",borderRadius:20,padding:22,width:"min(400px,100%)",display:"grid",gap:12}},
    h("h2",{},"Identificação e ciclo"),
    h("p",{className:"pc-sub"},"Ajuste a exibição no Poup+. Os dados de origem serão preservados."),
    h("label",{},"Nome do cartão",h("input",{className:"pc-input",required:true,value:config.label,onChange:e=>setConfig({...config,label:e.target.value})})),
    h("label",{},"Dia de fechamento",h("input",{className:"pc-input",type:"number",min:1,max:31,required:true,value:config.close,onChange:e=>setConfig({...config,close:e.target.value})})),
    h("label",{},"Dia de vencimento",h("input",{className:"pc-input",type:"number",min:1,max:31,required:true,value:config.due,onChange:e=>setConfig({...config,due:e.target.value})})),
    configError&&h("p",{role:"alert"},configError),
    h("div",{className:"pc-card-actions"},h("button",{type:"submit",className:"pc-btn pc-primary"},"Salvar"),btn("Cancelar",()=>setConfig(null))))),
  h(CardModal,{isOpen:modal,onClose:()=>setModal(false),cardToEdit:editing,onSave:async t=>{if(editing)await updateCard(editing.id,t);else await addCard(t)}}));
}

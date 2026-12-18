import {b as useAuth} from "./chunk-44VRH273.js";
import {b as db} from "./chunk-GX4UVSAK.js";
import {a as reactModule} from "./chunk-BCFAKGEX.js";
import {c as interop} from "./chunk-7SZRL6FY.js";
const React=interop(reactModule(),1),h=React.createElement;
const money=n=>Number.isFinite(Number(n))&&n!==null&&n!==undefined?new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(Number(n)):"Não informado";
const css=`
.pbanks{display:grid;gap:20px;color:var(--text-primary,#183b2b);padding-bottom:60px}.pbanks *{box-sizing:border-box}.pbanks h1,.pbanks h2,.pbanks p{margin:0}.pbanks h1{font-size:clamp(25px,4vw,34px);letter-spacing:-.04em}.pbanks h2{font-size:20px;letter-spacing:-.025em}.pbanks .muted{font-size:13px;line-height:1.5;color:var(--text-secondary,#627568)}.pbanks .panel{border:1px solid var(--border-color,#dce5df);background:var(--surface-solid,#fff);border-radius:20px;padding:20px;display:grid;gap:14px}.pbanks .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:12px}.pbanks .tile{border:1px solid var(--border-color,#dce5df);border-radius:15px;padding:16px;display:grid;gap:9px;min-width:0;overflow-wrap:anywhere}.pbanks .amount{font-size:24px;font-weight:700;letter-spacing:-.04em;color:#087b50}.pbanks a,.pbanks button{font:inherit;font-weight:600;cursor:pointer}.pbanks .action{display:inline-flex;align-items:center;justify-content:center;border:1px solid #168357;border-radius:12px;padding:10px 14px;color:#087b50;text-decoration:none;background:transparent;width:fit-content}.pbanks .primary{background:#087b50;color:white}.pbanks .tag{font-size:11px;color:#087b50;background:#e0f3e9;border-radius:20px;padding:4px 9px;width:fit-content;font-weight:650}.pbanks .summary{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.pbanks .warning{border-left:3px solid #c28b28;padding:8px 12px;font-size:13px;line-height:1.5}.pbanks .links{display:flex;gap:10px;flex-wrap:wrap}
`;
const link=(url,label,primary=false,external=false)=>h("a",{href:url,className:"action"+(primary?" primary":""),...(external?{target:"_blank",rel:"noopener noreferrer"}:{})},label);
export function OpenFinancePage(){
 const {currentUser}=useAuth();
 const [state,setState]=React.useState({accounts:[],cards:[],loading:true,error:""});
 React.useEffect(()=>{
  if(!currentUser?.uid){setState({accounts:[],cards:[],loading:false,error:"Entre na sua conta para consultar."});return}
  setState({accounts:[],cards:[],loading:true,error:""});
  const root=db.collection("users").doc(currentUser.uid), seen={};
  const listen=(collection,key)=>root.collection(collection).onSnapshot(s=>{
   seen[key]=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>String(a.name||"").localeCompare(String(b.name||""),"pt-BR"));
   setState(old=>({...old,[key]:seen[key],loading:!(seen.accounts&&seen.cards),error:""}));
  },()=>setState(old=>({...old,loading:false,error:"Não foi possível carregar "+(key==="accounts"?"as contas":"os cartões")+". Confira sua conexão e tente novamente."})));
  const a=listen("accounts","accounts"),c=listen("credit_cards","cards");return()=>{a();c()};
 },[currentUser?.uid]);
 const banks=state.accounts.filter(a=>!["wallet","cash","carteira"].includes(String(a.type||"").toLowerCase())&&!/^carteira$/i.test(String(a.name||"").trim()));
 const wallets=state.accounts.filter(a=>!banks.includes(a));
 const known=state.accounts.every(a=>a.currency==null||a.currency==="BRL");
 const total=state.accounts.reduce((s,a)=>s+(Number(a.balance)||0),0);
 const tile=a=>h("article",{key:a.id,className:"tile"},h("span",{className:"tag"},wallets.includes(a)?"Carteira":a.type==="BANK"?"Conta bancária":a.type||"Conta"),h("strong",{},a.name||"Conta sem nome"),h("span",{className:"muted"},"Saldo registrado"),h("strong",{className:"amount"},money(a.balance)),link("#/transactions","Ver movimentações"));
 return h("div",{className:"pbanks"},h("style",{},css),
  h("header",{},h("h1",{},"Contas e bancos"),h("p",{className:"muted"},"Saldos e contas registrados no Poup+.")),
  state.error&&h("p",{role:"alert",className:"warning"},state.error),
  state.loading?h("p",{role:"status"},"Carregando contas…"):h(React.Fragment,{},
   h("section",{className:"panel"},h("div",{className:"summary"},h("div",{},h("p",{className:"muted"},"Saldo total registrado"),h("strong",{className:"amount"},known?money(total):"Moedas distintas")),h("span",{className:"tag"},state.accounts.length+" contas")),
    h("h2",{},"Contas bancárias"),banks.length?h("div",{className:"grid"},...banks.map(tile)):h("p",{className:"muted"},"Nenhuma conta bancária registrada."),
    wallets.length>0&&h(React.Fragment,{},h("h2",{},"Carteiras"),h("div",{className:"grid"},...wallets.map(tile)))),
   h("section",{className:"panel"},h("h2",{},"Cartões de crédito"),state.cards.length?h("div",{className:"grid"},...state.cards.map(c=>h("article",{key:c.id,className:"tile"},h("span",{className:"tag"},"Cartão"),h("strong",{},c.poupLabel||c.name||"Cartão sem nome"),h("p",{className:"muted"},"Limite · "+(Number(c.limit)>0?money(c.limit):"Não informado")),h("p",{className:"muted"},"Fechamento · "+(c.poupClosingDay??c.closingDay??"Não informado")+"  ·  Vencimento · "+(c.poupDueDay??c.dueDay??"Não informado")),link("#/credit-cards","Ver faturas")))):h("p",{className:"muted"},"Nenhum cartão registrado."))),
  h("section",{className:"panel"},h("h2",{},"Sincronização Pierre"),h("p",{className:"muted"},"Consulte a prévia e associe contas antes de importar. Os saldos acima refletem a última importação gravada."),h("div",{className:"links"},link("https://central-financeira-poup-tiago.whiteterrapin32.chatgpt.site/pierre","Abrir integração Pierre",true,true),link("#/transactions","Ver extrato"))));
}

import {a as reactModule} from "./chunk-BCFAKGEX.js";
import {c as interop} from "./chunk-7SZRL6FY.js";
const React = interop(reactModule(), 1);
const h = React.createElement;
const card = {background:"var(--surface-solid,#fff)",border:"1px solid var(--border-color,#dce5df)",borderRadius:22,padding:24};
const button = {display:"inline-block",padding:"12px 18px",borderRadius:12,background:"var(--primary,#078653)",color:"white",fontWeight:700,textDecoration:"none"};
function BanksPage() {
  return h("section",{style:{display:"grid",gap:18,maxWidth:900,margin:"0 auto",padding:"12px 0"}},
    h("header",{},h("h1",{style:{fontSize:26,fontWeight:700}},"Bancos e Pierre"),
      h("p",{style:{opacity:.75}},"Gerencie a importação de contas e lançamentos pelo Pierre.")),
    h("article",{style:card},h("h2",{style:{fontSize:20,fontWeight:700}},"Integração Pierre"),
      h("p",{style:{margin:"12px 0",lineHeight:1.6}},"Abra o conector privado para consultar a prévia, associar contas e sincronizar o histórico."),
      h("a",{href:"https://central-financeira-poup-tiago.whiteterrapin32.chatgpt.site/pierre",target:"_blank",rel:"noopener noreferrer",style:button},"Abrir integração Pierre")),
    h("article",{style:card},h("h2",{style:{fontSize:18,fontWeight:700}},"Dados no Poup+"),
      h("p",{style:{margin:"12px 0",lineHeight:1.6}},"Confira os lançamentos já importados no extrato."),
      h("a",{href:"#/transactions",style:{color:"var(--primary,#078653)",fontWeight:700}},"Ver lançamentos")));
}
export {BanksPage as OpenFinancePage};

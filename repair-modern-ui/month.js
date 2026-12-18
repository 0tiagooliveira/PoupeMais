import {a as reactModule} from "./chunk-BCFAKGEX.js";
import {c as interop} from "./chunk-7SZRL6FY.js";
const React = interop(reactModule(),1);
const h = React.createElement;
const months = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
const label = date => new Intl.DateTimeFormat("pt-BR",{month:"long",year:"numeric"}).format(date);
function MonthSelector({currentDate:a,onMonthChange:change,className=""}) {
  const [open,setOpen]=React.useState(false);
  const [year,setYear]=React.useState(a.getFullYear());
  const dialog=React.useRef(null);
  React.useEffect(()=>{if(open && !dialog.current.open) dialog.current.showModal();},[open]);
  const close=()=>{dialog.current?.close();setOpen(false)};
  const select=d=>{change(d);close()};
  const move=n=>change(new Date(a.getFullYear(),a.getMonth()+n,1));
  const small={border:0,borderRadius:12,padding:"10px 12px",cursor:"pointer",background:"var(--background,#edf3ef)",color:"var(--text-primary,#19352b)",fontWeight:600};
  return h("div",{className:"relative flex items-center justify-center gap-2 "+className},
    h("button",{type:"button",onClick:()=>move(-1),"aria-label":"Mês anterior",style:small},"‹"),
    h("button",{type:"button",onClick:()=>{setYear(a.getFullYear());setOpen(true)},"aria-haspopup":"dialog","aria-expanded":open,style:{...small,textTransform:"capitalize"}},label(a)),
    h("button",{type:"button",onClick:()=>move(1),"aria-label":"Próximo mês",style:small},"›"),
    h("dialog",{ref:dialog,onClose:()=>setOpen(false),onClick:e=>{if(e.target===dialog.current)close()},
      "aria-label":"Escolher mês e ano",style:{position:"fixed",inset:0,margin:"auto",width:"min(340px, calc(100vw - 32px))",maxHeight:"calc(100vh - 32px)",border:"1px solid var(--border-color,#dce5df)",borderRadius:20,padding:20,background:"var(--surface-solid,#fff)",color:"var(--text-primary,#19352b)",boxShadow:"0 20px 60px #0003"}},
      h("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}},
        h("button",{type:"button",style:small,"aria-label":"Ano anterior",onClick:()=>setYear(y=>y-1)},"‹"),
        h("strong",{},year),
        h("button",{type:"button",style:small,"aria-label":"Próximo ano",onClick:()=>setYear(y=>y+1)},"›")),
      h("div",{style:{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}},
        ...months.map((m,i)=>h("button",{key:m,type:"button",onClick:()=>select(new Date(year,i,1)),style:{...small,...(year===a.getFullYear()&&i===a.getMonth()?{background:"var(--primary,#078653)",color:"white"}:{})}},m))),
      h("div",{style:{display:"flex",justifyContent:"space-between",marginTop:16,gap:8}},
        h("button",{type:"button",style:small,onClick:()=>select(new Date())},"Mês atual"),
        h("button",{type:"button",style:small,onClick:close},"Fechar"))));
}
export {MonthSelector as a};

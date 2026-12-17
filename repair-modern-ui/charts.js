import {a as reactModule,l as reactAlt} from "./chunk-BCFAKGEX.js";
import {c as interop} from "./chunk-7SZRL6FY.js";
import {b as useAuth} from "./chunk-44VRH273.js";
import {b as db} from "./chunk-GX4UVSAK.js";
import {d as valid} from "./chunk-YKNBJ4TD.js";
const React=interop(reactModule(),1), h=React.createElement;
const money=n=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(n||0);
const day=d=>new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo"}).format(d);
const utc=s=>new Date(s+"T12:00:00Z");
const iso=d=>d.toISOString().slice(0,10);
const today=day(new Date());
const startDefault=today.slice(0,4)+"-01-01";
const color={income:"#15976a",expense:"#e36b54",balance:"#497bc5"};
const panel={background:"var(--surface-solid,#fff)",border:"1px solid var(--border-color,#dce5df)",borderRadius:20,padding:20,minWidth:0};
const control={border:"1px solid var(--border-color,#cbd8d0)",borderRadius:10,padding:"9px 11px",background:"var(--surface-solid,#fff)",color:"var(--text-primary,#19352b)",minWidth:0};
const muted={fontSize:12,opacity:.75,lineHeight:1.5};
const button={...control,cursor:"pointer",fontWeight:600};
function totals(items) {
  let income=0,expense=0;
  for(const t of items){const cents=Math.round(Number(t.amount)*100);if(!Number.isFinite(cents))continue;if(t.type==="income")income+=cents;else if(t.type==="expense")expense+=cents;}
  return {income:income/100,expense:expense/100,balance:(income-expense)/100};
}
function keyFor(s,group){
  const d=utc(s),y=d.getUTCFullYear(),m=d.getUTCMonth();
  if(group==="year")return String(y);
  if(group==="quarter")return y+" T"+(Math.floor(m/3)+1);
  if(group==="month")return s.slice(0,7);
  if(group==="week"){d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return iso(d);}
  return s;
}
function groups(items,start,end,group){
  const map=new Map();
  for(let d=utc(start),last=utc(end);d<=last;d.setUTCDate(d.getUTCDate()+1)){
    const key=keyFor(iso(d),group);if(!map.has(key))map.set(key,{key,income:0,expense:0,balance:0});
  }
  for(const t of items){const bucket=map.get(keyFor(t.day,group));if(!bucket)continue;bucket[t.type]+=Math.round(Number(t.amount)*100)/100;}
  return [...map.values()].map(b=>({...b,balance:Math.round((b.income-b.expense)*100)/100}));
}
function Plot({rows,metric,mode}){
  const series=metric==="flow"?["income","expense"]:["balance"];
  const labels={income:"Receitas",expense:"Despesas",balance:"Resultado"};
  const width=Math.max(620,rows.length*30+80),height=260,left=65,right=18,top=18,bottom=42;
  const values=rows.flatMap(r=>series.map(k=>r[k]));
  const min=Math.min(0,...values),max=Math.max(1,...values),span=max-min||1;
  const y=v=>top+(max-v)/span*(height-top-bottom);
  const step=(width-left-right)/Math.max(1,rows.length);
  const x=i=>left+step*(i+.5),zero=y(0);
  const ticks=Array.from({length:5},(_,i)=>min+span*i/4);
  return h("div",{},
    h("div",{style:{display:"flex",gap:16,flexWrap:"wrap",margin:"12px 0",...muted}},...series.map(k=>h("span",{key:k},h("i",{style:{display:"inline-block",width:10,height:10,borderRadius:3,background:color[k],marginRight:6}}),labels[k]))),
    h("div",{style:{overflowX:"auto"}},h("svg",{role:"img","aria-label":"Gráfico da evolução financeira no período",viewBox:"0 0 "+width+" "+height,style:{width:"100%",minWidth:width,display:"block"}},
      ...ticks.map((v,i)=>h("g",{key:"tick"+i},h("line",{x1:left,x2:width-right,y1:y(v),y2:y(v),stroke:"#94a99c",strokeOpacity:.25}),h("text",{x:left-7,y:y(v)+4,textAnchor:"end",fontSize:10,fill:"currentColor"},new Intl.NumberFormat("pt-BR",{notation:"compact",maximumFractionDigits:1}).format(v)))),
      h("line",{x1:left,x2:width-right,y1:zero,y2:zero,stroke:"#87988e"}),
      ...series.flatMap((k,j)=>mode==="line"?[
        h("polyline",{key:k,points:rows.map((r,i)=>x(i)+","+y(r[k])).join(" "),fill:"none",stroke:color[k],strokeWidth:2.5}),
        ...rows.map((r,i)=>h("circle",{key:k+i,cx:x(i),cy:y(r[k]),r:4,fill:color[k]},h("title",{},r.key+" · "+labels[k]+": "+money(r[k]))))
      ]:rows.map((r,i)=>{const bw=Math.min(24,step*.72/series.length),v=r[k];return h("rect",{key:k+i,x:x(i)+(j-series.length/2)*bw,y:Math.min(y(v),zero),width:Math.max(1,bw-2),height:Math.abs(y(v)-zero),rx:3,fill:color[k]},h("title",{},r.key+" · "+labels[k]+": "+money(v)))})),
      ...rows.map((r,i)=>i%Math.max(1,Math.ceil(rows.length/10))===0?h("text",{key:"label"+i,x:x(i),y:height-19,textAnchor:"middle",fontSize:10,fill:"currentColor"},r.key.length===10?r.key.slice(5):r.key):null)
    )))
}
function Field({label,children}){return h("label",{style:{display:"grid",gap:5,fontSize:12,fontWeight:600}},label,children)}
function Select({value,onChange,options}){return h("select",{style:control,value,onChange:e=>onChange(e.target.value)},...options.map(([v,l])=>h("option",{key:v,value:v},l)))}
function Card({label,value,detail}){return h("article",{style:panel},h("div",{style:muted},label),h("strong",{style:{display:"block",fontSize:24,margin:"6px 0",overflowWrap:"anywhere"}},value),h("div",{style:muted},detail))}
function ChartsPage(){
  const {currentUser}=useAuth();
  const [raw,setRaw]=React.useState([]),[loading,setLoading]=React.useState(true),[error,setError]=React.useState("");
  const [start,setStart]=React.useState(startDefault),[end,setEnd]=React.useState(today);
  const [group,setGroup]=React.useState("month"),[metric,setMetric]=React.useState("flow"),[mode,setMode]=React.useState("bar");
  const [category,setCategory]=React.useState(""),[account,setAccount]=React.useState(""),[pending,setPending]=React.useState(true);
  const [presets,setPresets]=React.useState([]),[presetName,setPresetName]=React.useState(""),[presetMessage,setPresetMessage]=React.useState("");
  const presetKey=currentUser?"poup_chart_presets_"+currentUser.uid:"";
  React.useEffect(()=>{try{setPresets(presetKey?JSON.parse(localStorage.getItem(presetKey)||"[]"):[])}catch{setPresets([])}},[presetKey]);
  const savePreset=()=>{
    const name=presetName.trim();if(!name||!presetKey)return;
    const next=[...presets.filter(p=>p.name!==name),{name,start,end,group,metric,mode,category,account,pending}];
    try{localStorage.setItem(presetKey,JSON.stringify(next));setPresets(next);setPresetName("");setPresetMessage("Análise salva neste navegador.")}catch{setPresetMessage("Não foi possível salvar neste navegador.")}
  };
  const restorePreset=name=>{
    const p=presets.find(v=>v.name===name);if(!p)return;
    setStart(p.start);setEnd(p.end);setGroup(p.group);setMetric(p.metric);setMode(p.mode);setCategory(p.category);setAccount(p.account);setPending(p.pending);setPresetMessage("Análise carregada.");
  };
  React.useEffect(()=>{
    setRaw([]);setError("");setLoading(true);
    if(!currentUser){setLoading(false);return}
    return db.collection("users").doc(currentUser.uid).collection("transactions").orderBy("date","desc").onSnapshot(
      snap=>{setRaw(snap.docs.map(d=>({id:d.id,...d.data()})));setLoading(false)},
      ()=>{setError("Não foi possível carregar as movimentações.");setLoading(false)}
    );
  },[currentUser]);
  const eligible=React.useMemo(()=>raw.filter(valid).filter(t=>["income","expense"].includes(t.type)&&Number.isFinite(Number(t.amount))).map(t=>({...t,day:String(t.date).slice(0,10)})).filter(t=>/^\d{4}-\d{2}-\d{2}$/.test(t.day)),[raw]);
  const categories=[...new Set(eligible.map(t=>t.category||"Outros"))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
  const accounts=[...new Map(eligible.filter(t=>t.accountId||t.accountName).map(t=>[t.accountId||t.accountName,t.accountName||t.bankName||t.accountId])).entries()];
  const validRange=!!start&&!!end&&start<=end&&(utc(end)-utc(start))/86400000<=36525;
  const filtered=eligible.filter(t=>(!category||(t.category||"Outros")===category)&&(!account||(t.accountId||t.accountName)===account)&&(pending||t.status!=="pending"));
  const items=validRange?filtered.filter(t=>t.day>=start&&t.day<=end):[];
  const total=totals(items), days=validRange?Math.round((utc(end)-utc(start))/86400000)+1:0;
  const actualGroup=group==="day"&&days>90?"month":group==="week"&&days>730?"month":group;
  const rows=validRange?groups(items,start,end,actualGroup):[];
  const cats=new Map();for(const t of items.filter(t=>t.type==="expense"))cats.set(t.category||"Outros",(cats.get(t.category||"Outros")||0)+Number(t.amount));
  const ranked=[...cats].sort((a,b)=>b[1]-a[1]);
  const pendingTotal=totals(items.filter(t=>t.status==="pending")).expense;
  const previousStart=validRange?iso(new Date(utc(start).getTime()-days*86400000)):"";
  const previous=filtered.filter(t=>t.day>=previousStart&&t.day<start),prev=totals(previous);
  const ratio=total.income>0?Math.round(total.expense/total.income*100):null;
  const savings=total.income>0?Math.round(total.balance/total.income*100):null;
  const range=(a,b)=>{setStart(a);setEnd(b)};
  const lastMonths=n=>{const d=utc(today);d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-n+1);range(iso(d),today)};
  return h("div",{style:{display:"grid",gap:18,paddingBottom:90,color:"var(--text-primary,#19352b)"}},
    h("header",{},h("p",{style:{...muted,fontWeight:700,letterSpacing:".12em",color:"#15976a"}},"VISÃO FINANCEIRA"),h("h1",{style:{fontSize:30,fontWeight:750,margin:"3px 0"}},"Análises financeiras"),h("p",{style:muted},"Explore sua evolução, compare períodos e identifique gastos que merecem atenção.")),
    h("section",{style:panel},h("h2",{style:{fontWeight:700,fontSize:18,marginBottom:12}},"Montar análise personalizada"),
      h("div",{style:{display:"flex",flexWrap:"wrap",gap:8,marginBottom:14}},
        ...[[3,"3 meses"],[6,"6 meses"],[12,"12 meses"],[24,"24 meses"],[60,"5 anos"]].map(([n,l])=>h("button",{key:n,style:button,onClick:()=>lastMonths(n)},l)),
        h("button",{style:button,onClick:()=>range(today.slice(0,4)+"-01-01",today)},"Este ano")),
      h("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:12}},
        h(Field,{label:"De"},h("input",{type:"date",value:start,style:control,onChange:e=>setStart(e.target.value)})),
        h(Field,{label:"Até"},h("input",{type:"date",value:end,style:control,onChange:e=>setEnd(e.target.value)})),
        h(Field,{label:"Agrupar por"},h(Select,{value:group,onChange:setGroup,options:[["day","Dia"],["week","Semana"],["month","Mês"],["quarter","Trimestre"],["year","Ano"]]})),
        h(Field,{label:"Categoria"},h(Select,{value:category,onChange:setCategory,options:[["","Todas"],...categories.map(c=>[c,c])]})),
        h(Field,{label:"Conta"},h(Select,{value:account,onChange:setAccount,options:[["","Todas"],...accounts]})),
        h(Field,{label:"Indicador"},h(Select,{value:metric,onChange:setMetric,options:[["flow","Receitas e despesas"],["balance","Resultado"]]})),
        h(Field,{label:"Visualização"},h(Select,{value:mode,onChange:setMode,options:[["bar","Barras"],["line","Linhas"]]}))),
      h("label",{style:{display:"flex",alignItems:"center",gap:8,marginTop:12,fontSize:13}},h("input",{type:"checkbox",checked:pending,onChange:e=>setPending(e.target.checked)}),"Incluir lançamentos pendentes"),
      h("div",{style:{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center",marginTop:14}},
        h("input",{style:control,placeholder:"Nome da análise",value:presetName,onChange:e=>setPresetName(e.target.value),"aria-label":"Nome da análise"}),
        h("button",{style:button,disabled:!presetName.trim()||!presetKey,onClick:savePreset},"Salvar análise"),
        presets.length>0&&h(Select,{value:"",onChange:restorePreset,options:[["","Carregar análise salva"],...presets.map(p=>[p.name,p.name])]})),
      presetMessage&&h("p",{role:"status",style:muted},presetMessage),
      !validRange&&h("p",{role:"alert",style:{color:"#b45309"}},"Selecione um intervalo válido de até 100 anos."),
      validRange&&actualGroup!==group&&h("p",{style:muted},"Agrupamento mensal aplicado para facilitar a leitura deste intervalo.")),
    loading?h("p",{role:"status"},"Carregando movimentações…"):error?h("p",{role:"alert"},error):h(React.Fragment,{},
      h("section",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(155px,1fr))",gap:12}},
        h(Card,{label:"Receitas",value:money(total.income),detail:items.filter(t=>t.type==="income").length+" entradas"}),
        h(Card,{label:"Despesas",value:money(total.expense),detail:items.filter(t=>t.type==="expense").length+" saídas"}),
        h(Card,{label:"Resultado",value:money(total.balance),detail:"Receitas menos despesas"}),
        h(Card,{label:"Taxa de poupança",value:savings===null?"Sem receita":savings+"%",detail:"Resultado ÷ receitas"})),
      h("section",{style:panel},h("h2",{style:{fontWeight:700,fontSize:19}},"Evolução no período"),
        h("p",{style:muted},items.length+" lançamentos considerados · valores em reais"),
        items.length?h(Plot,{rows,metric,mode}):h("p",{style:muted},"Nenhum lançamento no intervalo e filtros selecionados."),
        items.length>0&&h("details",{style:{marginTop:12}},h("summary",{style:{cursor:"pointer",fontWeight:600}},"Ver valores por período"),
          h("div",{style:{overflowX:"auto"}},h("table",{style:{width:"100%",textAlign:"left",fontSize:13}},
            h("thead",{},h("tr",{},...["Período","Receitas","Despesas","Resultado"].map(x=>h("th",{key:x,style:{padding:8}},x)))),
            h("tbody",{},...rows.map(r=>h("tr",{key:r.key},...([r.key,money(r.income),money(r.expense),money(r.balance)]).map((v,i)=>h("td",{key:i,style:{padding:8,borderTop:"1px solid #dce5df"}},v))))))))),
      h("section",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))",gap:14}},
        h("article",{style:panel},h("h2",{style:{fontSize:18,fontWeight:700}},"Gastos por categoria"),h("p",{style:muted},"Participação nas despesas do período"),
          ...ranked.map(([name,amount])=>h("div",{key:name,style:{marginTop:12}},h("div",{style:{display:"flex",justifyContent:"space-between",gap:8,fontSize:13}},h("strong",{},name),h("span",{},money(amount)+" · "+Math.round(amount/total.expense*100)+"%")),
            h("div",{style:{height:8,borderRadius:8,background:"#dce5df",marginTop:5}},h("div",{style:{height:"100%",borderRadius:8,background:"#15976a",width:Math.min(100,amount/total.expense*100)+"%"}})))),
          !ranked.length&&h("p",{style:muted},"Sem despesas registradas.")),
        h("article",{style:panel},h("h2",{style:{fontSize:18,fontWeight:700}},"Saúde financeira"),h("p",{style:muted},"Indicadores calculados sobre os filtros selecionados."),
          h("ul",{style:{paddingLeft:18,display:"grid",gap:10,fontSize:14,marginTop:12}},
            h("li",{},ratio===null?"Comprometimento da renda indisponível sem receitas.":("Despesas representam "+ratio+"% das receitas.")),
            h("li",{},ranked.length?("Maior categoria: "+ranked[0][0]+" ("+money(ranked[0][1])+")."):"Nenhuma categoria com despesa."),
            h("li",{},"Despesas pendentes: "+money(pendingTotal)+"."),
            h("li",{},previous.length?("Resultado no intervalo anterior de igual duração: "+money(prev.balance)+". Variação: "+money(total.balance-prev.balance)+"."):"Sem registros no intervalo anterior de igual duração."))))),
      h("p",{style:muted},"São excluídas linhas ignoradas e operações técnicas identificadas pelo Poup+. Transferências ainda podem exigir revisão. Os valores dependem dos registros disponíveis."));
}
export {ChartsPage};


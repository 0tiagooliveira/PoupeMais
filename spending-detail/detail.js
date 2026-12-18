function spendingWindow(mode, reference) {
  const date=utc(reference), y=date.getUTCFullYear(),m=date.getUTCMonth(),d=date.getUTCDate();
  const shift=(yy,mm,dd)=>iso(new Date(Date.UTC(yy,mm,dd,12)));
  const last=(yy,mm)=>new Date(Date.UTC(yy,mm+1,0,12)).getUTCDate();
  let start,previousStart,previousEnd,count;
  if(mode==="week"){
    const monday=new Date(date);monday.setUTCDate(d-(date.getUTCDay()+6)%7);
    start=iso(monday);previousStart=shift(monday.getUTCFullYear(),monday.getUTCMonth(),monday.getUTCDate()-7);
    previousEnd=shift(y,m,d-7);count=7;
  } else if(mode==="month"){
    start=shift(y,m,1);previousStart=shift(y,m-1,1);
    const pm=new Date(Date.UTC(y,m-1,1,12));
    previousEnd=shift(pm.getUTCFullYear(),pm.getUTCMonth(),Math.min(d,last(pm.getUTCFullYear(),pm.getUTCMonth())));
    count=last(y,m);
  } else {
    const n=mode==="six"?6:12;
    start=shift(y,m-n+1,1);previousStart=shift(y,m-2*n+1,1);
    const pm=new Date(Date.UTC(y,m-n,1,12));
    previousEnd=shift(pm.getUTCFullYear(),pm.getUTCMonth(),Math.min(d,last(pm.getUTCFullYear(),pm.getUTCMonth())));
    count=n;
  }
  return {start,end:reference,previousStart,previousEnd,count,monthly:mode==="six"||mode==="year"};
}
function merchantName(t){
  const desc=String(t.description||"").trim();
  let name=desc.includes("|")?desc.split("|").at(-1).trim():desc;
  name=name.replace(/^(compra (no|na|em) (débito|débito|crédito)|pagamento efetuado|pagamento|compra no débito)\s*[:\-]?\s*/i,"").trim();
  if(!name||/^(transferência|transferencia|pix enviado|compra no débito|pagamento)$/i.test(name))name=t.category||"Sem identificação";
  return name.replace(/\s+/g," ").slice(0,70);
}
function SpendDetail({eligible}){
  const [mode,setMode]=React.useState("year"),[hidden,setHidden]=React.useState(false),[selected,setSelected]=React.useState(null),[merchant,setMerchant]=React.useState("");
  const win=spendingWindow(mode,today);
  const expenses=eligible.filter(t=>t.flow.kind==="expense"&&t.status!=="pending"&&Number(t.amount)>0);
  const items=expenses.filter(t=>t.day>=win.start&&t.day<=win.end);
  const prev=expenses.filter(t=>t.day>=win.previousStart&&t.day<=win.previousEnd);
  const sum=xs=>xs.reduce((n,t)=>n+Math.round(Number(t.amount)*100),0)/100;
  const total=sum(items),prior=sum(prev),change=prior?((total-prior)/prior*100):null;
  const fmt=n=>hidden?"••••":money(n);
  const points=[];
  if(win.monthly){
    for(let i=0;i<win.count;i++){
      const d=utc(win.start);d.setUTCMonth(d.getUTCMonth()+i);
      const key=iso(d).slice(0,7);
      points.push({label:d.toLocaleDateString("pt-BR",{month:"short",timeZone:"UTC"}).replace(".",""),value:sum(items.filter(t=>t.day.startsWith(key)))});
    }
  } else {
    let running=0,previous=0;
    const length=Math.round((utc(win.end)-utc(win.start))/86400000)+1;
    const prevLength=Math.round((utc(win.previousEnd)-utc(win.previousStart))/86400000)+1;
    for(let i=0;i<length;i++){
      const d=utc(win.start);d.setUTCDate(d.getUTCDate()+i);const key=iso(d);
      running+=sum(items.filter(t=>t.day===key));
      const pd=utc(win.previousStart);pd.setUTCDate(pd.getUTCDate()+i);
      if(i<prevLength)previous+=sum(prev.filter(t=>t.day===iso(pd)));
      points.push({label:key.slice(-2),value:running,previous});
    }
  }
  const max=Math.max(1,...points.flatMap(p=>[p.value,p.previous||0]));
  const width=640,height=230,left=12,right=12,top=18,bottom=26,base=height-bottom;
  const x=i=>left+(width-left-right)*i/Math.max(1,points.length-1);
  const y=v=>base-(base-top)*v/max;
  const curve=field=>points.map((p,i)=>i===0?"M "+x(i)+" "+y(p[field]||0):" C "+((x(i-1)+x(i))/2)+" "+y(points[i-1][field]||0)+" "+((x(i-1)+x(i))/2)+" "+y(p[field]||0)+" "+x(i)+" "+y(p[field]||0)).join("");
  const line=curve("value"),area=points.length?line+" L "+x(points.length-1)+" "+base+" L "+x(0)+" "+base+" Z":"";
  const map=new Map();
  for(const t of items){const name=merchantName(t),key=normLabel(name);const v=map.get(key)||{name,amount:0,items:[]};v.amount+=Math.round(Number(t.amount)*100);v.items.push(t);map.set(key,v);}
  const merchants=[...map.entries()].sort((a,b)=>b[1].amount-a[1].amount);
  const current=selected===null?null:points[Math.min(selected,points.length-1)];
  const label=mode==="week"?"Esta semana":mode==="month"?"Este mês":mode==="six"?"Últimos 6 meses":"Últimos 12 meses";
  const rangeText=win.start.split("-").reverse().join("/")+" a "+win.end.split("-").reverse().join("/");
  const styles=`
  .spend-detail{min-width:0;display:grid;gap:16px}
  .spend-detail button{cursor:pointer;font:inherit}
  .spend-detail .sp-seg{display:flex;background:var(--surface-soft,#edf3ef);padding:4px;border-radius:15px;gap:3px}
  .spend-detail .sp-seg button{flex:1;border:0;background:transparent;color:inherit;border-radius:11px;padding:10px 8px;font-weight:600;transition:background .2s,box-shadow .2s,transform .2s}
  .spend-detail .sp-seg button[aria-pressed=true]{background:var(--surface-solid,#fff);color:#087c52;box-shadow:0 2px 9px #154b3020}
  .spend-detail .sp-seg button:active,.spend-detail .sp-merchant:active{transform:scale(.97)}
  .spend-detail .sp-line{animation:sp-draw .7s ease both;stroke-dasharray:1000;stroke-dashoffset:0}
  .spend-detail .sp-area{animation:sp-fade .6s ease both}
  .spend-detail .sp-merchants{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(155px,1fr);overflow-x:auto;gap:10px;padding:4px 2px 10px;scroll-snap-type:x mandatory}
  .spend-detail .sp-merchant{border:1px solid var(--border-color,#dce5df);background:var(--surface-solid,#fff);color:inherit;border-radius:18px;padding:16px;text-align:left;min-width:0;scroll-snap-align:start;transition:transform .2s,border-color .2s}
  .spend-detail .sp-merchant:hover,.spend-detail .sp-merchant[aria-pressed=true]{border-color:#15976a}
  .spend-detail .sp-icon{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:#15976a18;color:#13855c;font-weight:700}
  .spend-detail .sp-muted{font-size:12px;opacity:.74;line-height:1.5}
  .spend-detail .sp-focus:focus-visible,.spend-detail button:focus-visible{outline:2px solid #15976a;outline-offset:3px}
  @keyframes sp-draw{from{stroke-dashoffset:1000}to{stroke-dashoffset:0}}
  @keyframes sp-fade{from{opacity:0}to{opacity:1}}
  @media(prefers-reduced-motion:reduce){.spend-detail *, .spend-detail *::before,.spend-detail *::after{animation:none!important;transition:none!important}}
  `;
  return h("section",{className:"spend-detail",style:panel},
    h("style",{},styles),
    h("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12}},
      h("div",{},h("p",{style:{...muted,color:"#15976a",fontWeight:700,letterSpacing:".1em"}},"DETALHAMENTO"),
        h("h2",{style:{fontSize:22,fontWeight:700}},"Evolução dos gastos")),
      h("button",{style:button,onClick:()=>setHidden(!hidden),"aria-pressed":hidden,"aria-label":hidden?"Mostrar valores do detalhamento":"Ocultar valores do detalhamento"},hidden?"Mostrar valores":"Ocultar valores")),
    h("div",{},h("p",{style:muted},label+" · "+rangeText),
      h("strong",{style:{fontSize:"clamp(30px,5vw,48px)",letterSpacing:"-.045em",display:"block",overflowWrap:"anywhere"}},fmt(total)),
      h("p",{style:{fontSize:13,marginTop:4,color:change===null?"inherit":change>0?"#c45543":"#128359"}},
        hidden?"Comparação oculta":change===null?"Sem base anterior para comparação":(change>0?"↑ ":change<0?"↓ ":"→ ")+Math.abs(change).toLocaleString("pt-BR",{maximumFractionDigits:1})+"% · anterior "+money(prior))),
    h("div",{style:{minWidth:0}},
      h("svg",{viewBox:"0 0 "+width+" "+height,role:"img","aria-label":"Evolução dos gastos no período",
        style:{width:"100%",display:"block",overflow:"visible",touchAction:"pan-y"},
        onPointerMove:e=>{const r=e.currentTarget.getBoundingClientRect();setSelected(Math.max(0,Math.min(points.length-1,Math.round(((e.clientX-r.left)/r.width*width-left)/(width-left-right)*Math.max(1,points.length-1)))))},
        onPointerLeave:()=>setSelected(null)},
        h("defs",{},h("linearGradient",{id:"spendAreaGradient",x1:"0",y1:"0",x2:"0",y2:"1"},
          h("stop",{offset:"0%","stopColor":"#15976a","stopOpacity":.28}),h("stop",{offset:"100%","stopColor":"#15976a","stopOpacity":.015}))),
        ...[0,.5,1].map(v=>h("line",{key:v,x1:left,x2:width-right,y1:y(max*v),y2:y(max*v),stroke:"#90aa9a",strokeOpacity:.22})),
        h("path",{key:mode+"area",className:"sp-area",d:area,fill:"url(#spendAreaGradient)"}),
        !win.monthly&&h("path",{d:curve("previous"),fill:"none",stroke:"#8a9a91",strokeWidth:2,strokeDasharray:"6 6"}),
        h("path",{key:mode+"line",className:"sp-line",d:line,fill:"none",stroke:"#15976a",strokeWidth:3,strokeLinecap:"round",strokeLinejoin:"round"}),
        ...points.map((p,i)=>i%Math.max(1,Math.ceil(points.length/8))===0||i===points.length-1?
          h("text",{key:i,x:x(i),y:height-5,fill:"currentColor",opacity:.7,fontSize:12,textAnchor:i===0?"start":i===points.length-1?"end":"middle"},p.label):null),
        points.length>0&&h("circle",{cx:x(selected===null?points.length-1:Math.min(selected,points.length-1)),cy:y((current||points.at(-1)).value),r:5,fill:"#15976a",stroke:"white",strokeWidth:2})),
      h("input",{type:"range",min:0,max:Math.max(0,points.length-1),value:selected??Math.max(0,points.length-1),onChange:e=>setSelected(Number(e.target.value)),"aria-label":"Explorar pontos do gráfico",style:{width:"100%",accentColor:"#15976a"}}),
      h("div",{className:"sp-muted",style:{minHeight:20}},current?current.label+" · "+fmt(current.value):win.monthly?"Gastos por mês":"Acumulado diário · linha tracejada representa o período anterior")),
    h("div",{className:"sp-seg",role:"group","aria-label":"Período dos gastos"},
      ...[["week","1 sem"],["month","1 mês"],["six","6 meses"],["year","1 ano"]].map(([k,l])=>h("button",{key:k,"aria-pressed":mode===k,onClick:()=>{setMode(k);setSelected(null);setMerchant("")}},l))),
    h("div",{},h("h3",{style:{fontSize:18,fontWeight:700,marginBottom:4}},"Principais estabelecimentos"),
      h("p",{className:"sp-muted"},"Agrupados pela descrição dos lançamentos no período."),
      merchants.length?h("div",{className:"sp-merchants"},...merchants.slice(0,20).map(([k,v])=>
        h("button",{key:k,className:"sp-merchant","aria-pressed":merchant===k,onClick:()=>setMerchant(merchant===k?"":k)},
          h("span",{className:"sp-icon"},v.name.slice(0,2).toUpperCase()),
          h("strong",{style:{display:"block",marginTop:12,overflowWrap:"anywhere"}},v.name),
          h("strong",{style:{display:"block",fontSize:17,marginTop:6}},fmt(v.amount/100)),
          h("span",{className:"sp-muted"},v.items.length+" lançamentos")))):h("p",{className:"sp-muted"},"Sem gastos identificados neste período."),
      merchant&&map.has(merchant)&&h("div",{style:{marginTop:10,borderTop:"1px solid #dce5df",paddingTop:10}},
        h("strong",{},map.get(merchant).name),...map.get(merchant).items.sort((a,b)=>b.day.localeCompare(a.day)).map((t,i)=>
          h("div",{key:t.id||i,style:{display:"flex",justifyContent:"space-between",gap:12,padding:"8px 0",fontSize:13}},
            h("span",{},t.day.split("-").reverse().join("/")),h("strong",{},fmt(Number(t.amount))))))),
    h("p",{className:"sp-muted"},"Somente despesas identificadas e não pendentes. Conta e categoria seguem os filtros acima. O período deste gráfico é independente do intervalo personalizado."));
}

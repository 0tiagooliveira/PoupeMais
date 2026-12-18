function ExtendedGuide({records,history,start,end,userId}) {
  const [target,setTarget]=React.useState(""),[saved,setSaved]=React.useState(""),[months,setMonths]=React.useState("12"),[goal,setGoal]=React.useState(""),[message,setMessage]=React.useState("");
  const storageKey=userId?"poup_financial_goal_"+userId:"";
  React.useEffect(()=>{
    setGoal("");setTarget("");setSaved("");setMonths("12");setMessage("");
    try {const g=JSON.parse(storageKey?localStorage.getItem(storageKey)||"null":"null");if(g){setGoal(g.name||"");setTarget(String(g.target||""));setSaved(String(g.saved||""));setMonths(String(g.months||12));}}catch{}
  },[storageKey]);
  const sum=xs=>xs.reduce((n,t)=>n+Math.round(Number(t.amount)*100),0)/100;
  const real=records.filter(t=>["income","expense"].includes(t.flow.kind)&&t.status!=="pending");
  const income=sum(real.filter(t=>t.flow.kind==="income")),expense=sum(real.filter(t=>t.flow.kind==="expense"));
  const cash=income-expense;
  const monthMap=new Map();
  for(const t of real){
    const k=t.day.slice(0,7),v=monthMap.get(k)||{income:0,expense:0};
    v[t.flow.kind]+=Math.round(Number(t.amount)*100);monthMap.set(k,v);
  }
  const monthsData=[...monthMap].sort((a,b)=>a[0].localeCompare(b[0]));
  const complete=monthsData.filter(([k])=>k>start.slice(0,7)&&k<end.slice(0,7));
  const avg=complete.length?complete.reduce((n,[,v])=>n+(v.income-v.expense)/100,0)/complete.length:null;
  const card=real.filter(t=>t.flow.kind==="expense"&&(t.cardId||t.creditCardId||/^(credit|credito|cartao de credito)$/i.test(String(t.paymentMethod||"").normalize("NFD").replace(/[\u0300-\u036f]/g,""))));
  const installments=card.filter(t=>Number(t.totalInstallments)>1);
  const investments=records.filter(t=>t.flow.kind==="investment"&&t.status!=="pending");
  const deposits=investments.filter(t=>/aplica[çc][aã]o|aporte/i.test(t.description||t.category||""));
  const withdrawals=investments.filter(t=>/resgate/i.test(t.description||t.category||""));
  const moneyText=n=>money(n);
  const pct=n=>n.toLocaleString("pt-BR",{maximumFractionDigits:1})+"%";
  const section=(title,sub,...children)=>h("section",{style:panel},h("h3",{style:{fontSize:19,fontWeight:700}},title),h("p",{style:{...muted,margin:"5px 0 12px"}},sub),...children);
  const row=(label,value)=>h("div",{key:label,style:{display:"flex",justifyContent:"space-between",gap:12,padding:"9px 0",borderBottom:"1px solid #90aa9a40",fontSize:14}},h("span",{},label),h("strong",{},value));
  const nTarget=Number(target),nSaved=Number(saved||0),nMonths=Number(months);
  const validGoal=nTarget>0&&nSaved>=0&&nMonths>=1&&Number.isInteger(nMonths);
  const remaining=Math.max(0,nTarget-nSaved),monthly=validGoal?remaining/nMonths:0;
  const saveGoal=()=>{if(!validGoal||!storageKey)return;try{localStorage.setItem(storageKey,JSON.stringify({name:goal,target:nTarget,saved:nSaved,months:nMonths}));setMessage("Meta salva neste navegador.")}catch{setMessage("Não foi possível salvar neste navegador.")}};
  return h("div",{style:{display:"grid",gap:14}},
    h("style",{},"@keyframes guide-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}} .financial-guide{animation:guide-in .35s ease-out}@media(prefers-reduced-motion:reduce){.financial-guide{animation:none}}"),
    h("div",{className:"financial-guide",style:{display:"grid",gap:14}},
      section("Renda e capacidade de poupança","Somente receitas identificadas e despesas concluídas no intervalo.",
        row("Receita identificada",moneyText(income)),row("Despesas",moneyText(expense)),row("Diferença do período",moneyText(cash)),
        row("Margem sobre a receita",income>0?pct(cash/income*100):"Sem base"),
        row("Saldo médio mensal observado",avg===null?"Sem meses completos":moneyText(avg)),
        h("p",{style:{...muted,marginTop:9}},"Média dos meses internos ao intervalo com registros. Ausência de registros pode distorcer a estimativa.")),
      section("Uso do cartão de crédito","Valores identificados pelos campos de cartão ou meio de pagamento.",
        row("Compras identificadas no crédito",moneyText(sum(card))),row("Compras parceladas identificadas",moneyText(sum(installments))),
        row("Participação nas despesas",expense>0?pct(sum(card)/expense*100):"Sem base"),
        h("p",{style:muted},"O total parcelado considera apenas as parcelas registradas. Sem dados completos de faturas e pagamentos, não é possível afirmar se a fatura foi quitada integralmente.")),
      section("Investimentos registrados","Aplicações e resgates são movimentações de patrimônio e ficam separados das receitas e despesas.",
        row("Aplicações identificadas",moneyText(sum(deposits))),row("Resgates identificados",moneyText(sum(withdrawals))),
        row("Aplicações menos resgates",moneyText(sum(deposits)-sum(withdrawals))),
        investments.length>deposits.length+withdrawals.length&&h("p",{style:muted},"Há movimentações de investimento sem tipo identificado para revisão."),
        h("p",{style:{...muted,marginTop:9}},"A variação patrimonial e os rendimentos exigem saldos de posição e avaliações históricas. Resgates podem incluir rendimento.")),
      section("Simulador de objetivos","Estime o aporte mensal necessário, sem presumir rendimentos.",
        h("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:10}},
          h(Field,{label:"Objetivo"},h("input",{style:control,value:goal,placeholder:"Reserva",onChange:e=>setGoal(e.target.value)})),
          h(Field,{label:"Valor da meta (R$)"},h("input",{style:control,type:"number",min:0,value:target,onChange:e=>setTarget(e.target.value)})),
          h(Field,{label:"Já reservado (R$)"},h("input",{style:control,type:"number",min:0,value:saved,onChange:e=>setSaved(e.target.value)})),
          h(Field,{label:"Prazo em meses"},h("input",{style:control,type:"number",min:1,step:1,value:months,onChange:e=>setMonths(e.target.value)}))),
        validGoal&&h("div",{style:{marginTop:12}},row("Aporte mensal estimado",moneyText(monthly)),
          row("Prazo no ritmo observado",avg>0?Math.ceil(remaining/avg)+" meses":"Sem base positiva"),
          h("p",{style:muted},"Simulação nominal, sem juros, inflação ou garantia de resultado.")),
        h("button",{style:{...button,marginTop:12},disabled:!validGoal||!goal.trim()||!storageKey,onClick:saveGoal},"Salvar meta neste navegador"),
        message&&h("p",{role:"status",style:muted},message))));
}

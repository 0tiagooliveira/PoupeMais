export function localMentor(question,summary){
  const money=n=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(Number(n)||0);
  const q=String(question||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const income=Number(summary?.income)||0,expense=Number(summary?.expense)||0,balance=income-expense;
  const cats=summary?.expenseCats||[],top=cats[0];
  let advice;
  if(/divida|devo|devedor/.test(q)) advice="Liste cada dívida com saldo, juros e vencimento. Priorize os pagamentos mínimos e compare o custo dos juros para decidir a ordem. O total de dívidas em aberto exige saldos de contratos ou faturas.";
  else if(/cartao|fatura/.test(q)) advice="Confira o valor integral da próxima fatura e as parcelas futuras em Cartões. Compare esse compromisso com a renda disponível antes de novas compras.";
  else if(/invest|aplicar/.test(q)) advice="Antes de investir, confira sua reserva de emergência e o custo das dívidas. A decisão depende do prazo, liquidez e tolerância a risco.";
  else if(/casa|carro|comprar/.test(q)) advice="Para estimar uma compra, defina o preço, entrada, prazo e custos mensais. Use a sobra média de vários meses para simular quanto tempo levaria.";
  else advice=top?"Revise primeiro a categoria "+top.name+", que soma "+money(top.amount)+", e acompanhe a evolução em Análises.":"Registre receitas e despesas para avaliar o fluxo com mais precisão.";
  return "Resposta local baseada no período "+(summary?.label||"selecionado")+".\nReceitas: "+money(income)+". Despesas: "+money(expense)+". Resultado: "+money(balance)+".\n\n"+advice+"\n\nO serviço de IA está indisponível no momento. Esta orientação usa apenas os dados registrados no período.";
}

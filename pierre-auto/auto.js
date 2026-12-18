import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, writeBatch } from 'https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js';

const config={apiKey:'AIzaSyB8_TagbRuyEZ1puNUrn9UnyptHOOMZong',authDomain:'poupe-mais-6a07f.firebaseapp.com',projectId:'poupe-mais-6a07f',appId:'1:451102060352:web:1d9bb2a53494db04f814a5'};
const defaultApp=getApps().find(a=>a.name==='[DEFAULT]')||initializeApp(config);
const auth=getAuth(defaultApp),db=getFirestore(defaultApp);
const worker='https://poup-mais.tiago336699.workers.dev';
const interval=24*60*60*1000;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date());
const next=s=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)};
const yearAgo=s=>{const d=new Date(s+'T12:00:00Z'),y=d.getUTCFullYear()-1,m=d.getUTCMonth();return new Date(Date.UTC(y,m,Math.min(d.getUTCDate(),new Date(Date.UTC(y,m+1,0)).getUTCDate()),12)).toISOString().slice(0,10)};
const validDoc=x=>x&&['accounts','credit_cards','transactions'].includes(x.collection)&&typeof x.id==='string'&&x.id.startsWith('pierre_')&&x.id.length<=1500&&!x.id.includes('/')&&x.data?.source==='pierre';
async function request(user,body){
 let refreshed=false;
 for(let attempt=0;attempt<6;attempt++){
  if(auth.currentUser?.uid!==user.uid)throw Error('Sessão encerrada.');
  const token=await user.getIdToken(refreshed);
  const res=await fetch(worker+'/snapshot',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)});
  if(res.status===401&&!refreshed){refreshed=true;continue}
  if(res.status===429||res.status===503){
   if(attempt===5)throw Error('Limite temporário do serviço Pierre.');
   const retry=res.headers.get('Retry-After');
   const wait=retry?(Number.isFinite(Number(retry))?Number(retry)*1000:Date.parse(retry)-Date.now()):0;
   await sleep(Math.max(15000*2**attempt,Number.isFinite(wait)?wait:0)+Math.random()*1000);continue;
  }
  if(!res.ok)throw Error('A ponte Pierre respondeu '+res.status+'.');
  return await res.json();
 }
 throw Error('Consulta temporariamente indisponível.');
}
async function sync(user){
 const uid=user.uid,meta=doc(db,'users',uid,'integrations','pierre');
 const old=await getDoc(meta),last=Date.parse(old.data()?.lastAutoSyncAt||'');
 const age=Date.now()-last;
 if(Number.isFinite(age)&&age>=0&&age<interval)return;
 const asOf=day(),docs=new Map();let previous='',count=0,skipped=0;
 for(let i=0;i<13;i++){
  const p=await request(user,{months:12,asOf,periodIndex:i});
  if(!p||p.months!==12||p.asOf!==asOf||p.periodIndex!==i||p.totalPeriods!==13||!Array.isArray(p.documents)||!p.counts||!Number.isInteger(p.providerCount)||!/^\d{4}-\d{2}-\d{2}$/.test(p.from)||!/^\d{4}-\d{2}-\d{2}$/.test(p.to)||p.from>p.to||(i===0?p.from!==yearAgo(asOf):p.from!==next(previous)))throw Error('Período Pierre incompleto.');
  let transactions=0;
  for(const x of p.documents){
   if(!validDoc(x))throw Error('Registro Pierre inválido.');
   if(x.collection==='transactions'){
    const d=String(x.data.date||'').slice(0,10);
    if(d<p.from||d>p.to||!/^\d{4}-\d{2}-\d{2}$/.test(d)||docs.has(x.collection+'/'+x.id))throw Error('Transação duplicada ou fora do período.');
    transactions++;
   }
   docs.set(x.collection+'/'+x.id,x);
  }
  if(transactions!==p.counts.transactions||transactions+p.counts.skipped!==p.providerCount||!Number.isInteger(p.counts.skipped))throw Error('Contagem Pierre divergente.');
  if((p.counts.skipped&&p.transactionIssues?.invalidCurrency!==p.counts.skipped)||p.counts.skippedAccounts)throw Error('Há registros que precisam de revisão.');
  count+=transactions;skipped+=p.counts.skipped;previous=p.to;
  if(i<12)await sleep(3000);
 }
 if(previous!==asOf||!count||docs.size>10000)throw Error('Histórico incompleto ou acima do limite.');
 // Read before writing. Preserve user-edited transactions and existing account settings.
 const changes=[];
 const entries=[...docs.values()];
 for(let i=0;i<entries.length;i+=12){
  if(auth.currentUser?.uid!==uid)throw Error('Sessão encerrada.');
  await Promise.all(entries.slice(i,i+12).map(async x=>{
   const ref=doc(db,'users',uid,x.collection,x.id),snap=await getDoc(ref);
   if(!snap.exists())changes.push({ref,data:x.data});
   else if(x.collection==='accounts'&&Number.isFinite(x.data.balance))changes.push({ref,data:{balance:x.data.balance}});
  }));
 }
 for(let i=0;i<changes.length;i+=300){
  if(auth.currentUser?.uid!==uid)throw Error('Sessão encerrada.');
  const batch=writeBatch(db);
  for(const c of changes.slice(i,i+300))batch.set(c.ref,c.data,{merge:true});
  await batch.commit();
 }
 await setDoc(meta,{lastAutoSyncAt:new Date().toISOString(),autoSyncStatus:'completed',autoSyncTransactions:count,autoSyncSkippedForeignCurrency:skipped,historyTo:asOf},{merge:true});
}
let running=false;
async function run(user){
 if(running||!user||document.visibilityState!=='visible')return;
 running=true;
 try{
  const task=()=>sync(user);
  if(navigator.locks)await navigator.locks.request('pierre-auto-'+user.uid,{ifAvailable:true},lock=>lock?task():undefined);
  else await task();
 }catch{ /* Manual import remains available; next visible session retries. */ }
 finally{running=false}
}
onAuthStateChanged(auth,user=>{if(user)run(user)});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')run(auth.currentUser)});
setInterval(()=>run(auth.currentUser),60*60*1000);

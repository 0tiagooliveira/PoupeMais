const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/auto.js','utf8').replace(/^import .*;\n/gm,'');
const fixed=Date.parse('2026-12-18T15:00:00Z');
class Clock extends Date {constructor(...a){super(...(a.length?a:[fixed]))}static now(){return fixed}}
function setup(options={}){
 const store=new Map(),writes=[],waits=[],requests=[];
 const user={uid:'test',getIdToken:async()=> 'test-token'};
 const auth={currentUser:user};
 const ref=(...parts)=>parts.join('/');
 const snap=k=>({exists:()=>store.has(k),data:()=>store.get(k)});
 const dates=[];
 for(let m=0;m<13;m++){
  const from=m===0?'2025-12-18':new Date(Date.UTC(2025,11+m,1)).toISOString().slice(0,10);
  const to=m===12?'2026-12-18':new Date(Date.UTC(2025,12+m,0)).toISOString().slice(0,10);
  dates.push({from,to});
 }
 let failures=options.failures||0;
 const ctx={initializeApp:()=>({}),getApps:()=>[],getAuth:()=>auth,getFirestore:()=>({}),onAuthStateChanged:()=>{},
  doc:(_, ...p)=>ref(...p),getDoc:async k=>snap(k),setDoc:async(k,v)=>{store.set(k,{...store.get(k),...v});writes.push(k)},
  writeBatch:()=>{const ops=[];return {set:(k,v)=>ops.push([k,v]),commit:async()=>{for(const [k,v] of ops){store.set(k,{...store.get(k),...v});writes.push(k)}}}},
  fetch:async(url,req)=>{
   const b=JSON.parse(req.body);requests.push(b);
   if(failures-->0)return {status:429,ok:false,headers:{get:()=> '20'}};
   const i=b.periodIndex,d=dates[i],id='pierre_tx_'+i;
   const tx={collection:'transactions',id,data:{source:'pierre',date:d.from,amount:10}};
   const account={collection:'accounts',id:'pierre_account_1',data:{source:'pierre',balance:12}};
   return {status:200,ok:true,json:async()=>({months:12,asOf:b.asOf,periodIndex:i,totalPeriods:13,...d,providerCount:1,counts:{transactions:1,skipped:0},documents:[account,tx]})};
  },
  Date:Clock,Intl,Math,Number,String,Map,Error,JSON,Promise,crypto:require('node:crypto').webcrypto,
  setTimeout:(fn,ms)=>{waits.push(ms);fn()},setInterval:()=>{},document:{visibilityState:'visible',addEventListener:()=>{}},navigator:{}
 };
 vm.runInNewContext(source+'\n;globalThis.api={sync,request,validDoc,next,yearAgo,run};',ctx);
 return {api:ctx.api,user,auth,store,writes,waits,requests};
}
(async()=>{
 const t=setup({failures:1});
 const key='users/test/transactions/pierre_tx_0';
 t.store.set(key,{description:'Editado pelo usuário',amount:99});
 await t.api.sync(t.user);
 assert.equal(t.store.get(key).amount,99,'preserva edição existente');
 assert.equal(t.requests.length,14,'13 períodos e uma tentativa após 429');
 assert(t.waits.some(n=>n>=20000),'respeita Retry-After');
 assert.equal(t.store.get('users/test/accounts/pierre_account_1').balance,12);
 const n=t.requests.length;await t.api.sync(t.user);assert.equal(t.requests.length,n,'não repete em 24h');
 assert.equal(t.api.yearAgo('2024-02-29'),'2023-02-28');
 assert.equal(t.api.next('2026-12-31'),'2027-01-01');
 assert(!t.api.validDoc({collection:'transactions',id:'pierre_bad/path',data:{source:'pierre'}}));
 t.auth.currentUser=null;await assert.rejects(()=>t.api.request(t.user,{}));
 console.log('OK: períodos, 429, Retry-After, preservação, frequência, datas e sessão');
})().catch(e=>{console.error(e);process.exitCode=1});

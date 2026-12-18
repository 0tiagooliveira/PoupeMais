export function slug(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}
export function params() {
  return new URLSearchParams((window.location.hash.split("?")[1] || ""));
}
export function entitySlug(item, items) {
  const base=slug(item.name) || "conta";
  return items.filter(x=>(slug(x.name)||"conta")===base).length===1 ? base : base+"--"+item.id;
}
export function entityId(raw, items) {
  if (!raw) return raw;
  return items.find(x=>x.id===raw || entitySlug(x,items)===raw)?.id || raw;
}
export function monthDate(value) {
  const m=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(value||"");
  return m && +m[1]>=1900 && +m[1]<=2200 ? new Date(+m[1],+m[2]-1,1) : new Date();
}
export function monthValue(date) {
  return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0");
}
export function validType(v, fallback="all") { return ["income","expense","all"].includes(v)?v:fallback; }
export function validStatus(v) { return ["completed","pending","all"].includes(v)?v:"all"; }
export function useUrlSync(React, state) {
  const {raw,items,transactions,date,setDate,category,setCategory,type,setType,status,setStatus,sort,setSort,defaultType}=state;
  React.useEffect(()=>{
    if (!category) return;
    const match=transactions.find(t=>slug(t.category)===slug(category));
    if (match && match.category!==category) setCategory(match.category);
  },[transactions,category]);
  React.useEffect(()=>{
    function read() {
      if (!/^#\/(transactions|incomes|expenses)(\/|\?|$)/.test(window.location.hash)) return;
      const p=params();
      setDate(monthDate(p.get("mes")));
      setCategory(p.get("categoria")||null);
      setType(validType(p.get("tipo"),defaultType));
      setStatus(validStatus(p.get("status")));
      setSort(p.get("ordem")==="antigos"?"asc":"desc");
    }
    window.addEventListener("hashchange",read);
    return ()=>window.removeEventListener("hashchange",read);
  },[defaultType]);
  React.useEffect(()=>{
    const hash=window.location.hash;
    if (!/^#\/(transactions|incomes|expenses)(\/|\?|$)/.test(hash)) return;
    const path=hash.slice(1).split("?")[0];
    const route=path.split("/");
    if (route[1]==="transactions" && (route[2]==="account" || route[2]==="conta") && route[3]) {
      const item=items.find(x=>x.id===raw || entitySlug(x,items)===raw);
      if (item) { route[2]="conta"; route[3]=encodeURIComponent(entitySlug(item,items)); }
    }
    const p=new URLSearchParams();
    p.set("mes",monthValue(date));
    if (category) p.set("categoria",slug(category));
    if (type!==defaultType) p.set("tipo",type);
    if (status!=="all") p.set("status",status);
    if (sort==="asc") p.set("ordem","antigos");
    const next="#"+route.join("/")+"?"+p.toString();
    if (next!==hash) window.history.replaceState(window.history.state,"",next);
  },[raw,items,date,category,type,status,sort,defaultType]);
}

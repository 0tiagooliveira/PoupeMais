from pathlib import Path
import sys
src=Path(sys.argv[1]).read_text()
def rep(old,new):
 global src
 if src.count(old)!=1: raise RuntimeError("Trecho divergente: "+old[:90])
 src=src.replace(old,new,1)
rep('var r=O(Re(),1);','import{slug as urlSlug,params as urlParams,entityId as urlEntityId,monthDate as urlMonthDate,validType as urlType,validStatus as urlStatus,useUrlSync}from"./poup-url-v1.js";var r=O(Re(),1);')
rep('{accountId:o}=Z(),[F,ue]=(0,r.useState)(new Date)', '{accountId:rawUrlId}=Z(),[F,ue]=(0,r.useState)(()=>urlMonthDate(urlParams().get("mes")))')
rep('{cards:N}=ie(),[ge,w]', '{cards:N}=ie(),o=urlEntityId(rawUrlId,[...m,...N]),[ge,w]')
rep('[x,D]=(0,r.useState)(""),[l,C]=(0,r.useState)(()=>y.state?.category||null),[f,L]=(0,r.useState)("all"),[n,_]=(0,r.useState)(()=>y.state?.type?y.state.type:c&&c!=="credit_card"?c:"all"),[u,q]=(0,r.useState)("desc")',
    '[x,D]=(0,r.useState)(""),[l,C]=(0,r.useState)(()=>urlParams().get("categoria")||y.state?.category||null),[f,L]=(0,r.useState)(()=>urlStatus(urlParams().get("status"))),[n,_]=(0,r.useState)(()=>urlType(urlParams().get("tipo"),y.state?.type|| (c&&c!=="credit_card"?c:"all"))),[u,q]=(0,r.useState)(()=>urlParams().get("ordem")==="antigos"?"asc":"desc")')
rep('let g=(0,r.useMemo)', 'useUrlSync(r,{raw:rawUrlId,items:[...m,...N],transactions:h,date:F,setDate:ue,category:l,setCategory:C,type:n,setType:_,status:f,setStatus:L,sort:u,setSort:q,defaultType:c&&c!=="credit_card"?c:"all"});let g=(0,r.useMemo)')
rep('y.state&&window.history.replaceState({},document.title)','y.state&&void 0')
rep('a=>a.category===l','a=>urlSlug(a.category)===urlSlug(l)')
Path(sys.argv[2]).write_text(src)

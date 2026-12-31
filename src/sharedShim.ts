// Geteilte Daten (Freunde-Challenges) für die Web-Oberfläche: dieselbe Schnittstelle wie im Prototyp
// (db.collection(name).doc(id).get/set/delete, .where(feld, "==", wert).get(), user.profiles(ids)),
// gespeichert in der Supabase-Tabelle "shared". Nur bei angemeldetem Konto.
export function sharedShim(url: string, anon: string, token: string, uid: string): string {
  return `(function(){
  var BASE=${JSON.stringify(url.replace(/\/$/, '') + '/rest/v1/shared')},RPC=${JSON.stringify(url.replace(/\/$/, '') + '/rest/v1/rpc/find_challenge')},ANON=${JSON.stringify(anon)},UID=${JSON.stringify(uid)};
  window.__mampfToken=function(t){TOKEN=t};var TOKEN=${JSON.stringify(token)};
  function h(extra){return Object.assign({apikey:ANON,Authorization:"Bearer "+TOKEN,"Content-Type":"application/json"},extra||{})}
  async function req(path,opt){var r=await fetch(BASE+path,Object.assign({headers:h(opt&&opt.headers)},opt||{},{headers:h(opt&&opt.headers)}));if(!r.ok)throw new Error("db "+r.status);var t=await r.text();return t?JSON.parse(t):null}
  function snap(row,id){return {id:id,exists:!!row,data:function(){return row?JSON.parse(JSON.stringify(row.data)):undefined}}}
  function myName(){try{var p=JSON.parse(localStorage.getItem("mampf:profile")||"{}");return String(p.name||p.n||"").slice(0,30)}catch(e){return ""}}
  function doc(coll,id){return {id:id,
    get:async function(){var rows=await req("?select=data&coll=eq."+coll+"&id=eq."+encodeURIComponent(id));return snap(rows&&rows[0],id)},
    set:async function(v){var data=JSON.parse(JSON.stringify(v));if(coll==="progress"&&id===UID)data.name=myName();
      await req("?on_conflict=coll,id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({coll:coll,id:id,owner:UID,data:data,updated_at:new Date().toISOString()})})},
    delete:async function(){await req("?coll=eq."+coll+"&id=eq."+encodeURIComponent(id),{method:"DELETE"})}}}
  function collection(coll){return {doc:function(id){return doc(coll,String(id))},
    where:function(f,op,val){return {get:async function(){if(op!=="==")throw new Error("nur ==");
      if(coll==="challenges"&&f==="code"){var r=await fetch(RPC,{method:"POST",headers:h(),body:JSON.stringify({p_code:String(val)})});
        if(r.ok)return {docs:(await r.json()).map(function(x){return snap(x,x.id)})};if(r.status!==404)throw new Error("db "+r.status)}
      var rows=await req("?select=id,data&coll=eq."+coll+"&data->>"+encodeURIComponent(f)+"=eq."+encodeURIComponent(String(val))+"&limit=200");
      return {docs:(rows||[]).map(function(r){return snap(r,r.id)})}}}}}}
  var db={collection:collection};
  var user={id:async function(){return UID},profiles:async function(ids){var out={};if(!ids||!ids.length)return out;
    var rows=await req("?select=id,data&coll=eq.progress&id=in.("+ids.map(encodeURIComponent).join(",")+")");(rows||[]).forEach(function(r){if(r.data&&r.data.name)out[r.id]={name:r.data.name}});return out}};
  window.__mampfShared={db:db,user:user,uid:UID};
})();`;
}

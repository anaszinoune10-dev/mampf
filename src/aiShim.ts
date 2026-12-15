// KI-Anbindung für die Web-Oberfläche in der App.
// Stellt dieselbe Schnittstelle bereit wie im Claude-Prototyp: claude.use("sample") → sample(input, opts) und sample.json(prompt, opts).
// Die Anfragen gehen an den eigenen Mampf-Server (Supabase Edge Function "ai"), nie direkt an Anthropic.
export function aiShim(url: string, key: string): string {
  return `(function(){
  var AI_URL=${JSON.stringify(url.replace(/\/$/, '') + '/functions/v1/ai')},KEY=${JSON.stringify(key)};
  function toImg(f){return new Promise(function(res,rej){var u=URL.createObjectURL(f),im=new Image();
    im.onload=function(){var s=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
      c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res({type:"image",source:{type:"base64",media_type:"image/jpeg",data:c.toDataURL("image/jpeg",0.8).split(",")[1]}})};
    im.onerror=function(){URL.revokeObjectURL(u);rej(new Error("Bild nicht lesbar"))};im.src=u})}
  async function call(body){var r=await fetch(AI_URL,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+KEY,apikey:KEY},body:JSON.stringify(body)});
    if(!r.ok){var e=new Error("KI "+r.status);e.code=r.status===429?"rate_limited":"error";throw e}return r.json()}
  function userMsg(text,imgs){return imgs&&imgs.length?{role:"user",content:imgs.concat([{type:"text",text:String(text||"")}])}:{role:"user",content:String(text||"")}}
  async function sample(input,opts){opts=opts||{};var imgs=opts.images?await Promise.all(opts.images.map(toImg)):[];
    var msgs=typeof input==="string"?[userMsg(input,imgs)]:input.filter(function(m){return m&&m.content}).map(function(m,i,a){return i===a.length-1&&m.role==="user"?userMsg(m.content,imgs):{role:m.role,content:m.content}});
    var tools=(opts.tools||[]).map(function(t){return {name:t.name,description:t.description,input_schema:t.inputSchema}});var text="";
    for(var step=0;step<6;step++){var res=await call({messages:msgs,tools:tools});var content=res.content||[];
      var t=content.filter(function(b){return b.type==="text"}).map(function(b){return b.text}).join("");
      if(t){text=text?text+"\\n\\n"+t:t;if(opts.onText)opts.onText({text:text})}
      var uses=content.filter(function(b){return b.type==="tool_use"});if(!uses.length||res.stop_reason!=="tool_use")break;
      msgs=msgs.concat([{role:"assistant",content:content}]);var results=[];
      for(var j=0;j<uses.length;j++){var u=uses[j],tool=(opts.tools||[]).find(function(x){return x.name===u.name}),out;
        try{out=tool?await tool.execute(u.input||{}):{error:"unbekanntes Werkzeug"}}catch(e){out={error:String(e&&e.message||e)}}
        results.push({type:"tool_result",tool_use_id:u.id,content:JSON.stringify(out===undefined?{ok:true}:out)})}
      msgs.push({role:"user",content:results})}
    return {text:text}}
  sample.json=async function(prompt,opts){var r=await sample(prompt,Object.assign({},opts||{},{tools:[]}));var m=(r.text||"").match(/\\{[\\s\\S]*\\}|\\[[\\s\\S]*\\]/);if(!m)throw new Error("Keine Antwort");return JSON.parse(m[0])};
  var prev=window.claude;window.claude={use:async function(n){if(n==="sample")return sample;return prev&&prev.use?prev.use(n):null}};
})();`;
}

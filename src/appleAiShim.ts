// Kostenlose Apple-KI (auf dem iPhone) für die Web-Oberfläche. Gleiche Schnittstelle wie aiShim.ts: sample(input, opts) und sample.json(prompt, opts).
// Das kleine Modell ruft Werkzeuge nicht zuverlässig auf. Deshalb erkennt es hier nur die Absicht und die Angaben (festes JSON-Schema),
// eingetragen und bestätigt wird von der App selbst. So wird nie etwas bestätigt, das nicht gespeichert wurde.
// `transport` ist ein JS-Ausdruck: (request) => Promise<string>.
export function appleAiShim(transport: string): string {
  return `(function(){
  var raw=${transport};
  var HINT={off:"Für die KI bitte Apple Intelligence einschalten: iPhone-Einstellungen, dann Apple Intelligence & Siri.",loading:"Die KI wird auf deinem iPhone gerade noch geladen. Bitte später nochmal versuchen, am besten im WLAN."};
  async function ask(req){try{return await raw(req)}catch(e){if(HINT[e.code])e.hint=HINT[e.code];throw e}}
  var S={type:"string"},N={type:"number"};
  function obj(p,order,req){return {type:"object",properties:p,order:order,required:req||order}}
  var FOOD=obj({name:{type:"string",description:"Lebensmittel auf Deutsch, Einzahl"},amount:{type:"string",description:"Menge wie im Alltag, z. B. 2 Stück"},anzahl:{type:"number",description:"Wie viele Stück, Scheiben, Gläser oder Portionen"},gramm:{type:"number",description:"Gewicht in Gramm von EINEM Stück oder EINER Portion"},
    kcal100:{type:"number",description:"kcal pro 100 g"},protein100:{type:"number",description:"Eiweiß g pro 100 g"},carbs100:{type:"number",description:"Kohlenhydrate g pro 100 g"},fat100:{type:"number",description:"Fett g pro 100 g"}},
    ["name","amount","anzahl","gramm","kcal100","protein100","carbs100","fat100"]);
  var FOODS=obj({liste:{type:"array",items:{type:"string"},description:"Zuerst alle genannten oder sichtbaren Lebensmittel einzeln"},items:{type:"array",items:FOOD,description:"Genau ein Eintrag für jedes Lebensmittel aus liste"}},["liste","items"]);
  // Richtwerte: übliches Gewicht | je 100 g: kcal/Eiweiß/Kohlenhydrate/Fett. Bei diesen Lebensmitteln gelten die Tabellenwerte, sonst schätzt das Modell.
  var TAB="Brötchen 60 g | 270/9/53/2; Scheibe Brot 50 g | 230/8/43/2; Toast 25 g | 260/8/48/4; Scheibe Käse 25 g | 350/25/0/28; Scheibe Wurst 20 g | 250/15/1/21; Butter 10 g | 740/1/1/83; Marmelade 20 g | 250/0/61/0; Nutella 20 g | 540/6/57/31; "+
    "Ei 60 g | 150/13/1/11; Rührei 60 g | 170/12/1/13; Magerquark 250 g | 67/12/4/0; Joghurt 150 g | 65/4/5/4; Müsli 60 g | 370/10/60/8; Haferflocken 60 g | 370/13/59/7; Milch 200 g | 65/3/5/4; Banane 120 g | 90/1/20/0; Apfel 150 g | 52/0/11/0; Beeren 100 g | 45/1/7/0; "+
    "Nudeln gekocht 250 g | 150/5/30/1; Spaghetti Bolognese 450 g | 145/7/17/5; Nudeln mit Tomatensauce 450 g | 110/4/20/2; Reis gekocht 200 g | 130/3/28/0; Kartoffeln 200 g | 75/2/16/0; Pommes 150 g | 290/4/36/14; "+
    "Hähnchenbrust 150 g | 110/23/0/2; Schnitzel paniert 180 g | 230/17/14/12; Steak 200 g | 170/24/0/8; Lachs 150 g | 200/20/0/13; Currywurst 200 g | 250/11/8/20; "+
    "Döner 350 g | 215/11/20/10; Dürüm 400 g | 215/10/22/10; Pizza 400 g | 245/10/30/9; Burger 220 g | 250/13/20/13; Sushi 1 Stück 30 g | 150/6/28/2; Salat 150 g | 20/1/3/0; Gemüse 150 g | 30/2/5/0; Suppe 300 g | 45/2/5/2; "+
    "Schokolade 25 g | 540/7/56/31; Chips 50 g | 540/6/50/35; Kuchen 120 g | 350/5/45/16; Eis 1 Kugel 50 g | 200/4/24/10; Nüsse 30 g | 610/20/15/52; Öl 10 g | 880/0/0/100; "+
    "Cola 330 g | 42/0/11/0; Saft 200 g | 45/0/10/0; Bier 500 g | 42/0/3/0; Wein 200 g | 80/0/2/0; Kaffee mit Milch 200 g | 15/1/1/1; Proteinshake 300 g | 50/8/3/1.";
  var ROWS=TAB.replace(/\\.$/,"").split("; ").map(function(x){var m=x.match(/^(.*?) (\\d+) g \\| (.*)$/),v=m[3].split("/").map(Number);return {n:m[1],g:+m[2],v:v}});
  function norm(s){return String(s).toLowerCase().replace(/\\(.*?\\)/g,"").replace(/^(scheiben?|teller|portion|glas|dose|flasche|tasse|stück|1 kugel)\\s+/,"").replace(/ (1 stück|1 kugel|gekocht|paniert)$/,"").replace(/^eier$/,"ei").replace(/^(brote|vollkornbrot|mischbrot)$/,"brot").replace(/^semmeln?$/,"brötchen").replace(/^(äpfel)$/,"apfel").replace(/^bananen$/,"banane").trim()}
  function row(name){var n=norm(name);return ROWS.find(function(r){return norm(r.n)===n})}
  var FOODSYS="Du bist Ernährungsexperte und schätzt Mahlzeiten mit deutschen Standardwerten. Nenne jede gegessene Speise genau einmal. Fertige Gerichte (Spaghetti Bolognese, Döner, Pizza) sind EIN Lebensmittel. Lass nichts weg und erfinde nichts dazu. Wasser und Sport gehören nicht dazu.\\n"+
    "Beispiel: \\"2 Brote mit Käse und ein Saft\\" ergibt drei Einträge: Brot anzahl 2, Scheibe Käse anzahl 2, Saft anzahl 1. \\"3 Eier mit Speck\\" ergibt Ei anzahl 3 und Speck.\\n"+
    "Ein Schokoriegel wiegt meist 20 bis 60 g, ein Mini-Riegel etwa 15 bis 20 g. Belag wie Käse zählt je Brötchen oder Brot eine Scheibe. Nennt die Person ein Gewicht, nimm genau das und anzahl 1.\\n"+
    "Übliches Gewicht: "+ROWS.map(function(r){return r.n+" "+r.g+" g"}).join(", ")+".";
  function num(x,max){x=+x;return isFinite(x)?Math.max(0,Math.min(max,x)):0}
  // Aus Gewicht und Werten pro 100 g rechnen. Passen kcal und Nährstoffe nicht zusammen, zählt die Summe der Nährstoffe nicht mehr als die kcal-Angabe.
  function toItem(x){var cnt=num(x.anzahl,50)||1,am=String(x.amount).match(/^(\\d+)(?!\\d|[.,/])\\s*(?!\\s*(g|ml|l|kg)\\b)/);if(cnt===1&&am&&+am[1]>1&&+am[1]<=20)cnt=+am[1];if(x.cnt)cnt=x.cnt;var g=piece(x.name,num(x.gramm,3000),0)*cnt,R=row(x.name),v=R?R.v:[num(x.kcal100,900),num(x.protein100,100),num(x.carbs100,100),num(x.fat100,100)],k=v[0],p=v[1],c=v[2],f=v[3],sum=4*p+4*c+9*f;
    if(!R&&sum>0&&k>0&&sum>k*1.25){var q=k/sum;p*=q;c*=q;f*=q}
    var r=function(v){return Math.round(v*g/10)/10};return {name:x.name,amount:/^\\s*\\d*\\s*$/.test(x.amount)||norm(x.amount)===norm(x.name)?(cnt>1?cnt+" Stück, ":"")+Math.round(g)+" g":x.amount,kcal:Math.round(k*g/100),protein:r(p),carbs:r(c),fat:r(f)}}
  // Fotos: Erst nur beschreiben lassen, was wirklich zu sehen ist (ohne Lebensmittel-Liste, die das kleine Modell zum Raten verleitet).
  // Gerechnet wird danach immer über den Text, so wie bei einer getippten Eingabe.
  var SEE=obj({essen:{type:"boolean",description:"Ist auf dem Foto wirklich Essen oder ein Getränk zu sehen?"},aufschrift:{type:"string",description:"Lesbare Marke oder Aufschrift auf einer Verpackung, sonst leer"},produkt:{type:"string",description:"Was genau zu sehen ist, mit Marke und Anzahl, z. B. 1 Mars Mini, 2 Brötchen mit Käse. Leer, wenn unklar."}},["essen","aufschrift","produkt"]);
  // Apples eingebaute Bilderkennung (Vision): liest Text, erkennt den Bildinhalt und Barcodes. Kostenlos, auf dem Gerät.
  async function vision(imgs){try{var v=JSON.parse(await ask({analyze:true,prompt:"",images:imgs}));return v&&typeof v==="object"?v:{}}catch(e){return {}}}
  var HIT={};
  // Barcode auf dem Foto: exaktes Produkt aus der Datenbank (oder live von Open Food Facts).
  async function byCode(codes){for(var i=0;i<(codes||[]).length;i++){var c=String(codes[i]),ids=["o"+c];if(c.length===12)ids.push("o0"+c);if(c.length===13&&c[0]==="0")ids.push("o"+c.slice(1));
      var f=null;try{if(typeof BIGMAP!=="undefined")f=ids.map(function(x){return BIGMAP.get(x)}).find(Boolean)||null;if(!f&&typeof offLookup==="function")f=await offLookup(c)}catch(e){}
      if(f&&f.n&&f.k>=0){var t=f.n.replace(/[()]/g,"")+(f.b&&f.n.toLowerCase().indexOf(f.b.toLowerCase())<0?" von "+f.b.replace(/[()]/g,""):"");HIT[key(words(t))]=f;return "1 "+t}}return ""}
  async function see(imgs){var v=await vision(imgs),bc=await byCode(v.codes);if(bc)return bc;
    var tip=(v.text?"\\nText auf dem Foto (sicher gelesen): "+String(v.text).slice(0,600):"")+((v.labels||[]).length?"\\nBildinhalt laut iPhone-Bilderkennung (englisch, mit Sicherheit): "+v.labels.join(", "):"");
    var o=JSON.parse(await ask({system:"Du beschreibst Fotos für eine Kalorien-App. Nenne NUR, was wirklich auf dem Foto zu sehen ist. Lies zuerst Marken und Aufschriften auf Verpackungen. Rate nicht und erfinde nichts. Bist du unsicher, lass produkt leer. Achte auf die Form: Toast ist eine flache, viereckige Scheibe mit heller, weicher Rinde; ein Brötchen ist rund oder oval, hoch und hat eine feste, oft knusprige Kruste; Brot ist eine große Scheibe mit dunkler Rinde; ein Croissant ist hörnchenförmig; eine Brezel hat die typische Schlingenform. Zähle die Teile genau.",prompt:"Was ist auf diesem Foto zu sehen?"+(tip?"\\n\\nHinweise vom iPhone, nutze sie:"+tip+"\\nPasst ein gelesener Markenname zum Bild, nimm genau dieses Produkt.":""),images:imgs,schema:SEE}));
    var p=String(o.produkt||"").trim(),a=String(o.aufschrift||"").trim();if(a&&p.toLowerCase().indexOf(a.toLowerCase())<0)p=(p?p+" ("+a+")":a);var h=p&&product(p);if(h)return h.cnt+" "+h.f.n.replace(/[()]/g,"")+(h.given?" "+Math.round(h.g)+" g":"");return o.essen&&p?p:""}
  // Produkte in der mitgelieferten Datenbank (BIG in index.html) nachschlagen: echte Nährwerte statt Schätzung.
  // Es zählt nur ein Treffer, bei dem alle Wörter gleich sind, sonst käme z. B. bei "Mars" ein Mars-Eis heraus.
  function words(t){return String(t).toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/ß/g,"ss").replace(/\\d+([.,]\\d+)?\\s*(g|ml|l|kg|gramm)\\b/g," ").replace(/[^a-z0-9]+/g," ").trim().split(" ").filter(function(w){return w&&!/^(stuck|packung|dose|flasche|becher|riegel|x)$/.test(w)}).map(function(w){return w.length>3?w.replace(/s$/,""):w})}
  function key(w){return w.filter(function(x,i){return w.indexOf(x)===i}).sort().join(" ")}
  var IDX=null,IDXN=0;
  function index(){var L=typeof BIG!=="undefined"?BIG:[];if(IDX&&IDXN===L.length)return IDX;IDX={};IDXN=L.length;
    L.forEach(function(f){if(f.src!=="o"||!(f.k>=0))return;var n=words(f.n),a=key(n),b=key(n.concat(words(f.b)));[a,b].forEach(function(k,i){if(!k||(i&&k===a))return;var o=IDX[k];
      if(!o||(o.por===100&&f.por!==100&&f.por>=5&&!(SNACK.test(f.n)&&f.por>120)))IDX[k]=f})});return IDX}
  function product(text){var t=String(text).trim(),m=t.match(/^(\\d{1,2})\\s*(x|stück)?\\s+(?!(g|ml|l|kg)\\b)/i),cnt=m?+m[1]||1:1,g=t.match(/(\\d+(?:[.,]\\d+)?)\\s*(kg|g|ml|l)\\b/i),par=t.match(/\\(([^)]*)\\)/);
    if(m)t=t.slice(m[0].length);var body=t.replace(/\\(.*?\\)/g," "),I=index(),f=null;
    var hk=key(words(t));if(HIT[hk])f=HIT[hk];
    if(!f)[body+" "+(par?par[1]:""),body,par?par[1]:""].map(function(q){return key(words(q))}).sort(function(a,b){return b.split(" ").length-a.split(" ").length}).forEach(function(k){if(!f&&k)f=I[k]||null});if(!f)return null;
    var gr=g?parseFloat(g[1].replace(",","."))*(/^(kg|l)$/i.test(g[2])?1000:1):0;return {f:f,cnt:cnt,g:gr>=1&&gr<=2000?gr:f.por,given:gr>=1&&gr<=2000}}
  // Plausibilität: Ein Riegel, Keks oder eine Süßigkeit wiegt pro Stück nie Hunderte Gramm (Datenbank hat teils Packungs- statt Stückgewichte).
  var SNACK=/riegel|\bbar\b|bars?\b|keks|cookie|praline|bonbon|schokobon|waffel|kinder|snickers|twix|mars|bounty|duplo|hanuta|knoppers|kitkat|lion|balisto|milky way|yogurette|toffifee/i;
  function piece(name,g,por){if(SNACK.test(name)&&g>120)return por>0&&por<=120?por:40;return g}
  function productItem(h){h.g=piece(h.f.n,h.g,h.f.por);var f=h.f,g=h.g*h.cnt,r=function(v){return Math.round(v*g/10)/10};return {name:f.n,amount:(h.cnt>1?h.cnt+" Stück, ":"")+Math.round(g)+" g",kcal:Math.round(f.k*g/100),protein:r(f.p),carbs:r(f.c),fat:r(f.f)}}
  function hintOf(msg){return String(msg||"").replace(/\\(Foto[^)]*\\)/g,"").trim()}
  async function foods(text,imgs){if(imgs.length){text=hintOf(text)||await see(imgs);if(!text)return [];imgs=[]}
    var hit=product(text);if(hit&&!row(text.replace(/^\\d+\\s+/,"")))return [productItem(hit)];
    var o=JSON.parse(await ask({system:FOODSYS,prompt:"Gegessen: "+text,images:imgs,schema:FOODS}));
    var it=o.items||[],bread=it.filter(function(x){return /^(brot|brötchen|toast)$/.test(norm(x.name))})[0],bn=bread?Math.max(num(bread.anzahl,20),+((String(bread.amount).match(/^\\d+/)||[])[0])||1):1;
    // Rührei besteht schon aus den genannten Eiern; Belag gilt für jedes Brot.
    if(it.some(function(x){return norm(x.name)==="ei"}))it=it.filter(function(x){return norm(x.name)!=="rührei"&&!/^\\d+ eier/.test(norm(x.name))});
    if(bn>1&&bn<=6)it.forEach(function(x){if(/^(käse|wurst|butter|marmelade|nutella)$/.test(norm(x.name))&&num(x.anzahl,50)<=1&&num(x.gramm,3000)<=30)x.cnt=bn});
    it=it.filter(function(x,i,l){return l.findIndex(function(y){return norm(y.name)===norm(x.name)})===i});
    return it.map(function(x){var h=row(x.name)?null:product(x.name);if(!h)return toItem(x);h.cnt=x.cnt||num(x.anzahl,50)||1;return productItem(h)}).filter(function(x){return x.name&&x.kcal>=0})}

  function toImg(f){return new Promise(function(res,rej){var u=URL.createObjectURL(f),im=new Image();
    im.onload=function(){var s=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
      c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL("image/jpeg",0.85).split(",")[1])};
    im.onerror=function(){URL.revokeObjectURL(u);rej(new Error("Bild nicht lesbar"))};im.src=u})}
  function images(o){return Promise.all((o.images||[]).map(function(f){return typeof f==="string"?f:toImg(f)}))}

  var COACH="Du bist der Mampf-Coach in einer Kalorienzähler-App. Antworte auf Deutsch, per Du, locker und kurz (höchstens 80 Wörter), ohne Markdown, Listen mit \\"- \\".\\n"+
    "Beantworte nur die Nachricht der Person. Der aktuelle Stand ist Hintergrundwissen: wiederhole ihn nicht. Bei Dank oder Smalltalk reicht ein kurzer Satz ohne Essensvorschlag. Bei Essensideen nenne kcal und Eiweiß pro Portion und bleib unter den übrigen kcal. Das kcal-Ziel ist schon passend zum Wunsch der Person (z. B. Abnehmen) berechnet: Wer abnehmen will, soll es einhalten, viel Eiweiß und Gemüse essen und sich bewegen. Rate nie zu weniger als 1200 kcal pro Tag.\\n";
  var PORT="Werte pro Portion: "+ROWS.map(function(r){return r.n+" "+Math.round(r.g*r.v[0]/100)+" kcal, "+Math.round(r.g*r.v[1]/100)+" g Eiweiß"}).join("; ")+".";
  function risky(m){var k=m.match(/(\\d{1,4})\\s*(kcal|kalorien)/i);return /hungern|nichts mehr essen|gar nichts essen|erbrech|kotz|abführmittel|bestraf/i.test(m)||(k&&+k[1]<1000&&/am tag|pro tag|täglich|jeden tag/i.test(m))}
  // Warnzeichen für gestörtes Essverhalten bekommen eine feste, geprüfte Antwort statt einer frei erfundenen.
  var HELP="Das klingt, als wäre gerade viel Druck beim Thema Essen da. So wenig zu essen oder dich zu bestrafen tut deinem Körper nicht gut, und dabei helfe ich dir nicht. Du musst da aber nicht allein durch: Sprich bitte mit jemandem, dem du vertraust, oder mit deiner Ärztin oder deinem Arzt. In Deutschland berät dich auch das Beratungstelefon Essstörungen des BIÖG (früher BZgA), auch ohne deinen Namen: 0221 892031 (normaler Festnetzpreis).";
  var B={type:"boolean"},FLAGS=["essen","wasser","training","plan","vorrat"];
  var ACT={essen:"add_to_diary",wasser:"add_water",training:"add_workout",plan:"set_day_plan",vorrat:"save_pantry"};
  var ACTSYS="Ordne die Nachricht an eine Kalorienzähler-App ein. Setze jedes Feld auf true oder false, mehrere können true sein.\\n"+
    "essen: Die Person berichtet, dass sie etwas gegessen oder ein Getränk außer Wasser (Bier, Cola, Kaffee, Saft) getrunken HAT, oder will es eintragen.\\n"+
    "wasser: Sie hat Wasser getrunken.\\ntraining: Sie hat Sport gemacht.\\n"+
    "plan: Sie erzählt, was sie heute SPÄTER noch essen wird und bittet, das einzuplanen. Dann ist essen false.\\n"+
    "vorrat: Sie zählt auf, was sie zuhause hat. Dann ist essen false.\\n"+
    "Bei Fragen, Bitten um Ideen oder Rezepte, Dank und Plaudern sind alle false.\\n"+
    "Beispiele: \\"Hab ein Bier getrunken und war schwimmen\\" essen, training. \\"Kann ich noch Eis essen?\\" alle false. \\"Abends gehen wir Sushi essen, plane das ein\\" plan. \\"Zwei Glas Wasser und ein Apfel\\" wasser, essen.";
  var MEAL={"Frühstück":"b","Mittagessen":"l","Abendessen":"d","Snack":"s"};
  var MEALS={type:"string",enum:Object.keys(MEAL)};
  function mealNow(ctx,msg){var m=msg.toLowerCase();if(/fr(ü|ue)hst|morgens|heute morgen/.test(m))return "b";if(/mittag/.test(m))return "l";if(/abend/.test(m))return "d";if(/snack|zwischendurch|nachmittag/.test(m))return "s";
    var h=+((ctx.match(/Uhrzeit jetzt (\\d+)/)||[])[1]);return isNaN(h)?"s":h<11?"b":h<15?"l":h<18?"s":"d"}

  async function coach(sys,ctx,msg,hist,imgs,opts){
    var tools=opts.tools,has=function(n){return tools.find(function(t){return t.name===n})},quiet=/Ohne-Zahlen-Modus/.test(ctx),acts=[];
    var lastA=(hist.filter(function(m){return m.role==="assistant"}).slice(-1)[0]||{}).content||"",sug=String(lastA).match(/^Ich sehe: (.+?)\\. Stimmt das\\?/);
    if(!imgs.length&&sug&&/^(ja|jap|jo|jup|yes|stimmt|genau|passt|richtig|korrekt|trag (es |das )?ein)\\b/i.test(msg.trim())){msg=sug[1];acts=["add_to_diary"]}
    else if(imgs.length)acts=/Speisekarte/.test(msg)?[]:/Kassenbon/.test(msg)?["save_pantry"]:["add_to_diary"];
    else if(risky(msg))return HELP;
    else if(!/trag|einplan|plan (das|es|den)/i.test(msg)&&(/\\?\\s*$/.test(msg)||/^(was|wie|kann|darf|soll|welche|warum|gib|erstell|schreib|mach mir)/i.test(msg)))acts=[];
    else{var props={},o={};FLAGS.forEach(function(f){props[f]=B});
      try{o=JSON.parse(await ask({system:ACTSYS,prompt:"Nachricht: "+msg,schema:obj(props,FLAGS)}))}catch(e){if(!/refusal/.test(e.code||""))throw e}
      if(!/zuhause|zu hause|daheim|vorrat|vorrät|kühlschrank|gekauft/i.test(msg))o.vorrat=false;if(o.plan||o.vorrat)o.essen=false;
      acts=Object.keys(ACT).filter(function(f){return o[f]&&has(ACT[f])}).map(function(f){return ACT[f]})}
    var said=[];
    for(var i=0;i<acts.length;i++){var n=acts[i],t=has(n),a,r;if(!t)continue;
      if(n==="add_to_diary"&&imgs.length&&!hintOf(msg)){var seen=await see(imgs);
        var pre=seen?await foods(seen,[]):[],sum=pre.reduce(function(a,x){return a+x.kcal},0),det=pre.length&&!quiet?" ("+pre.map(function(x){return x.amount}).join(", ")+", zusammen etwa "+sum+" kcal)":"";
        said.push(seen?"Ich sehe: "+seen+". Stimmt das?"+det+" Dann antworte mit „ja“, und ich trage es ein. Sonst schreib mir kurz, was es war und wie groß, zum Beispiel „1 Mini-Riegel“.":"Auf dem Foto erkenne ich das leider nicht sicher. Schreib mir kurz, was es war, zum Beispiel „1 Mars Mini“, dann trage ich es ein.");continue}
      if(n==="add_to_diary"){var items=await foods(imgs.length?hintOf(msg):msg,[]);if(!items.length)continue;
        r=await t.execute({meal:mealNow(ctx,msg),items:items});var k=items.reduce(function(s,x){return s+x.kcal},0);
        said.push(quiet?"Ist eingetragen. Lass es dir schmecken!":"Ist eingetragen, zusammen etwa "+k+" kcal."+(r&&r.uebrig_kcal!=null?(r.uebrig_kcal>=0?" Heute hast du noch "+r.uebrig_kcal+" kcal übrig.":" Damit bist du heute "+(-r.uebrig_kcal)+" kcal drüber. Kein Drama, morgen ist ein neuer Tag."):""))}
      else if(n==="add_water"){a=JSON.parse(await ask({system:"Wie viel Wasser hat die Person getrunken? Gib die Gesamtmenge in Millilitern an. Glas = 250, kleine Flasche = 500, große Flasche = 1500, halber Liter = 500.",prompt:msg,schema:obj({milliliter:N},["milliliter"])}));
        var l=num(a.milliliter,5000)/1000;if(!l)continue;r=await t.execute({liters:l});said.push("Wasser ist drin."+(r&&r.ziel_l?" Heute sind es "+String(r.wasser_heute_l).replace(".",",")+" von "+String(r.ziel_l).replace(".",",")+" l.":""))}
      else if(n==="add_workout"){a=JSON.parse(await ask({system:"Lies Sportart (deutsches Hauptwort, z. B. Joggen, Radfahren, Krafttraining) und Dauer in Minuten aus. Ohne Zeitangabe nimm 30. met ist der übliche MET-Wert: Spazieren 3.5, Krafttraining 5, Radfahren 7, Joggen 8, Schwimmen 7, Yoga 2.5, Fußball 8.",prompt:msg,schema:obj({activity:S,minutes:N,met:N},["activity","minutes","met"])}));
        r=await t.execute(a);said.push(quiet?"Training ist eingetragen. Stark!":"Training ist eingetragen"+(r&&r.kcal?", etwa "+r.kcal+" kcal verbrannt":"")+". Stark!")}
      else if(n==="save_pantry"){a=JSON.parse(await ask({system:"Nenne alle Lebensmittel mit kurzen, verständlichen deutschen Namen. Keine Haushaltswaren, keine Preise, keine Mengen.",prompt:imgs.length?"Lies die Lebensmittel vom Kassenbon ab.":msg,images:imgs,schema:obj({items:{type:"array",items:S}},["items"])}));
        if(!(a.items||[]).length)continue;await t.execute({items:a.items});said.push("Deine Vorräte sind gespeichert. Frag mich gern nach einer Rezeptidee dazu.")}
      else if(n==="set_day_plan"){a=JSON.parse(await ask({system:"Die Person hat heute noch ein besonderes Essen vor. event: kurzer Name dieses Essens. event_meal: welche Mahlzeit das ist. reserved_kcal: realistische kcal dafür (Pizza 900, Burger mit Pommes 1100, Restaurant 900, Raclette 1000, Kuchen 400). tips: 1 bis 2 leichte Ideen NUR für Mahlzeiten, die heute noch offen sind und vor oder neben dem Essen passen, mit kcal.",
          prompt:(ctx.match(/Tagebuch-Datum[^\\n]*|Gegessen:[^\\n]*|Einträge:[^\\n]*/g)||[]).join("\\n")+"\\nNachricht: "+msg,schema:obj({event:S,event_meal:MEALS,reserved_kcal:N,tips:{type:"array",items:obj({meal:MEALS,idea:S,kcal:N},["meal","idea","kcal"])}},["event","event_meal","reserved_kcal","tips"])}));
        var em=MEAL[a.event_meal]||"d",tips=(a.tips||[]).filter(function(x){return MEAL[x.meal]&&MEAL[x.meal]!==em}).slice(0,3);
        await t.execute({event:a.event,event_meal:em,reserved_kcal:a.reserved_kcal,tips:tips.map(function(x){return {meal:MEAL[x.meal],idea:x.idea,kcal:x.kcal}})});
        said.push(quiet?"Dein Plan steht: "+a.event+" ist eingeplant.":"Dein Plan steht: Für "+a.event+" habe ich "+Math.round(a.reserved_kcal)+" kcal reserviert."+(tips.length?"\\nBis dahin zum Beispiel:\\n"+tips.map(function(x){return "- "+x.meal+": "+x.idea+" ("+Math.round(x.kcal)+" kcal)"}).join("\\n"):""))}
    }
    if(said.length)return said.join("\\n");
    if(acts.length)return "Das habe ich nicht erkannt. Schreib mir bitte genauer, was es war, zum Beispiel \\"2 Brötchen mit Käse\\".";
    // Ganze Wochenpläne rechnet das kleine Modell falsch (teils viel zu wenig kcal), deshalb lieber ehrlich ablehnen.
    if(/(7|sieben)[- ]tage|wochenplan|plan für (die|eine) woche/i.test(msg))return "Einen ganzen Wochenplan bekomme ich auf dem Handy noch nicht zuverlässig hin. Frag mich lieber nach Ideen für heute oder morgen, zum Beispiel: Was passt heute Abend noch?";
    var h=hist.slice(-4).map(function(m){return (m.role==="user"?"Person: ":"Coach: ")+String(m.content).slice(0,400)}).join("\\n");
    try{return await ask({system:COACH+PORT+(quiet?"\\nNenne keine Kalorien- oder Grammzahlen, sprich in Portionen.":""),
      prompt:"Aktueller Stand:\\n"+ctx+(h?"\\n\\nBisheriges Gespräch:\\n"+h:"")+"\\n\\nNachricht der Person:\\n"+msg,images:imgs})}
    catch(e){if(e.code==="refusal")return "Dazu kann ich leider nichts sagen. Frag mich gern etwas zu deinem Essen, deinem Ziel oder Rezeptideen.";throw e}}

  async function sample(input,opts){opts=opts||{};var imgs=await images(opts),msgs=typeof input==="string"?[{role:"user",content:input}]:input.filter(function(m){return m&&m.content}),last=String(msgs[msgs.length-1].content),text;
    var a=last.indexOf("\\n\\nAktueller Stand:\\n"),b=last.lastIndexOf("\\n\\nNachricht:\\n");
    if(opts.tools&&a>=0&&b>a)text=await coach(last.slice(0,a),last.slice(a+19,b),last.slice(b+13).trim(),msgs.slice(0,-1),imgs,opts);
    else text=await ask({prompt:last,images:imgs});
    text=String(text).replace(/\\*\\*|^#+ /gm,"").trim();if(opts.onText)opts.onText({text:text});return {text:text}}
  sample.json=async function(prompt,opts){var imgs=await images(opts||{}),p=String(prompt),i=p.lastIndexOf("\\n\\nMahlzeit: ");
    if(p.indexOf('{"items":[{"name":')>=0&&i>=0){var t=p.slice(i+12).trim();return {items:await foods(t==="siehe Foto"?"":t,imgs)}}
    var r=await ask({prompt:p,images:imgs}),m=String(r).match(/\\{[\\s\\S]*\\}|\\[[\\s\\S]*\\]/);if(!m)throw new Error("Keine Antwort");return JSON.parse(m[0])};
  var prev=window.claude;window.claude={use:async function(n){if(n==="sample")return sample;return prev&&prev.use?prev.use(n):null}};
})();`;
}

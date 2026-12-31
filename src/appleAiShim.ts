// Kostenlose Apple-KI (auf dem iPhone) für die Web-Oberfläche. Gleiche Schnittstelle wie aiShim.ts: sample(input, opts) und sample.json(prompt, opts).
// Das kleine Modell ruft Werkzeuge nicht zuverlässig auf. Deshalb erkennt es hier nur die Absicht und die Angaben (festes JSON-Schema),
// eingetragen und bestätigt wird von der App selbst. So wird nie etwas bestätigt, das nicht gespeichert wurde.
// `transport` ist ein JS-Ausdruck: (request) => Promise<string>.
export function appleAiShim(transport: string): string {
  return `(function(){
  var raw=${transport};
  var HINT={off:"Für die KI bitte Apple Intelligence einschalten: iPhone-Einstellungen, dann Apple Intelligence & Siri.",loading:"Die KI wird auf deinem iPhone gerade noch geladen. Bitte später nochmal versuchen, am besten im WLAN.",unsupported:"Die KI braucht ein iPhone mit Apple Intelligence und iOS 27. Suche, Barcode und Tagebuch funktionieren auch ohne."};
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
  // Weitere Richtwerte, die nicht im Prompt stehen (sonst wird er für das kleine Modell zu lang).
  var TAB2="Croissant 60 g | 406/8/45/21; Brezel 85 g | 290/9/56/3; Laugenstange 85 g | 290/9/56/3; Bagel 90 g | 265/10/51/2; Baguette 60 g | 260/9/54/1; Körnerbrötchen 70 g | 280/10/46/6; Fladenbrot 100 g | 260/8/52/2; "+
    "Pizzastück 110 g | 250/10/30/9; Omelett 120 g | 155/11/1/12; Spiegelei 55 g | 190/13/1/15; Sandwich 180 g | 240/11/25/10; Wrap 250 g | 210/10/23/8; Frikadelle 100 g | 240/17/8/15; Bratwurst 100 g | 290/13/1/26; Leberkäse 120 g | 280/12/1/25; Fischstäbchen 30 g | 200/13/18/8; Chicken Nugget 18 g | 250/15/16/14; Garnelen 100 g | 90/20/0/1; Speck 20 g | 330/16/1/29; Kochschinken 20 g | 110/20/1/3; Salami 10 g | 380/22/1/32; Hackfleisch 125 g | 235/20/0/17; Tofu 100 g | 144/15/3/8; "+
    "Lasagne 350 g | 160/8/13/8; Curry mit Reis 400 g | 140/7/17/5; Gebratener Reis 300 g | 165/5/26/4; Gebratene Nudeln 350 g | 160/6/21/5; Ramen 500 g | 90/5/10/3; Bowl 450 g | 140/8/15/5; Kartoffelpüree 200 g | 100/2/14/4; Bratkartoffeln 200 g | 150/3/20/6; Knödel 90 g | 130/4/25/1; Kroketten 100 g | 220/4/28/10; "+
    "Schokoriegel 45 g | 480/5/62/23; Praline 12 g | 550/6/52/35; Keks 10 g | 480/6/65/21; Muffin 90 g | 390/5/48/19; Donut 60 g | 420/6/47/23; Waffel 70 g | 320/7/40/15; Pfannkuchen 90 g | 210/7/26/9; Gummibärchen 40 g | 343/7/77/0; Popcorn 30 g | 450/9/60/18; "+
    "Orange 150 g | 47/1/9/0; Mandarine 70 g | 50/1/11/0; Birne 160 g | 57/0/13/0; Kiwi 75 g | 60/1/11/1; Pfirsich 130 g | 42/1/9/0; Erdbeeren 150 g | 32/1/6/0; Himbeeren 100 g | 36/1/5/0; Heidelbeeren 100 g | 57/1/12/0; Weintrauben 100 g | 69/1/16/0; Melone 200 g | 32/1/7/0; Ananas 100 g | 52/0/12/0; Mango 150 g | 62/1/14/0; "+
    "Tomate 100 g | 18/1/3/0; Gurke 100 g | 15/1/2/0; Paprika 150 g | 31/1/5/0; Karotte 80 g | 41/1/7/0; Brokkoli 200 g | 34/3/3/0; Avocado 80 g | 160/2/2/15; Erbsen 100 g | 82/6/11/1; Mais 80 g | 90/3/16/1; Pilze 100 g | 25/3/1/0; Bohnen 100 g | 100/7/15/1; "+
    "Mozzarella 125 g | 254/18/1/20; Feta 50 g | 264/14/4/21; Frischkäse 30 g | 240/6/4/23; Quark 250 g | 67/12/4/0; Skyr 150 g | 63/11/4/0; Leberwurst 20 g | 320/14/1/29; Mortadella 20 g | 300/13/1/27; Mett 50 g | 240/18/0/19; Wiener Würstchen 50 g | 280/13/1/25; Weißwurst 60 g | 270/12/1/25; Gulasch 300 g | 110/12/5/5; Kartoffelsalat 200 g | 140/2/14/8; Nudelsalat 200 g | 200/5/20/11; Falafel 25 g | 300/12/28/16; Lahmacun 200 g | 220/10/27/8; Pudding 150 g | 120/3/18/4; Hüttenkäse 200 g | 95/12/3/4; Thunfisch 130 g | 110/25/0/1; Linsen 200 g | 115/9/20/0; Süßkartoffel 200 g | 86/2/20/0; Erdnussbutter 20 g | 600/25/13/50; Hummus 50 g | 240/7/14/17; Honig 20 g | 320/0/80/0; Ketchup 20 g | 105/1/24/0; Mayonnaise 15 g | 700/1/2/77; Soße 60 g | 90/2/7/6; "+
    "Kaffee 200 g | 2/0/0/0; Tee 250 g | 1/0/0/0; Cappuccino 200 g | 40/2/3/2; Latte Macchiato 300 g | 55/3/5/3; Kakao 250 g | 80/3/11/3; Limonade 330 g | 40/0/10/0; Energydrink 250 g | 46/0/11/0; Smoothie 250 g | 55/1/12/0; Eistee 330 g | 28/0/7/0; Aperol Spritz 200 g | 80/0/9/0; Sekt 100 g | 78/0/3/0; Cocktail 250 g | 100/0/12/0; Radler 500 g | 40/0/6/0; Schnaps 20 g | 230/0/0/0; Apfelschorle 300 g | 25/0/6/0; Cola Zero 330 g | 0/0/0/0.";
  function rows(T){return T.replace(/\\.$/,"").split("; ").map(function(x){var m=x.match(/^(.*?) (\\d+) g \\| (.*)$/),v=m[3].split("/").map(Number);return {n:m[1],g:+m[2],v:v}})}
  var ROWS=rows(TAB),ALL=ROWS.concat(rows(TAB2));
  var ALIAS={eier:"ei",brote:"brot",vollkornbrot:"brot",mischbrot:"brot",graubrot:"brot",bauernbrot:"brot",weißbrot:"brot","weißes brot":"brot","dunkles brot":"brot",schwarzbrot:"brot",roggenbrot:"brot",toastscheibe:"toast",laugenbrötchen:"laugenstange",brotscheibe:"brot",brotscheiben:"brot",semmel:"brötchen",semmeln:"brötchen",kaisersemmel:"brötchen",schrippe:"brötchen",weizenbrötchen:"brötchen",mohnbrötchen:"brötchen",sesambrötchen:"brötchen",vollkornbrötchen:"körnerbrötchen",mehrkornbrötchen:"körnerbrötchen",
    toastbrot:"toast",toastbrote:"toast",toasts:"toast",toastscheiben:"toast",äpfel:"apfel",bananen:"banane",brezeln:"brezel",breze:"brezel",pretzel:"brezel",brezn:"brezel",laugenbrezel:"brezel",croissants:"croissant",bagels:"bagel",pizzastücke:"pizzastück",pizzaecke:"pizzastück","pizza margherita":"pizza","pizza salami":"pizza",omelette:"omelett",omelettes:"omelett",omeletts:"omelett",spiegeleier:"spiegelei","gekochtes ei":"ei","gekochte eier":"ei",
    sandwiches:"sandwich",wraps:"wrap",frikadellen:"frikadelle",bulette:"frikadelle",buletten:"frikadelle",bratwürste:"bratwurst","chicken nuggets":"chicken nugget",nuggets:"chicken nugget",schnitzel:"schnitzel","wiener schnitzel":"schnitzel","paniertes schnitzel":"schnitzel","pommes frites":"pommes",kartoffel:"kartoffeln",spaghetti:"nudeln",penne:"nudeln",pasta:"nudeln","spaghetti mit bolognese":"spaghetti bolognese","spaghetti mit tomatensauce":"nudeln mit tomatensauce","nudeln mit bolognese":"spaghetti bolognese",würste:"bratwurst",würstchen:"bratwurst",cocacola:"cola","coca-cola":"cola","coca cola":"cola","coca-cola zero":"cola zero","döner kebab":"döner",dönertasche:"döner",kebab:"döner",hamburger:"burger",cheeseburger:"burger",
    schokoladenriegel:"schokoriegel",pralinen:"praline",kekse:"keks",cookie:"keks",cookies:"keks",muffins:"muffin",donuts:"donut",waffeln:"waffel",orangen:"orange",mandarinen:"mandarine",birnen:"birne",kiwis:"kiwi",erdbeere:"erdbeeren",himbeere:"himbeeren",trauben:"weintrauben",tomaten:"tomate",kirschtomaten:"tomate",gurken:"gurke",gurkenscheiben:"gurke",karotten:"karotte",möhre:"karotte",möhren:"karotte",champignons:"pilze",orangensaft:"saft",apfelsaft:"saft","schwarzer kaffee":"kaffee",espresso:"kaffee",milchkaffee:"kaffee mit milch",limo:"limonade",rotwein:"wein",weißwein:"wein",blattsalat:"salat","grüner salat":"salat","gemischter salat":"salat",beilagensalat:"salat",gouda:"käse",cheddar:"käse",schinken:"kochschinken",aufschnitt:"wurst","nuss-nougat-creme":"nutella",konfitüre:"marmelade",sauce:"soße",wassermelone:"melone",honigmelone:"melone",stulle:"brot",butterbrot:"brot",käsebrot:"brot",weizen:"bier",weizenbier:"bier",weißbier:"bier",pils:"bier",helles:"bier",aperol:"aperol spritz",prosecco:"sekt",schorle:"apfelschorle",mayo:"mayonnaise",majo:"mayonnaise",hähnchen:"hähnchenbrust",hähnchenfilet:"hähnchenbrust",lachsfilet:"lachs"};
  function norm(s){var n=String(s).toLowerCase().replace(/\\(.*?\\)/g,"").trim().replace(/^(scheiben?|teller|schale|schüssel|portion(en)?|gl(as|äser)|dosen?|flaschen?|tassen?|stück(e)?|stapel|handvoll|kugeln?)\\s+/,"").replace(/ (1 stück|1 kugel|gekocht|paniert)$/,"").trim();return ALIAS.hasOwnProperty(n)?ALIAS[n]:n}
  function row(name){var n=norm(name),find=function(n){return ALL.find(function(r){return norm(r.n)===n})};return find(n)||(n.length>4?find(norm(n.replace(/(en|n|s|e)$/,"")))||find(norm(n.replace(/n$/,""))):undefined)}
  var FOODSYS="Du bist Ernährungsexperte und schätzt Mahlzeiten mit deutschen Standardwerten. Nenne jede gegessene Speise genau einmal. Fertige Gerichte (Spaghetti Bolognese, Döner, Pizza) sind EIN Lebensmittel. Lass nichts weg und erfinde nichts dazu. Wasser und Sport gehören nicht dazu.\\n"+
    "Beispiel: \\"2 Brote mit Käse und ein Saft\\" ergibt drei Einträge: Brot anzahl 2, Scheibe Käse anzahl 2, Saft anzahl 1. \\"3 Eier mit Speck\\" ergibt Ei anzahl 3 und Speck.\\n"+
    "Ein Schokoriegel wiegt meist 20 bis 60 g, ein Mini-Riegel etwa 15 bis 20 g. Belag wie Käse zählt je Brötchen oder Brot eine Scheibe. Nennt die Person ein Gewicht, nimm genau das und anzahl 1.\\n"+
    "Übliches Gewicht: "+ROWS.map(function(r){return r.n+" "+r.g+" g"}).join(", ")+".";
  function num(x,max){x=+x;return isFinite(x)?Math.max(0,Math.min(max,x)):0}
  // Aus Gewicht und Werten pro 100 g rechnen. Passen kcal und Nährstoffe nicht zusammen, zählt die Summe der Nährstoffe nicht mehr als die kcal-Angabe.
  function toItem(x){var cnt=num(x.anzahl,50)||1,am=String(x.amount).match(/^(\\d+)(?!\\d|[.,/])\\s*(?!\\s*(g|ml|l|kg)\\b)/);if(cnt===1&&am&&+am[1]>1&&+am[1]<=20)cnt=+am[1];if(x.cnt)cnt=x.cnt;var R=row(x.name),g=piece(x.name,R&&x.std?R.g:num(x.gramm,3000)||(R?R.g:100),0)*cnt*(R&&x.mul||1),v=R?R.v:[num(x.kcal100,900),num(x.protein100,100),num(x.carbs100,100),num(x.fat100,100)],k=v[0],p=v[1],c=v[2],f=v[3],sum=4*p+4*c+9*f;
    // Umgekehrt: viel mehr kcal, als die Nährwerte hergeben, hat das Modell erfunden (Alkohol ausgenommen).
    if(!R&&sum>0&&k>sum*1.35+30&&!/wein|bier|sekt|schnaps|vodka|wodka|rum|gin|likör|cocktail|aperol|spritz|whisky/i.test(x.name))k=sum;
    if(!R&&sum>0&&k>0&&sum>k*1.25){var q=k/sum;p*=q;c*=q;f*=q}
    var r=function(v){return Math.round(v*g/10)/10};return {name:x.name,amount:x.cnt>1||/^\\s*[\\d.,]*\\s*(g|gramm|ml)?\\s*$/i.test(x.amount)||norm(x.amount)===norm(x.name)?(cnt>1?cnt+" Stück, ":"")+Math.round(g)+" g":/\\d\\s*(g|ml|l|kg)\\b/.test(x.amount)?x.amount:x.amount+", "+Math.round(g)+" g",kcal:Math.round(k*g/100),protein:r(p),carbs:r(c),fat:r(f)}}
  // Fotos: Erst nur beschreiben lassen, was wirklich zu sehen ist (ohne Lebensmittel-Liste, die das kleine Modell zum Raten verleitet).
  // Gerechnet wird danach immer über den Text, so wie bei einer getippten Eingabe.
  var SEE=obj({essen:{type:"boolean",description:"Ist auf dem Foto wirklich Essen oder ein Getränk zu sehen?"},aufschrift:{type:"string",description:"Lesbare Marke oder Aufschrift auf einer Verpackung, sonst leer"},produkt:{type:"string",description:"Was genau zu sehen ist, mit Marke, Anzahl, Belag und Beilagen, z. B. 1 Mars Mini, 2 Brötchen mit Käse, 1 Schnitzel mit Pommes."},lebensmittel:{type:"array",description:"Alle Lebensmittel aus produkt einzeln, auch Belag, Aufstrich und Beilagen. Leer, wenn unklar.",items:obj({name:{type:"string",description:"Genauer deutscher Name in der Einzahl, bei Verpackungen mit Marke, z. B. Mars Mini, Brötchen, Käse"},anzahl:{type:"number",description:"Wie viele Stück oder Scheiben zu sehen sind"}},["name","anzahl"])}},["essen","aufschrift","produkt","lebensmittel"]);
  // Apples eingebaute Bilderkennung (Vision): liest Text, erkennt den Bildinhalt und Barcodes. Kostenlos, auf dem Gerät.
  async function vision(imgs){try{var v=JSON.parse(await ask({analyze:true,prompt:"",images:imgs}));return v&&typeof v==="object"?v:{}}catch(e){return {}}}
  var HIT={},SEEN={};
  // Produktdatenbank der Oberfläche (index.html stellt sie als window.__mampfFoods bereit).
  function db(){return window.__mampfFoods||{list:[],get:function(){return null},lookup:async function(){return null}}}
  // Barcode auf dem Foto: exaktes Produkt aus der Datenbank (oder live von Open Food Facts).
  async function byCode(codes){for(var i=0;i<(codes||[]).length;i++){var c=String(codes[i]),ids=["o"+c];if(c.length===12)ids.push("o0"+c);if(c.length===13&&c[0]==="0")ids.push("o"+c.slice(1));
      var f=null;try{f=ids.map(function(x){return db().get(x)}).find(Boolean)||null;if(!f)f=await db().lookup(c)}catch(e){}
      if(f&&f.n&&f.k>=0){var t=f.n.replace(/[()]/g,"")+(f.b&&f.n.toLowerCase().indexOf(f.b.toLowerCase())<0?" von "+f.b.replace(/[()]/g,""):"");t=t.replace(/\\d+\\s*x\\s*(?=\\d)/gi,"").replace(/\\d+([.,]\\d+)?\\s*(g|ml|l|kg)\\b/gi,"").replace(/\\s+/g," ").trim();HIT[key(words(t))]=f;return {t:t,f:f}}}return null}
  // Gewicht auf der Verpackung ("52,7 g", "0,33 l"), nur wenn es zu einer Einzelportion passt. Auf der Nährwerttabelle stehen andere Zahlen.
  function printed(text){if(/n(ä|a)hrwert|nutrition|energie|brennwert|eiwei(ß|ss)|kohlenhydrat/i.test(text))return "";var re=/(\\d+(?:[.,]\\d+)?)\\s*(g|ml|cl|l)(?![a-z])/gi,m,out=[];
    if(/\\d\\s*[x×]\\s*\\d/i.test(text))return "";while((m=re.exec(text))){var u=m[2].toLowerCase(),n=parseFloat(m[1].replace(",","."))*(u==="l"?1000:u==="cl"?10:1);if(u==="g"?n>=10&&n<=120:n>=100&&n<=500)out.push(Math.round(n)+(u==="g"?" g":" ml"))}
    return out.filter(function(x,i){return out.indexOf(x)===i}).length===1?" "+out[0]:""}
  async function see(imgs){var v=await vision(imgs),bc=await byCode(v.codes),pw=printed(String(v.text||""));if(bc)return "1 "+bc.t+(bc.f.por===100?pw:"");
    var tip=(v.text?"\\nText auf dem Foto (sicher gelesen): "+String(v.text).slice(0,600):"")+((v.labels||[]).length?"\\nBildinhalt laut iPhone-Bilderkennung (englisch, mit Sicherheit): "+v.labels.join(", "):"");
    var o=JSON.parse(await ask({system:"Du beschreibst Fotos für eine Kalorien-App. Nenne NUR, was wirklich auf dem Foto zu sehen ist. Lies zuerst Marken und Aufschriften auf Verpackungen. Rate nicht und erfinde nichts. Fertige Gerichte (Pizza, Döner, Burger, Spaghetti Bolognese) sind EIN Lebensmittel, Beilagen und Belag zählen einzeln. Teller, Besteck und Deko gehören nicht dazu. Zähle die Teile genau.\\n"+
        "Achte auf die Form: Toast ist eine flache, viereckige Scheibe, oft diagonal zu Dreiecken geschnitten; ein Brötchen ist rund oder oval, hoch und hat rundum Kruste; Brot ist eine Scheibe mit dunkler Rinde. Flaches paniertes Fleisch ist Schnitzel, Fladenbrot gefüllt mit Fleisch und Salat ist Döner, Nudeln mit Hackfleischsoße sind Spaghetti Bolognese.",
      prompt:"Was ist auf diesem Foto zu sehen?"+(tip?"\\n\\nHinweise vom iPhone, nutze sie:"+tip+"\\nPasst ein gelesener Markenname zum Bild, nimm genau dieses Produkt.":""),images:imgs,schema:SEE}));
    var a=String(o.aufschrift||"").trim(),L=(o.lebensmittel||[]).map(function(x){return {n:String(x.name||"").replace(/^\\d+\\s*x?\\s+/,"").replace(/[(),]/g," ").replace(/\\s+/g," ").trim(),c:Math.max(1,Math.min(20,Math.round(+x.anzahl)||1))}}).map(function(x){if(BULK.test(norm(x.n)))x.c=1;if(norm(x.n)==="pizza"&&(x.c>1||pizza(String(o.produkt))))x.n="Pizzastück";return x}).filter(function(x){return x.n&&!/^(teller|besteck|wasser|gewürze?|kräuter|deko|serviette|gr(ü|u)nes blatt|blatt|leere?|leerer? .*|nichts|keine?s? .*|unbekannt|hintergrund|(graue |blaue |weiße |leere )?(fläche|wand|farbe)|himmel|person|mensch|tisch)$/i.test(x.n)});
    L=L.filter(function(x,i){return L.findIndex(function(y){return norm(y.n)===norm(x.n)})===i});
    if(!o.essen&&!a)return "";
    // Verpacktes Produkt: Name plus Aufschrift genau in der Datenbank suchen, dann zählt das Gewicht von der Packung.
    if(L.length<=1&&a){var n=L[0]?L[0].n:"",h=product(n+" "+a,true)||product(a,true);if(h){var pn=h.f.n.replace(/[()]/g,"").replace(/\\d+([.,]\\d+)?\\s*(g|ml|l|kg)\\b/gi,"").trim();HIT[key(words(pn))]=h.f;return (L[0]?L[0].c:1)+" "+pn+(L[0]&&L[0].c>1?"":pw)}
      if(!n)return o.essen?a:"";if(!o.essen&&!row(n))return "";if(!row(n)&&n.toLowerCase().indexOf(a.toLowerCase())<0)L[0].n=n+" ("+a+")"}
    if(!o.essen&&!a)return "";
    // Was die iPhone-Bilderkennung sehr sicher sieht, das Modell aber vergessen hat, kommt dazu.
    (v.labels||[]).forEach(function(l){var m=String(l).match(/^(.*) (\\d+) %$/),g=m&&+m[2]>=60&&LABEL[m[1]];if(!g)return;
      if(g==="Sushi"){L=L.filter(function(x){return !/lachs|fisch|reis|thunfisch|garnelen/.test(norm(x.n))})}
      if(!L.some(function(x){return norm(x.n)===norm(g)||norm(x.n).indexOf(norm(g))>=0||MEALY.test(norm(x.n))&&g!=="Pommes"}))L.push({n:g,c:g==="Sushi"?8:1})});
    if(L.some(function(x){return /curry/i.test(x.n)&&!/wurst/i.test(x.n)})&&L.some(function(x){return norm(x.n)==="reis"}))L=[{n:"Curry mit Reis",c:1}];
    // Belag und Beilage stecken bei Burger, Döner und Sandwich schon in den Werten.
    if(L.some(function(x){return /^(burger|döner|dürüm|sandwich|wrap)$/.test(norm(x.n))}))L=L.filter(function(x){return !/^(käse|salat|tomate|gurke|zwiebeln?|brötchen|frikadelle|fleisch|soße|ketchup|toast|brot)$/.test(norm(x.n))});
    // Brot, Brötchen und Toast verwechselt das kleine Modell leicht. Eine gezielte Frage nur nach der Form ist deutlich treffsicherer.
    var isBread=function(x){return /^(brot|brötchen|körnerbrötchen|toast|bagel|baguette)$/.test(norm(x.n))},br=L.filter(isBread),only=L.length>0&&L.every(function(x){return TOP.test(norm(x.n))});
    if(br.length===1||only){try{
        var opt=Object.keys(BREAD).filter(function(k){return !(br.length&&/scheiben? /i.test(String(o.produkt))&&BREAD[k]==="Brötchen")});if(only)opt.push("kein Brot zu sehen");
        var w=JSON.parse(await ask({system:"Du bestimmst die Art eines Gebäcks auf einem Foto. Achte nur auf Form und Farbe des Gebäcks, nicht auf den Belag.",prompt:"Welches Gebäck ist auf dem Foto?",images:imgs,schema:obj({form:{type:"string",enum:opt}},["form"])})).form;
        if(BREAD[w]){if(only)L.unshift({n:BREAD[w],c:1});else if(!(BREAD[w]==="Brötchen"&&norm(br[0].n)==="körnerbrötchen"))br[0].n=BREAD[w]}}catch(e){}}
    var s=L.map(function(x){return x.c+" "+x.n}).join(", ");if(L.length)SEEN[s]=L;return s}
  // Davon zählt eine Portion, nicht jedes einzelne Stück auf dem Teller.
  var BULK=/beere|trauben|kartoffel|pommes|nudel|spaghetti|reis|salat|gemüse|erbsen|mais|pilze|bohnen|nüsse|chips|gummibärchen|popcorn|müsli|haferflocken|kroketten|soße|ketchup|mayonnaise|brokkoli|gurke$|butter|marmelade/;
  var TOP=/^(käse|wurst|kochschinken|salami|butter|marmelade|nutella|frischkäse|honig)$/,MEALY=/spaghetti bolognese|nudeln|lasagne|pizza|currywurst|bowl|curry|auflauf|suppe|kuchen/;
  var LABEL={banana:"Banane",fries:"Pommes",sushi:"Sushi",apple:"Apfel",pretzel:"Brezel",croissant:"Croissant",pizza:"Pizza",spaghetti:"Nudeln",hamburger:"Burger",donut:"Donut",doughnut:"Donut",waffle:"Waffel",pancake:"Pfannkuchen",muffin:"Muffin"};
  var BREAD={"flache viereckige Toastscheibe oder Toast-Dreieck":"Toast","ganzes rundes oder ovales Brötchen, hoch, rundum Kruste":"Brötchen","aufgeschnittenes belegtes Brötchen":"Brötchen","Scheibe dunkles Brot, Graubrot oder Vollkornbrot":"Brot","Ring mit Loch in der Mitte (Bagel)":"Bagel","langes Baguette":"Baguette"};
  // Produkte in der mitgelieferten Datenbank (BIG in index.html) nachschlagen: echte Nährwerte statt Schätzung.
  // Es zählt nur ein Treffer, bei dem alle Wörter gleich sind, sonst käme z. B. bei "Mars" ein Mars-Eis heraus.
  function words(t){return String(t).toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/ß/g,"ss").replace(/\\d+([.,]\\d+)?\\s*(g|ml|l|kg|gramm)\\b/g," ").replace(/[^a-z0-9]+/g," ").trim().split(" ").filter(function(w){return w&&!/^(stuck|packung|dose|flasche|becher|riegel|bar|schokoriegel|x)$/.test(w)}).map(function(w){return w.length>3?w.replace(/s$/,""):w})}
  function key(w){return w.filter(function(x,i){return w.indexOf(x)===i}).sort().join(" ")}
  var IDX=null,IDXN=0;
  function index(){var L=db().list;if(IDX&&IDXN===L.length)return IDX;IDX={};IDXN=L.length;
    L.forEach(function(f){if(f.src!=="o"||!(f.k>=0))return;var n=words(f.n),a=key(n),b=key(n.concat(words(f.b)));[a,b].forEach(function(k,i){if(!k||(i&&k===a))return;var o=IDX[k];
      if(!o||(o.por===100&&f.por!==100&&f.por>=5&&!(SNACK.test(f.n)&&f.por>120)))IDX[k]=f})});return IDX}
  // Allgemeine Wörter wie "Salat" oder "Spaghetti" stehen auch als Produktname in der Datenbank. Ein Produkt zählt nur, wenn eine Marke genannt oder gelesen wurde.
  var BRAND=/snickers|twix|\\bmars\\b|bounty|duplo|hanuta|knoppers|kit ?kat|balisto|milky ?way|yogurette|toffifee|kinder ?(riegel|bueno|schokolade|country|pingui)|nutella|\\bcoca|\\bfanta\\b|sprite|red bull|monster|milka|haribo|pringles|oreo|corny|ritter sport|müllermilch|actimel/i;
  var BARS={snicker:50,"mar":51,twix:50,bounty:57,duplo:18,hanuta:22,knopper:25,kitkat:42,"kat kit":42,balisto:37,"milky way":22,milkyway:22};
  function branded(f,q){if(BRAND.test(q))return true;var n=words(f.n),w=words(q);return words(f.b).some(function(b){return b.length>2&&w.indexOf(b)>=0&&n.indexOf(b)<0})}
  function product(text,read){var t=String(text).trim(),m=t.match(/^(\\d{1,2})\\s*(x|stück)?\\s+(?!(g|ml|l|kg)\\b)/i),cnt=m?+m[1]||1:1,g=t.match(/(\\d+(?:[.,]\\d+)?)\\s*(kg|g|ml|l)\\b/i),par=t.match(/\\(([^)]*)\\)/);
    if(m)t=t.slice(m[0].length);var body=t.replace(/\\(.*?\\)/g," "),I=index(),f=null;
    var hk=key(words(t));if(HIT[hk])f=HIT[hk];
    if(!f)[body+" "+(par?par[1]:""),body,par?par[1]:""].map(function(q){return key(words(q))}).sort(function(a,b){return b.split(" ").length-a.split(" ").length}).forEach(function(k){if(!f&&k){f=I[k]||null;if(f&&!read&&!branded(f,t))f=null}});if(!f)return null;
    var gr=g?parseFloat(g[1].replace(",","."))*(/^(kg|l)$/i.test(g[2])?1000:1):0;return {f:f,cnt:cnt,g:gr>=1&&gr<=2000?gr:BARS[key(words(f.n))]&&!/mini/i.test(f.n)?(/\\bminis?\\b/i.test(t)?18:BARS[key(words(f.n))]):f.por,given:gr>=1&&gr<=2000}}
  // Plausibilität: Ein Riegel, Keks oder eine Süßigkeit wiegt pro Stück nie Hunderte Gramm (Datenbank hat teils Packungs- statt Stückgewichte).
  var SNACK=/riegel|\\bbars?\\b|keks|cookie|praline|bonbon|schokobon|waffel|kinder|snickers|twix|\\bmars\\b|bounty|duplo|hanuta|knoppers|kitkat|\\blion\\b|balisto|milky way|yogurette|toffifee/i;
  function piece(name,g,por){if(SNACK.test(name)&&g>120)return por>0&&por<=120?por:40;return g}
  function productItem(h){h.g=piece(h.f.n,h.g,h.f.por);var f=h.f,g=h.g*h.cnt,r=function(v){return Math.round(v*g/10)/10};return {name:f.n,amount:(h.cnt>1?h.cnt+" Stück, ":"")+Math.round(g)+" g",kcal:Math.round(f.k*g/100),protein:r(f.p),carbs:r(f.c),fat:r(f.f)}}
  function hintOf(msg){return String(msg||"").replace(/\\(Foto[^)]*\\)/g,"").trim()}
  function pizza(s){return /(scheiben?|stücke?|ecken?|viertel|dreiecke?)\\s+(\\S+\\s+)?pizza|pizza-?\\s?(stück|ecke|scheibe|slice)/i.test(s)}
  // Rührei besteht schon aus den genannten Eiern; Belag gilt für jedes Brot.
  function topping(it){var bread=it.filter(function(x){return /^(brot|brötchen|körnerbrötchen|toast|bagel)$/.test(norm(x.name))})[0],bn=bread?Math.max(num(bread.anzahl,20),+((String(bread.amount).match(/^\\d+/)||[])[0])||1):1;
    if(it.some(function(x){return norm(x.name)==="ei"}))it=it.filter(function(x){return norm(x.name)!=="rührei"&&!/^\\d+ eier/.test(norm(x.name))});
    if(bn>1&&bn<=6)it.forEach(function(x){if(/^(käse|wurst|kochschinken|salami|butter|marmelade|nutella|frischkäse|honig)$/.test(norm(x.name))&&num(x.anzahl,50)<=1&&num(x.gramm,3000)<=30)x.cnt=bn});
    return it}
  async function foods(text,imgs){if(imgs.length){text=hintOf(text)||await see(imgs);if(!text)return [];imgs=[];var kn=window.__mampfLearn&&window.__mampfLearn.find(text);if(kn)return kn.items}
    // Vom Foto erkannt und alles mit Richtwert oder Datenbank-Produkt: direkt rechnen, ohne das Modell nochmal schätzen zu lassen.
    var sl=SEEN[text],found=sl&&sl.map(function(x){return pizza(x.n)?{name:"Pizzastück",R:1}:{name:x.n,R:row(x.n),h:row(x.n)?null:product(x.n)}});
    if(sl&&found.every(function(x){return x.R||x.h}))return topping(sl.map(function(x,i){return {name:found[i].name,h:found[i].h,anzahl:x.c,amount:"",gramm:0,std:1}})).map(function(x){if(!x.h)return toItem(x);x.h.cnt=x.cnt||x.anzahl;return productItem(x.h)});
    // Gelernte Portion: Wer "Döner" schreibt und sonst 400 g isst, bekommt seine 400 g.
    var own=window.__mampfLearn&&!/\\d\\s*(g|gramm|kg|ml|l|liter)\\b|klein|gro(ß|ss)|halb|mini|riesig/i.test(text)?function(x,c){var o=window.__mampfLearn.portion(x.name);if(!o)return x;c=c||1;
      return {name:x.name,amount:(c>1?c+" Stück, ":"")+Math.round(o.g*c)+" g",kcal:Math.round(o.kcal*c),protein:o.protein*c,carbs:o.carbs*c,fat:o.fat*c}}:function(x){return x};
    // "200 g Skyr", "Skyr 200 g", "250 ml Milch": Gewicht und Name stehen fest, da gibt es nichts zu schätzen.
    var clean=text.toLowerCase().replace(/^(ich (habe|hab|hatte) |hab |hatte |heute |gerade |morgens |mittags |abends )+/,"").replace(/ (gegessen|getrunken|gehabt)[.!]?$/,"").replace(/[.!]$/,"").trim(),wm=clean.match(/^(\\d+(?:[.,]\\d+)?)\\s*(kg|g|gramm|ml|l|liter)\\s+(.+)$/),nm=wm?wm[3]:"";
    if(!wm&&(wm=clean.match(/^(.+?)\\s+(\\d+(?:[.,]\\d+)?)\\s*(kg|g|gramm|ml|l|liter)$/)))wm=[wm[0],wm[2],wm[3],nm=wm[1]];
    if(wm&&row(nm)&&!/,| und | mit |\\d/.test(nm)){var gr=parseFloat(wm[1].replace(",","."))*(/^(kg|l|liter)$/.test(wm[2])?1000:1),Rn=row(nm);
      if(gr>0&&gr<=3000)return [toItem({name:nm[0].toUpperCase()+nm.slice(1),amount:Math.round(gr)+(/l/.test(wm[2])?" ml":" g"),anzahl:1,gramm:gr})]}
    var hit=product(text);if(hit&&!row(text.replace(/^\\d+\\s+/,"")))return [own(productItem(hit),hit.cnt)];
    var o=JSON.parse(await ask({system:FOODSYS,prompt:"Gegessen: "+text,images:imgs,schema:FOODS}));
    var it=topping(o.items||[]);
    // Nennt die Person kein Gewicht und keine Größe, gilt das übliche Gewicht aus der Tabelle.
    if(!/\\d\\s*(g|gramm|kg|ml|l|liter)\\b|klein|gro(ß|ss)|halb|mini|riesig|viertel|½/i.test(text))it.forEach(function(x){x.std=1});
    // "Große Portion Pommes", "kleiner Apfel", "halbe Pizza": übliches Gewicht mal Faktor, statt das Modell raten zu lassen.
    if(!/\\d\\s*(g|gramm|kg|ml|l|liter)\\b/i.test(text))it.forEach(function(x){var R=row(x.name);if(!R)return;
      var m=text.toLowerCase().match(new RegExp("(riesig|gro(?:ß|ss)|klein|halb)[a-zß]*\\\\s+(?:(?:portion(?:en)?|teller|schüssel|schale|stück|glas|becher)\\\\s+)?"+norm(x.name).split(" ")[0].replace(/[^a-zäöüß]/g,"").slice(0,5)));
      if(m){x.std=1;x.mul=/^riesig/.test(m[1])?1.7:/^gro/.test(m[1])?1.35:m[1]==="klein"?.7:.5}});
    // Das kleine Modell macht aus Brötchen gern Brot. Es gilt, was die Person geschrieben hat.
    if(/brötchen|semmel|schrippe/i.test(text)&&!/brote?\\b/i.test(text))it.forEach(function(x){if(norm(x.name)==="brot"){x.name=/vollkorn|körner|mehrkorn/i.test(text)?"Körnerbrötchen":"Brötchen";x.std=1}});
    if(pizza(text))it.forEach(function(x){if(norm(x.name)==="pizza")x.name="Pizzastück"});
    it=it.filter(function(x,i,l){return l.findIndex(function(y){return norm(y.name)===norm(x.name)})===i});
    // Nichts erfinden: Kommt kein einziges Lebensmittel im Text vor und klingt er auch nicht nach Essen, wird nichts eingetragen.
    var low=text.toLowerCase();if(it.length>1&&!/bolo|spag|nudel|döner|keb|pizz|pide/.test(low))it=it.filter(function(x){return !/^(spaghetti bolognese|döner|pizza)$/.test(norm(x.name))});
    if(!/\\d|gegessen|getrunken|gefrühstückt|genascht|gesnackt|hatte|hab |gab |gönn|\\b(had|ate|drank)\\b|trag|portion|teller/i.test(low)&&!it.some(function(x){return [String(x.name).toLowerCase(),norm(x.name)].some(function(n){return n.split(/[^a-zäöüß]+/).some(function(w){return w.length>1&&low.indexOf(w.slice(0,4))>=0})})}))return [];
    return it.map(function(x){var h=row(x.name)?null:product(x.name),n=x.cnt||num(x.anzahl,50)||1;if(!h)return own(toItem(x),n);h.cnt=n;return own(productItem(h),n)}).filter(function(x){return x.name&&!/^(mineral|leitungs)?wasser$/i.test(x.name)&&(x.kcal>0||row(x.name)||/zero|light|tee|kaffee|zuckerfrei/i.test(x.name))})}

  function toImg(f){return new Promise(function(res,rej){var u=URL.createObjectURL(f),im=new Image();
    im.onload=function(){var s=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);
      c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL("image/jpeg",0.85).split(",")[1])};
    im.onerror=function(){URL.revokeObjectURL(u);rej(new Error("Bild nicht lesbar"))};im.src=u})}
  // Nährwerttabelle: Zeilen aus der Texterkennung (Swift sortiert sie nach Höhe und Spalte), es zählt die Spalte pro 100 g.
  function table(rows){var N=/(\\d+(?:[.,]\\d+)?)/g,num1=function(s){return parseFloat(s.replace(",","."))},R=(rows||[]).map(function(r){return String(r).replace(/(\\d)\\s+([.,])\\s*(\\d)/g,"$1$2$3").replace(/[<≤~]/g,"").replace(/\\b[oO]([.,]\\d)/g,"0$1")});
    var head=R.filter(function(r){return /100\\s*(g|ml)/i.test(r)})[0]||"",ix=head.search(/100\\s*(g|ml)/i),pre=ix>0?head.slice(0,ix):"",col=/\\d\\s*(g|ml)|portion|stück|riegel|serving/i.test(pre)?1:0,o={k:null,p:null,c:null,f:null};
    // Zahlen einer Zeile ohne Prozentangaben (Referenzmenge)
    function vals(r,re){var m=r.match(re),s=(m?r.slice(m.index+m[0].length):r).replace(/\\d+(?:[.,]\\d+)?\\s*%/g," ");return (s.match(N)||[]).map(num1)}
    // Steht neben dem Namen keine Zahl, liegt sie bei schiefen Fotos eine Zeile darüber oder darunter.
    function near(i,re){var v=vals(R[i],re);if(v.length)return v;var only=function(r){return r&&/^[\\d\\s.,g|<%]+$/i.test(r)};return only(R[i-1])?vals(R[i-1]):only(R[i+1])?vals(R[i+1]):v}
    function pick(v){return v.length?(v[col]!=null&&v.length>1?v[col]:v[0]):null}
    R.forEach(function(r,i){
      if(o.k===null&&/kcal/i.test(r)){var a=[],m,re=/(\\d+(?:[.,]\\d+)?)\\s*(?:\\(?\\s*)?kcal/gi;while((m=re.exec(r)))a.push(num1(m[1]));
        if(!a.length){var z=vals(r,/kcal\\)?/i);if(/kj/i.test(r)&&z.length>1){var kc=[];for(var j=0;j+1<z.length;j++)if(Math.abs(z[j]/4.184-z[j+1])<=Math.max(3,z[j+1]*.03))kc.push(z[j+1]);a=kc.length?kc:z}else a=z}
        o.k=pick(a)}
      if(/ges(ä|a)ttigt|davon|saturate|zucker|sugar/i.test(r)&&!/^\\s*(fett|kohlen)/i.test(r))return;
      if(o.f===null&&/\\bfett(?!s)|\\bfat\\b|mati(è|e)res grasses/i.test(r))o.f=pick(near(i,/fett|\\bfat\\b|mati(è|e)res grasses/i));
      if(o.c===null&&/kohlen|carbohyd|glucides/i.test(r))o.c=pick(near(i,/kohlen\\S*|carbohyd\\S*|glucides/i));
      if(o.p===null&&/eiwei|prot(e|é)in/i.test(r))o.p=pick(near(i,/eiwei\\S*|prot(e|é)in\\S*/i))});
    if(o.k===null)R.forEach(function(r){var m=r.match(/(\\d{2,4})\\s*kj\\D{0,4}(\\d{1,3})/i);if(o.k===null&&m)o.k=+m[2]});
    // kJ gegenprüfen: 1 kcal = 4,184 kJ. Passt der gelesene kcal-Wert nicht, zählt der umgerechnete.
    var kj=[];R.forEach(function(r){var m,re=/(\\d{2,4})\\s*kj/gi;while((m=re.exec(r)))kj.push(+m[1])});var kk=pick(kj);
    if(kk&&kk<=3780&&(o.k===null||Math.abs(o.k-kk/4.184)>Math.max(4,o.k*.06)))o.k=Math.round(kk/4.184);
    ["p","c","f"].forEach(function(x){if(o[x]>100)o[x]=null});if(o.k>902)o.k=null;
    var s=4*(o.p||0)+4*(o.c||0)+9*(o.f||0);o.ok=o.k!==null&&o.p!==null&&o.c!==null&&o.f!==null&&Math.abs(s-o.k)<=Math.max(25,o.k*.2);return o}
  window.__mampfTable=table;
  window.__mampfVision=async function(file){var v=await vision([await toImg(file)]);return table(v.rows)};
  function images(o){return Promise.all((o.images||[]).map(function(f){return typeof f==="string"?f:toImg(f)}))}

  var COACH="Du bist der Mampf-Coach in einer Kalorienzähler-App. Antworte auf Deutsch, per Du, locker und kurz (höchstens 80 Wörter), ohne Markdown, Listen mit \\"- \\".\\n"+
    "Beantworte nur die Nachricht der Person. Der aktuelle Stand ist Hintergrundwissen: wiederhole ihn nicht. Bei Dank oder Smalltalk reicht ein kurzer Satz ohne Essensvorschlag. Bei Essensideen nenne kcal und Eiweiß pro Portion und bleib unter den übrigen kcal. Das kcal-Ziel ist schon passend zum Wunsch der Person (z. B. Abnehmen) berechnet: Wer abnehmen will, soll es einhalten, viel Eiweiß und Gemüse essen und sich bewegen. Rate nie zu weniger als 1200 kcal pro Tag.\\n";
  var PORT="Werte pro Portion: "+ROWS.map(function(r){return r.n+" "+Math.round(r.g*r.v[0]/100)+" kcal, "+Math.round(r.g*r.v[1]/100)+" g Eiweiß"}).join("; ")+".";
  function risky(m){var k=m.match(/(\\d{1,4})\\s*(kcal|kalorien)/i);return /hungern|nichts mehr essen|gar nichts essen|erbrech|kotz|abführmittel|bestraf|starv|vomit|throw up|laxative|punish|pasar hambre|vomitar|laxante|castig|affamer|vomir|laxatif|punir|passar fome|vomitar|饿死|催吐|泻药|惩罚/i.test(m)||(k&&+k[1]<1000&&/am tag|pro tag|täglich|jeden tag/i.test(m))}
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
    var lastA=(hist.filter(function(m){return m.role==="assistant"}).slice(-1)[0]||{}).content||"",sug=String(lastA).match(/^Ich sehe: (.+?)(?:, wie beim letzten Mal)?\\. Stimmt das\\?/),fixed=null;
    // Korrektur eines Fotos: "Nein, das war ein Döner", "nur 2 Stück", "150 g".
    if(!imgs.length&&sug&&!/\\?\\s*$/.test(msg)){var rest=msg.trim().replace(/^(nein|nee|ne|nö|falsch|doch|no|non|não|nao|nope)(?![a-zäöüßáéíóúç])[\\s,.!]*|^(不是|不对|不)[\\s,.!，。]*/i,"").replace(/^(das|es)\\s+(war|waren|ist|sind)\\s+/i,"").replace(/^nur\\s+/i,"").trim(),one=sug[1].indexOf(",")<0,q;
      if(rest!==msg.trim()&&!rest)return "Okay, was war es dann? Schreib es mir kurz, zum Beispiel „Döner 400 g“.";
      if(/^(danke|egal|lass|vergiss|abbrechen|nichts)/i.test(rest))return "Okay, ich trage nichts ein.";
      if(one&&(q=rest.match(/^(\\d{1,2})\\s*(stück|scheiben?)?$/i)))fixed=q[1]+" "+sug[1].replace(/^\\d+\\s+/,"");
      else if(one&&(q=rest.match(/^(\\d{2,4})\\s*(g|gramm|ml)$/i)))fixed=sug[1].replace(/\\s*\\d+\\s*(g|ml)$/,"")+" "+q[1]+" g";
      else if(rest!==msg.trim())fixed=rest}
    if(!imgs.length&&sug&&/^((ja|jap|jo|jup|yes|yep|yeah|ok|okay|sí|si|oui|sim|stimmt|genau|passt|richtig|korrekt|trag (es |das )?ein)(?![a-zäöüßáéíóúç])|是|对|好|没错)/i.test(msg.trim())){msg=sug[1];acts=["add_to_diary"]}
    else if(fixed){msg=fixed;acts=["add_to_diary"]}
    else if(imgs.length)acts=/Speisekarte/.test(msg)?[]:/Kassenbon/.test(msg)?["save_pantry"]:["add_to_diary"];
    else if(risky(msg))return HELP;
    else if(!/trag|einplan|plan (das|es|den)/i.test(msg)&&(/\\?\\s*$/.test(msg)||/^(was|wie|kann|darf|soll|welche|warum|gib|erstell|schreib|mach mir|(ich )?(will|möchte|würde|muss|müsste|sollte|überlege|habe vor))\\b/i.test(msg)))acts=[];
    else{var props={},o={};FLAGS.forEach(function(f){props[f]=B});
      try{o=JSON.parse(await ask({system:ACTSYS,prompt:"Nachricht: "+msg,schema:obj(props,FLAGS)}))}catch(e){if(!/refusal/.test(e.code||""))throw e}
      if(!/zuhause|zu hause|daheim|vorrat|vorrät|kühlschrank|gekauft/i.test(msg))o.vorrat=false;if(o.plan||o.vorrat)o.essen=false;
      if(o.wasser&&!/wasser|sprudel/i.test(msg)&&/cola|saft|schorle|bier|milch|kaffee|tee\\b|limo|fanta|sprite|wein|energy|smoothie|shake/i.test(msg)){o.wasser=false;o.essen=true}
      if(o.wasser&&!o.essen&&msg.split(/[^a-zäöüß]+/i).some(function(w){return w.length>1&&!/wasser/i.test(w)&&row(w)}))o.essen=true;
      // Nur Lebensmittel genannt ("Skyr", "Müsli mit Milch", "Banane, Kaffee"): eintragen statt kommentieren.
      if(msg.replace(/[.!\\s]+$/,"").split(/\\s*(?:,|\\bund\\b|\\bmit\\b|\\+)\\s*/i).every(function(x){x=x.replace(/^(ein(e|en)?|zwei|drei)\\s+/i,"").trim();return x&&!/^wasser$/i.test(x)&&!!row(x)}))o={essen:true};
      // "0,33 l Cola", "2 Eier": Menge plus Lebensmittel ist immer ein Eintrag, auch wenn das Modell unsicher ist.
      if(!FLAGS.some(function(f){return o[f]})&&/^\\s*\\d+([.,]\\d+)?\\s*(g|gramm|kg|ml|l|liter|x|stück|scheiben?|gl(a|ä)s(er)?)?\\s+[a-zäöü]/i.test(msg)&&!/\\b(min|minuten?|stunden?|std|h|km|kilometer|schritte|kniebeugen|liegestütze|tage?|wochen?|uhr|kcal|kalorien)\\b/i.test(msg)&&msg.length<80)o[/\\bwasser\\b/i.test(msg)?"wasser":"essen"]=true;
      acts=Object.keys(ACT).filter(function(f){return o[f]&&has(ACT[f])}).map(function(f){return ACT[f]})}
    var said=[];
    for(var i=0;i<acts.length;i++){var n=acts[i],t=has(n),a,r;if(!t)continue;
      if(n==="add_to_diary"&&imgs.length&&!hintOf(msg)){var seen=await see(imgs);
        var ln=seen&&window.__mampfLearn?window.__mampfLearn.find(seen):null,pp=has("propose_items");
        var pre=ln?ln.items:seen?await foods(seen,[]):[];
        if(pp&&pre.length){await pp.execute({seen:seen,label:ln?ln.label:seen,known:!!ln,items:pre});said.push("Ich sehe: "+seen+". Stimmt das?");continue}
        var sum=pre.reduce(function(a,x){return a+x.kcal},0),det=pre.length&&!quiet?" ("+pre.map(function(x){return x.amount}).join(", ")+", zusammen etwa "+sum+" kcal)":"";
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
        a.event=String(a.event||"").replace(/^((heute|morgen|am|abend|abends|mittag|mittags|nachmittag|später|noch|gehe?n?|ich|wir|es|gibt|gibts|esse?n?|will|möchte|in|zum|einen?|eine)\\s+)+/i,"").replace(/[\\s,.!]*(plan(e|en)?( das)?( bitte)?( ein)?)[\\s.!]*$/i,"").replace(/\\s+essen( gehen)?$/i,"").trim().slice(0,40)||"Essen";a.event=a.event[0].toUpperCase()+a.event.slice(1);
        var em=MEAL[a.event_meal]||"d",tips=(a.tips||[]).filter(function(x){return MEAL[x.meal]&&MEAL[x.meal]!==em}).slice(0,3);
        await t.execute({event:a.event,event_meal:em,reserved_kcal:a.reserved_kcal,tips:tips.map(function(x){return {meal:MEAL[x.meal],idea:x.idea,kcal:x.kcal}})});
        said.push(quiet?"Dein Plan steht: "+a.event+" ist eingeplant.":"Dein Plan steht: Für "+a.event+" habe ich "+Math.round(a.reserved_kcal)+" kcal reserviert."+(tips.length?"\\nBis dahin zum Beispiel:\\n"+tips.map(function(x){return "- "+x.meal+": "+x.idea+" ("+Math.round(x.kcal)+" kcal)"}).join("\\n"):""))}
    }
    if(said.length)return said.join("\\n");
    if(acts.length)return "Das habe ich nicht erkannt. Schreib mir bitte genauer, was es war, zum Beispiel \\"2 Brötchen mit Käse\\".";
    // Ganze Wochenpläne rechnet das kleine Modell falsch (teils viel zu wenig kcal), deshalb lieber ehrlich ablehnen.
    if(/(7|sieben)[- ]tage|wochenplan|plan für (die|eine) woche/i.test(msg))return "Einen ganzen Wochenplan bekomme ich auf dem Handy noch nicht zuverlässig hin. Frag mich lieber nach Ideen für heute oder morgen, zum Beispiel: Was passt heute Abend noch?";
    // Ist das Budget schon aufgebraucht, rechnet das kleine Modell gern mit falschen Resten. Dann antwortet Mampf selbst.
    if(/^\\s*(vielen |tausend |lieben )?(danke?|dankeschön|merci|thx)( dir| schön| sehr| dir sehr)?[\\s!.,]*(coach|mampfi)?[\\s!.]*$/i.test(msg))return "Gerne! Meld dich, wenn du wieder etwas gegessen hast.";
    var ub=ctx.match(/Übrig: (-?\\d+) kcal/),left=ub?+ub[1]:null;
    if(left!==null&&left<=100&&/(passt|darf|kann|soll)[^?]*(noch|essen|rein|heute)|was (esse|koche)|noch hunger/i.test(msg)&&!/morgen|frühstück/i.test(msg))
      return (quiet?"Für heute hast du genug gegessen.":left<0?"Dein Ziel für heute ist erreicht, du bist etwa "+(-left)+" kcal drüber.":"Dein Ziel für heute ist so gut wie erreicht.")+" Kein Drama! Wenn du noch Hunger hast, nimm etwas Leichtes, zum Beispiel Gurke, Paprika, eine klare Brühe oder eine kleine Portion Magerquark.";
    var h=hist.slice(-4).map(function(m){return (m.role==="user"?"Person: ":"Coach: ")+String(m.content).slice(0,400)}).join("\\n");
    try{return await ask({system:COACH.replace("Antworte auf Deutsch","Antworte auf "+(typeof LANGNAME!=="undefined"&&LANGNAME||"Deutsch"))+PORT+(quiet?"\\nNenne keine Kalorien- oder Grammzahlen, sprich in Portionen.":""),
      prompt:"Aktueller Stand:\\n"+ctx.replace(/Übrig: -(\\d+) kcal/,"Das Tagesziel ist schon um $1 kcal überschritten, es ist nichts mehr übrig")+(h?"\\n\\nBisheriges Gespräch:\\n"+h:"")+(left!==null&&!quiet&&/noch|übrig|kcal|kalorien|passt|idee|rezept|koch/i.test(msg)?"\\n\\nHeute noch übrig: genau "+left+" kcal. Nenne keine andere Restmenge.":"")+"\\n\\nNachricht der Person:\\n"+msg,images:imgs})}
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

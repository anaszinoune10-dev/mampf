import { Platform } from 'react-native';
// Wird vor dem Laden der Seite in die WebView eingefügt.
// Stellt gespeicherte Daten wieder her und meldet jede Änderung an die App.
import { aiShim } from './aiShim';
import { appleAiShim } from './appleAiShim';
import { appleAiStatus } from '../modules/mampf-apple-ai';
import { hasNative } from '../modules/mampf-native';
import { sharedShim } from './sharedShim';

const AI_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const AI_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
// Ohne RevenueCat-Schlüssel (Testversion) bleibt der Pro-Testschalter der Web-Oberfläche aktiv.
const APPLE = process.env.EXPO_PUBLIC_NO_APPLE !== '1';
const STORE = !!(Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_RC_IOS_KEY : process.env.EXPO_PUBLIC_RC_ANDROID_KEY);

// Anfrage an die Apple-KI über die native Hülle (App.tsx beantwortet sie mit __mampfAi).
const APPLE_AI = `(function(){var n=0,open={};window.__mampfAi=function(m){var p=open[m.id];if(!p)return;delete open[m.id];clearTimeout(p.tm);
  if(m.ok!==undefined)p.res(m.ok);else{var e=new Error("KI "+m.err);e.code=m.err;p.rej(e)}};
  return function(req){return new Promise(function(res,rej){var id=++n;open[id]={res:res,rej:rej,tm:setTimeout(function(){window.__mampfAi({id:id,err:"timeout"})},90000)};window.__mampfNative.send({t:"ai",id:id,req:req})})}})()`;

/** Auf dem iPhone immer die Apple-KI (ältere Geräte bekommen einen Hinweis, es geht nichts an einen Server), auf Android der eigene Server. */
function aiScript(): string {
  if (Platform.OS === 'ios' || appleAiStatus() !== 'unsupported') return appleAiShim(APPLE_AI);
  return AI_URL && AI_KEY ? aiShim(AI_URL, AI_KEY) : '';
}

export type BridgeAuth = { token: string; uid: string } | null;

export function bridgeScript(saved: Record<string, string>, platform: string, auth: BridgeAuth = null): string {
  return `(function(){
  var saved=${JSON.stringify(saved).replace(/</g, '\\u003c')};
  try{var drop=[];for(var i=0;i<localStorage.length;i++){var lk=localStorage.key(i);if(lk&&lk.indexOf("mampf:")===0&&!(lk in saved))drop.push(lk)}drop.forEach(function(x){localStorage.removeItem(x)});for(var k in saved){if(localStorage.getItem(k)!==saved[k])localStorage.setItem(k,saved[k])}}catch(e){}
  function post(m){try{window.ReactNativeWebView.postMessage(JSON.stringify(m))}catch(e){}}
  var P=Storage.prototype,set=P.setItem,rem=P.removeItem,clr=P.clear;
  P.setItem=function(k,v){set.call(this,k,v);if(this===localStorage&&String(k).indexOf("mampf:")===0)post({t:"ls",op:"set",k:String(k),v:String(v)})};
  P.removeItem=function(k){rem.call(this,k);if(this===localStorage&&String(k).indexOf("mampf:")===0)post({t:"ls",op:"remove",k:String(k)})};
  P.clear=function(){clr.call(this);if(this===localStorage)post({t:"ls",op:"clear"})};
  window.__mampfNative={platform:${JSON.stringify(platform)},store:${STORE},apple:${APPLE},ios:${hasNative},send:post};
  // iPhone-Funktionen (modules/mampf-native): call(name, arg) liefert { ok } oder { err }.
  var nn=0,wait={};window.__mampfNativeRes=function(m){var r=wait[m.id];if(r){delete wait[m.id];r(m)}};
  window.__mampfNative.call=function(name,arg){return new Promise(function(res){var id=++nn;wait[id]=res;post({t:"native",id:id,name:name,arg:arg||{}})})};
  // Diktieren über die Spracherkennung des iPhones.
  var dP=[],dF=[],dS=[];window.__mampfSpeech=function(e){if(e.final){if(e.text)dF.forEach(function(f){f({text:e.text})})}else dP.forEach(function(f){f({text:e.text})});if(e.state==="idle")dS.forEach(function(f){f({state:"idle"})})};
  var dict={onPartial:function(f){dP.push(f)},onFinal:function(f){dF.push(f)},onState:function(f){dS.push(f)},
    start:async function(){var r=await window.__mampfNative.call("speechStart",{locale:typeof LOC!=="undefined"?LOC:"de-DE"});if(r.err){var e=new Error(r.err);e.code=r.err;throw e}},stop:function(){return window.__mampfNative.call("speechStop")}};
  var downloads={save:function(o){post({t:"save",name:String(o&&o.filename||"mampf.json"),data:String(o&&o.data||"")});return Promise.resolve()}};
  window.claude={use:async function(n){return n==="downloads"?downloads:n==="dictation"&&${hasNative}?dict:null}};
})();${aiScript()}${AI_URL && AI_KEY && auth ? sharedShim(AI_URL, AI_KEY, auth.token, auth.uid) : ''}true;`;
}

/* Une image qui se perd en chemin (réseau lent, serveur occupé) : on la redemande tout seul, quatre fois, de plus en plus espacé. Sans ça, le gravier reste noir pis les arbres restent invisibles. */
import {ImageLoader} from 'three';
const P=ImageLoader.prototype;
if(!P.rm_){P.rm_=1;const vrai=P.load,DELAIS=[1200,4000,12000,30000];
 P.load=function(url,ok,prog,non){if(typeof url!=='string'||/^(data|blob):/.test(url))return vrai.call(this,url,ok,prog,non);let n=0,fini=false;const L=this,essai=u=>{/* une image qui répond pas du tout : on repart après 25 secondes */const g=setTimeout(()=>rate(null),25000);let mort=false;const rate=e=>{if(mort||fini)return;mort=true;clearTimeout(g);if(n>=DELAIS.length){fini=true;non?.(e);return}setTimeout(()=>{if(!fini)essai(url+(url.includes('?')?'&':'?')+'r='+n)},DELAIS[n++])};return vrai.call(L,u,im=>{clearTimeout(g);if(fini)return;fini=true;ok?.(im)},prog,rate)};return essai(url)}}

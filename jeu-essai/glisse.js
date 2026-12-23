/* Les chars de drift, montés pièce par pièce. Carrosseries allégées, sans écussons ni plaques, toutes en CC BY 4.0 :
   « 1992 Nissan Silvia S13 » de bagged_ls, « Toyota AE86 Sprinter Trueno Zenki » de Martin Trafas, « FREE 1975 Porsche 911 (930) Turbo » de Lionsharp Studios, « 1985 Mazda RX-7 MK2 (FC) Coupe » de Res1n.
   Les pièces (aileron, ailes, capot, jupes, mags, échappement) sont faites ici, aux mesures de chaque char. */
import * as THREE from 'three';
import {monter} from './habitacle.js?v=2612230012';

export const KIT=[['c2','🖌️ 2e couleur',null,0],['li','⚡ Livrée',['Aucune','Deux tons','Éclair','Bandes','Éclats'],300],['ai','🪽 Aileron',['Aucun','Queue de canard','Aileron de course','Géant'],400],['la','💪 Ailes larges',['Non','Oui'],600],
 ['ca','🔲 Capot',['D’origine','Carbone','Prise d’air'],400],['ju','🔻 Jupes et lame',['Non','Oui'],400],['mg','🛞 Mags',['D’origine','Creux chromés','Blancs 6 branches','Or 10 branches','Noirs 5 branches','Bronze 6 branches','Pleins polis','Noirs lèvre chrome','Rouges 8 branches','Bronze 10 branches','Chrome fumé 5 branches','Grillage or','Laque noire 6 branches'],300],['in','🪑 Intérieur',['Noir','Beige','Rouge','Bleu','Blanc','Cognac'],300],['cb','📐 Roues penchées',['Droites','Penchées','Très penchées'],200],['ec','💨 Échappement',['D’origine','Gros canon','Double'],200]];
/* les réglages : gratuits, ils changent la conduite */
export const REGLES=[['bt','🕹️ Boîte',['Automatique','Manuelle']],['pu','🔥 Puissance',['D’origine','+20 %','+40 %','+60 %']],['po','⚖️ Poids',['D’origine','Allégé','Poids plume']],['rp','⚙️ Rapports',['Normaux','Courts','Longs']],['pn','🛞 Pression des pneus',['Normale','Molle : colle','Dure : glisse']],['df','🔩 Différentiel',['Ouvert','Autobloquant','Soudé']],['br','↩️ Braquage',['D’origine','Grand angle']],['ap','🛬 Appui',['Aucun','Léger','Moyen','Gros']],['fr','🛑 Freins',['D’origine','Sport','Course']]];
/* l’usure de chaque char, gardée sur l’appareil : bosses, saleté, grafignes */
const CU='chezmoi_usure';const USURE=(()=>{try{const d=JSON.parse(localStorage.getItem(CU))||{},r={};for(const c in d){const u=d[c];if(!u)continue;const b=v=>Math.max(0,Math.min(1,+v||0));r[c]={s:b(u.s),g:b(u.g),d:(Array.isArray(u.d)?u.d:[]).filter(x=>Array.isArray(x)&&x.length===4&&x.every(Number.isFinite)).slice(0,12)}}return r}catch(e){return{}}})();
let attenteU=0;const garderU=()=>{clearTimeout(attenteU);attenteU=setTimeout(()=>{try{localStorage.setItem(CU,JSON.stringify(USURE))}catch(e){}},1500)};
const usureDe=c=>USURE[c]||(USURE[c]={s:0,g:0,d:[]});
export const estUse=c=>{const u=USURE[c];return!!u&&(u.s>.04||u.g>.04||u.d.length>0)};
/* clé, emoji, nom inventé, fichier, longueur dans le jeu, couleur de départ, 2e couleur de départ */
export const CHARS=[['glisse','🏎️','Glisse 240','glisse',4.0,'#e9eaec','#17181b'],['panda','🐼','Panda 86','ae86',3.85,'#eeeeec','#141518'],['rotor','🌀','Rotor 7','rx7',3.95,'#8e1218','#17181b'],['turbo','🐋','Turbo 75','turbo',4.0,'#23262c','#c9a24a']];
/* la première a été mesurée à la main ; les autres portent leurs mesures dans leur fichier */
const MESURES={roue:[.72,.31,1.235,-1.235],rayon:.31,xavant:.72,nez:Array.from({length:11},(_,i)=>{const x=i*.084;return[x,2.13-.06*x*x-.40*Math.pow(x/.84,4)]}),lame:.19,arriere:-2.29,seuil:[.84,.19],flanc:[.85,.835],tolebas:.3,long:4.45};
const RAY=.31;
const bins={};
const lire=f=>bins[f]||(bins[f]=fetch('m/'+f+'.bin').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>{const n=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),tete=h.g||h;let o=4+n;const R={mes:h.m||MESURES};
 for(const [k,nv,nf] of tete){const v=new Int16Array(b.slice(o,o+nv*6));o+=nv*6;const no=new Int8Array(b.slice(o,o+nv*3));o+=nv*3;o+=o%2;const f=new Uint16Array(b.slice(o,o+nf*6));o+=nf*6;o+=(4-o%4)%4;
  const p=new Float32Array(nv*3);for(let i=0;i<nv*3;i++)p[i]=v[i]/12000;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(no,3,true));g.setIndex(new THREE.BufferAttribute(f,1));R[k]=g}return R}).catch(e=>{delete bins[f];throw e}));

const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.5,metalness:.2,...o});
/* la peinture : la livrée est calculée selon la place sur le char */
function peinture(u){const m=M('#ffffff',{roughness:.26,metalness:.38,side:THREE.DoubleSide});m.onBeforeCompile=q=>{Object.assign(q.uniforms,u);q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vK;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=position;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vK;uniform vec3 col2;uniform float liv;uniform float sale;uniform float graf;
float hu(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nu(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hu(i),hu(i+vec2(1,0)),f.x),mix(hu(i+vec2(0,1)),hu(i+vec2(1,1)),f.x),f.y);}
float bord(float d){float w=fwidth(d)+.0005;return smoothstep(-w,w,d);}
float livree(){vec3 p=vK;if(liv<.5)return 0.;
 if(liv<1.5)return bord(.60-.16*p.z-p.y+.05*sin(p.z*2.));
 if(liv<2.5){float t=abs(fract(p.z*.62+.2)-.5)*2.;float y=p.y-(.40+.34*t+.06*p.z);return bord(.075-abs(y))*bord(abs(p.x)-.60);}
 if(liv<3.5)return bord(.085-abs(abs(p.x)-.19))*bord(p.y-.62);
 vec2 q=vec2(p.z*2.3+p.x*.8,p.y*2.9+abs(p.x)*1.7);vec2 i=floor(q),f=fract(q);float h=fract(sin(dot(i,vec2(12.98,78.23)))*43758.5);return (h>.5?bord(f.x-f.y):bord(f.x+f.y-1.))*step(.38,fract(h*7.));}`).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,col2,livree());\n{vec2 s=vec2(vK.z+vK.x*.4,vK.y+vK.x*.2);float n=nu(s*5.)*.55+nu(s*17.)*.3+nu(s*60.)*.15;float gr=step(.02,graf)*smoothstep(1.-graf*.42,1.,nu(vec2(vK.z*2.4+vK.x*3.,vK.y*95.)))*smoothstep(.75,.35,vK.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.63,.64),gr*.75);float h=vK.y+.22*(n-.5);float d=smoothstep(.30+.75*sale,.12+.35*sale,h)*sale;d=max(d,smoothstep(1.-sale*.35,1.05,n)*sale*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.67,.67),d*.82);}')};return m}

const tour=(pts,n=36)=>{const g=new THREE.LatheGeometry(pts.map(([r,x])=>new THREE.Vector2(r,x)),n);g.rotateZ(-Math.PI/2);return g}; /* l’axe de la roue est en x, le beau côté vers +x */
let pneu=null;const lePneu=()=>pneu||(pneu=tour([[.205,-.075],[.225,-.098],[.27,-.112],[.298,-.106],[RAY,-.088],[RAY,.088],[.298,.106],[.27,.112],[.225,.098],[.205,.075]],40));
/* les mags maison : une cuve, des branches, un moyeu */
function mag(sorte){const g=new THREE.Group(),[col,met,rug,n,larg,creux]=[null,['#e8ebef',.95,.12,5,.05,.055],['#f4f5f6',.15,.35,6,.036,.012],['#d9a53a',.8,.24,10,.018,.03],['#1b1c20',.6,.35,5,.042,.02],['#8a5a34',.75,.32,6,.034,.03],['#dfe3e7',.95,.14,0,0,.01],['#1b1c20',.5,.35,8,.026,.045],['#b3141c',.35,.3,8,.028,.02]][sorte];
 const m=M(col,{metalness:met,roughness:rug,side:THREE.DoubleSide}),levre=sorte===1||sorte===6?m:sorte===7?M('#e6eaee',{metalness:.95,roughness:.12,side:THREE.DoubleSide}):M(sorte===3?'#e9edf0':col,{metalness:sorte===3?.95:met,roughness:sorte===3?.12:rug,side:THREE.DoubleSide}),a=(ge,ma,x=0)=>{const o=new THREE.Mesh(ge,ma);o.position.x=x;g.add(o);return o};
 a(tour([[.205,-.075],[.19,-.06],[.186,.02],[.192,.078],[.206,.096],[.216,.094],[.208,.075]],40),levre);
 const x0=.085-creux;if(!n){a(tour([[0,.02],[.06,.02],[.09,.004],[.17,-.004],[.19,.0]],40),m,x0);for(let i=0;i<10;i++){const t=i/10*Math.PI*2,c=new THREE.CircleGeometry(.016,14);c.rotateY(Math.PI/2);c.translate(.003,Math.cos(t)*.13,Math.sin(t)*.13);a(c,M('#0c0d0f',{side:THREE.DoubleSide}),x0)}}for(let i=0;i<n;i++){const t=i/n*Math.PI*2,b=new THREE.BoxGeometry(.022,.158,larg);b.translate(0,.112,0);const p=b.attributes.position;for(let q=0;q<p.count;q++){const y=p.getY(q);p.setX(q,p.getX(q)-(1-(y-.03)/.17)*(-.012));p.setZ(q,p.getZ(q)*(1.35-y*2.2))}b.rotateX(t);b.computeVertexNormals();a(b,m,x0)}
 a(tour([[0,.014],[.03,.012],[.046,0],[.05,-.03],[0,-.03]],20),m,x0);return g}

/* les vraies jantes : « Realistic JDM Rim Pack » de Visthétique (CC BY 4.0), allégées, sans les pneus */
const VRAIES={9:[['j2','#8a5c36',.8,.3],['b2','#2a2b2e',.8,.35]],10:[['j4','#6c6c7a',.95,.16],['b4','#c9ccd0',.9,.25]],11:[['j3','#d5d9dd',.95,.15],['j3o','#d2a03a',.85,.24],['b3','#c9ccd0',.9,.25]],12:[['j1','#1d1f24',.5,.14],['b1','#a31a1c',.7,.3]]};
function vraie(n,R){const g=new THREE.Group();for(const [k,c,m,r] of VRAIES[n]){const o=new THREE.Mesh(R[k],M(c,{metalness:m,roughness:r,side:THREE.DoubleSide}));o.castShadow=k[0]==='j';g.add(o)}return g}

const extr=(pts,l)=>{const s=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y))),g=new THREE.ExtrudeGeometry(s,{depth:l,bevelEnabled:false,curveSegments:6});g.translate(0,0,-l/2);return g};
/* un profil promené le long d’une courbe : ailes, lame, queue de canard */
function balayer(n,f){const P=[],I=[];let k=0;for(let i=0;i<=n;i++){const r=f(i/n);k=r.length;for(const q of r)P.push(...q)}for(let i=0;i<n;i++)for(let j=0;j<k-1;j++){const a=i*k+j;I.push(a,a+k,a+1,a+1,a+k,a+k+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}

const deg=[];function degrade(rond){if(deg[rond])return deg[rond];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),im=x.createImageData(128,128);for(let j=0;j<128;j++)for(let i=0;i<128;i++){const u=(i-63.5)/64,v=(j-63.5)/64;let a;if(rond)a=Math.max(0,1-Math.hypot(u,v))**2.4;else{const d=(v+1)/2,l=.16+.84*d;a=Math.max(0,1-(u/l)**2)**1.6*Math.min(1,d*9)*(1-d)**1.3}const k=(j*128+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=a*255}x.putImageData(im,0,0);return deg[rond]=new THREE.CanvasTexture(c)}
export function fabriquer(p,char,reglage,{COULEURS,VITRES,neon}){const [cle,,,fichier,longueur,col1,col2]=char;
 const reserve=new THREE.Mesh(new THREE.BoxGeometry(1.7,1.1,4),new THREE.MeshBasicMaterial({visible:false}));reserve.position.y=.55;reserve.name='reserve';p.add(reserve);let pret=null;
 const habiller=()=>{if(!pret)return;const c=reglage()||{},{u,paint,capotM,verre,caisse,pieces,roues,tuyau}=pret;
  const hexa=COULEURS[c.c||0]||col1;paint.color.set(hexa);u.col2.value.set(COULEURS[c.c2||0]||col2);u.liv.value=c.li||0;if(pret.bas2)pret.bas2.color.set(COULEURS[c.c2||0]||col2);
  pret.capot.material=c.ca?capotM:paint;verre.color.set(VITRES[c.v||0]||'#28323d');
  const bas=[0,.09,-.055][c.h||0];caisse.position.y=bas;tuyau.visible=!c.ec;
  for(const o of[...pieces.children]){pieces.remove(o);o.traverse(q=>q.geometry?.dispose())}
  const noir=pret.noirM,a=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;pieces.add(o);return o};
  const Me=pret.Me,Y=pret.coffre,ZA=pret.finCoffre,[SX,SY]=Me.seuil;
  if(c.ai===1)a(balayer(24,t=>{const x=(t*2-1)*.74,e=1-Math.pow(Math.abs(t*2-1),6)*.5,z=ZA+.14+.10*Math.pow(Math.abs(t*2-1),2.5);return[[x,pret.hc(z+.16)-.012,z+.16],[x,Y+.035*e,z+.04],[x,Y+.10*e,z-.055],[x,Y+.092*e,z-.07],[x,Y-.03,z-.05]]}),paint);
  if(c.ai>=2){const g=c.ai===3,h=g?.44:.29,l=g?1.62:1.46,co=g?.34:.25,z=ZA+(g?.13:.18),f=[[co*.5,0],[co*.36,.022],[0,.03],[-co*.5,.045],[-co*.5,.036],[0,.006],[co*.36,-.014]],w=extr(f,l);w.rotateY(-Math.PI/2);const o=a(w,g?noir:paint,0,Y+h,z);o.rotation.x=-.12;
   if(g){const o2=a(extr(f.map(([x,y])=>[x*.5,y*.7]),l).rotateY(-Math.PI/2),noir,0,Y+h+.075,z-.16);o2.rotation.x=-.5}
   for(const s of[1,-1]){const m=a(extr([[-.06,0],[.10,0],[.035,h+.01],[-.05,h+.01]],.018).rotateY(-Math.PI/2),noir,s*.43,Y-.01,z+.02);m.name='mat';a(new THREE.BoxGeometry(.014,g?.22:.13,co+.08),noir,s*l/2,Y+h+.02,z-.01)}}
  if(c.la)for(const sx of[1,-1])for(const sz of[1,-1]){const g=balayer(26,t=>{const zr=sz>0?Me.roue[2]:Me.roue[3],fl=Me.flanc[sz>0?0:1],Q=Me.rayon/.31,q=(.03+.94*t)*Math.PI,e=Math.sin(Math.PI*Math.min(1,Math.max(0,t)))**.35,C=Math.cos(q),S=Math.sin(q),pt=(r,x)=>[sx*x,Me.roue[1]+.035+r*Q*S,zr+r*Q*C];return[pt(.338,fl-.07),pt(.342,fl+.015+.075*e),pt(.362,fl+.022+.078*e),pt(.405,fl+.002+.052*e),pt(.455,fl-.012)]});a(g,paint);
    for(let i=1;i<7;i++){const q=i/7*Math.PI,b=new THREE.CylinderGeometry(.011,.011,.012,6);b.rotateZ(Math.PI/2);const Q=Me.rayon/.31,k=sz>0?0:1;a(b,noir,sx*(Me.flanc[k]+.042),Me.roue[1]+.035+.408*Q*Math.sin(q),Me.roue[2+k]+.408*Q*Math.cos(q))}}
  if(c.ca===2){const g=balayer(10,t=>{const x=(t*2-1)*.24,e=Math.pow(1-Math.pow(Math.abs(t*2-1),4),.5);const z=pret.zcap;return[[x,pret.hy(z-.15)-.01,z-.2],[x,pret.hy(z)+.055*e,z],[x,pret.hy(z+.22)+.075*e,z+.22]]});a(g,capotM);a(new THREE.PlaneGeometry(.44,.06),pret.trou,0,pret.hy(pret.zcap+.22)+.03,pret.zcap+.215)}
  if(c.ju){const zm=(Me.roue[2]+Me.roue[3])/2,lg=Me.roue[2]-Me.roue[3]-Me.rayon*2.4;for(const s of[1,-1]){const g=extr([[SX-.08,SY+.14],[SX-.005,SY+.15],[SX+.028,SY+.08],[SX+.035,SY-.015],[SX-.04,SY-.025]],lg);const o=a(g,noir,0,0,zm);o.scale.x=s;a(new THREE.BoxGeometry(.02,.10,.16),noir,s*(SX+.032),SY+.025,zm-lg/2+.06)}
   const N=Me.nez,XM=N[N.length-1][0],nez=x=>{const q=Math.min(.9999,Math.abs(x)/XM)*(N.length-1),k=Math.floor(q);let m=0,p_=0;for(let e=-1;e<=2;e++){const v=N[Math.max(0,Math.min(N.length-1,k+e))][1],w=1-Math.abs(q-k-e)/2.2;if(w>0){m+=v*w;p_+=w}}return m/p_},yl=Me.lame;
   a(balayer(30,t=>{const x=(t*2-1)*XM*.97,z=nez(x);return[[x,yl+.015,z-.14],[x,yl+.01,z+.045],[x,yl-.012,z+.05],[x,yl-.012,z-.14]]}),noir);
   for(const x of[-.36,-.12,.12,.36])a(new THREE.BoxGeometry(.012,.12,.30),noir,x,Me.tolebas-.055,Me.arriere+.19)}
  if(c.ec){for(const [x,s] of c.ec===2?[[.42,1],[.58,1]]:[[.50,1.35]]){const ye=Math.min(.29,Me.tolebas-.01),g=new THREE.CylinderGeometry(.05*s,.045*s,.36,20,1,true);g.rotateX(Math.PI/2-.14);a(g,pret.chromeM,x,ye-.025,Me.arriere+.12);const r=new THREE.TorusGeometry(.05*s,.007,8,22);a(r,pret.chromeM,x,ye,Me.arriere-.06);const t=new THREE.CircleGeometry(.044*s,18);t.rotateY(Math.PI);a(t,pret.trou,x,ye-.005,Me.arriere+.01)}}
  const pench=[0,.075,.16][c.cb||0],large=c.la?.065:0;
  for(const r of roues){r.pivot.position.x=r.s*((r.avant?Me.xavant:Me.roue[0])+large);r.pench.rotation.z=r.s*pench*(r.avant?1.15:.75);r.pench.position.y=0;
   if(r.mg!==(c.mg||0)){r.mg=c.mg||0;const v=r.tourne.getObjectByName('mag');if(v)r.tourne.remove(v);{const d=r.tourne.getObjectByName('disque');if(d)d.visible=!r.mg}
    const mettre=m=>{m.name='mag';if(r.mg)m.scale.set(1,Me.rayon/RAY,Me.rayon/RAY);r.tourne.add(m)},n=r.mg;if(VRAIES[n]){lire('mags').then(R=>{if(r.mg===n&&!r.tourne.getObjectByName('mag'))mettre(vraie(n,R))}).catch(e=>{console.warn('mags',e);if(r.mg===n)mettre(pret.jante.clone())})}else mettre(n?mag(n):pret.jante.clone())}}
  neon(p,1.6,4,c.n||0);pret.H?.teindre();verre.opacity=opa();user()};
 p.userData.habiller=habiller;
 /* la vitre : opaque de loin, claire quand on voit l’intérieur, presque invisible quand on est assis dedans */const opa=()=>{const H=pret?.H;return!H?.vu?1:H.dedans?((reglage()||{}).v===2?.22:.07):[.40,.58,.80][(reglage()||{}).v||0]};
 const vitres=()=>{const{verre,H,noirO,fond}=pret;verre.transparent=H.vu;verre.depthWrite=!H.vu;verre.opacity=opa();verre.needsUpdate=true;/* le noir qui bouchait la cabine s’enlève quand on voit en dedans */if(fond)noirO.geometry.index=H.vu?fond[1]:fond[0]};
 /* phares, éclat de politesse, lumières de frein */
 p.userData.lumieres=(on,eclat,frein)=>{if(!pret)return;const n=eclat?2:on,L=pret.L,c=n+'|'+frein;if(L.c===c)return;L.c=c;L.phare.emissive.set(n?'#fff3d6':'#8a8f94');L.phare.emissiveIntensity=[.35,2.2,5][n];L.rouge.emissive.set(frein?'#ff0600':n?'#c00a04':'#5a0000');L.rouge.emissiveIntensity=frein?1.5:n?1:.8;/* attaché seulement quand c’est allumé : le faisceau ne compte pas dans la grosseur du char */if(n)L.tout.add(L.g);else L.g.removeFromParent();L.sol.opacity=n===2?.75:.42;L.halo.opacity=n===2?1:.6;for(const h of L.halos)h.scale.setScalar(n===2?1.25:.7)};
 /* ---------- l’usure ---------- */
 let bosses=-1;
 function user(){if(!pret)return;const U=usureDe(cle);pret.u.sale.value=U.s;pret.u.graf.value=U.g;if(bosses===U.d.length)return;bosses=U.d.length;
  for(const [o,neuf] of pret.toles){if(!U.d.length){o.geometry=neuf;continue}const g=neuf.clone(),q=g.attributes.position,n0=neuf.attributes.normal,bouge=new Uint8Array(q.count);g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(q.count*3),3));
   for(let i=0;i<q.count;i++){let x=q.getX(i),y=q.getY(i),z=q.getZ(i);for(const [dx,dy,dz,f] of U.d){const e=Math.hypot(x-dx,(y-dy)*1.15,z-dz),r=.34+.22*f;if(e<r){bouge[i]=1;const k=(1-e/r)**1.6*(.05+.10*f)*(.75+.5*Math.sin(x*41+z*33+y*27)),L=Math.hypot(dx,dz*.45)||1;x-=dx/L*k;z-=dz*.45/L*k;y-=k*.12}}q.setXYZ(i,x,y,z)}g.computeVertexNormals();/* loin des bosses, on garde la lumière d’origine */const n1=g.attributes.normal;for(let i=0;i<q.count;i++)if(!bouge[i])n1.setXYZ(i,n0.getX(i),n0.getY(i),n0.getZ(i));o.geometry=g}}
 p.userData.usure={/* a, b : où ça cogne, de -1 à 1 sur la largeur pis la longueur ; f : force de 0 à 1 */
  cogner(a,b,f){if(!pret||f<.12)return;const Me=pret.Me,U=usureDe(cle),nz=b>0?Me.nez[0][1]:-Me.arriere;const x=a*Me.flanc[b>0?0:1],y=.42+Math.random()*.22,z=b*nz*(Math.abs(b)>.9?.97:1);const pres=U.d.find(q=>Math.hypot(q[0]-x,q[2]-z)<.3);if(pres)pres[3]=Math.min(1,pres[3]+f*.4);else{U.d.push([+x.toFixed(2),+y.toFixed(2),+z.toFixed(2),+f.toFixed(2)]);if(U.d.length>12)U.d.shift()}bosses=-1;U.g=Math.min(1,U.g+f*.12);user();garderU()},
  frotter(f){const U=usureDe(cle);U.g=Math.min(1,U.g+f*.03);U.s=Math.min(1,U.s+f*.02);if(pret){pret.u.graf.value=U.g;pret.u.sale.value=U.s}garderU()},
  salir(d){const U=usureDe(cle);if(U.s>=1)return;U.s=Math.min(1,U.s+d);if(pret)pret.u.sale.value=U.s;garderU()},
  laver(){USURE[cle]={s:0,g:0,d:[]};bosses=-1;user();garderU()},etat:()=>({...usureDe(cle)})};
 /* les roues tournent pour vrai : avance en mètres, volant de -1 à 1 */
 p.userData.rouler=(d,volant)=>{if(!pret)return;for(const r of pret.roues){r.angle=(r.angle+d/(pret.Me.rayon*longueur/pret.Me.long))%(Math.PI*2);r.tourne.rotation.x=r.s*r.angle;if(r.avant)r.pivot.rotation.y+=(volant*.52-r.pivot.rotation.y)*.3}};
 lire(fichier).then(R=>{const Me=R.mes,K=longueur/Me.long,tout=new THREE.Group(),caisse=new THREE.Group(),pieces=new THREE.Group();tout.scale.setScalar(K);tout.add(caisse);caisse.add(pieces);
  const u={col2:{value:new THREE.Color()},liv:{value:0},sale:{value:0},graf:{value:0}},paint=peinture(u),D={side:THREE.DoubleSide},chromeM=M('#d6dade',{metalness:.95,roughness:.16,...D}),bas2=fichier==='ae86'?M('#141518',{roughness:.3,metalness:.3,...D}):null,noirM=M('#17181b',{roughness:.55,metalness:.25,...D}),verre=M('#28323d',{roughness:.06,metalness:.75,...D}),trou=M('#050506',{roughness:1,metalness:0,...D}),capotM=M('#1c1d21',{roughness:.3,metalness:.5,...D});
  const m={paint,paint2:fichier==='ae86'?bas2:paint,capot:paint,noir:noirM,chrome:chromeM,verre,tuyau:M('#8d9196',{metalness:.85,roughness:.35,...D}),rouge:M('#a80f12',{roughness:.2,emissive:'#5a0000',emissiveIntensity:.8,...D}),orange:M('#d9731a',{roughness:.25,emissive:'#5a2600',emissiveIntensity:.5,...D}),phare:M('#e9f0f6',{roughness:.08,metalness:.3,emissive:'#8a8f94',emissiveIntensity:.35,...D})},o={};
  for(const k in m){if(!R[k]){o[k]=new THREE.Object3D();continue}o[k]=new THREE.Mesh(R[k],m[k]);o[k].castShadow=['paint','paint2','noir','verre'].includes(k);o[k].receiveShadow=true;caisse.add(o[k])}
  /* la hauteur du coffre pis du capot, lue sur la vraie tôle */
  const P=R.paint.attributes.position,H=R.capot.attributes.position;/* le bout du coffre : la dernière tôle haute avant que ça plonge */
  const hc=z=>{let y=0;for(let i=0;i<P.count;i++)if(Math.abs(P.getZ(i)-z)<.06&&Math.abs(P.getX(i))<.5)y=Math.max(y,P.getY(i));return y};let finCoffre=-1.6,coffre=0;for(let z=-1.55;z>-2.35;z-=.02){const y=hc(z);if(y>.72){finCoffre=z;coffre=y}}if(fichier==='glisse')finCoffre=-2.15;
  let z1=9,z2=-9;for(let i=0;i<H.count;i++){z1=Math.min(z1,H.getZ(i));z2=Math.max(z2,H.getZ(i))}const zcap=(z1+z2)/2-.05;
  const hy=z=>{let b=9,y=.8;for(let i=0;i<H.count;i++){if(Math.abs(H.getX(i))>.35)continue;const e=Math.abs(H.getZ(i)-z);if(e<b||e<b+.02&&H.getY(i)>y){b=Math.min(b,e);y=H.getY(i)}}return y};
  const jante=new THREE.Group();jante.add(new THREE.Mesh(R.jante,M('#c9cdd2',{metalness:.85,roughness:.22,...D})));
  const gomme=M('#101113',{roughness:.92,metalness:0}),disque=M('#5b5f64',{metalness:.7,roughness:.4,...D}),roues=[];
  for(const avant of[true,false])for(const s of[1,-1]){const pivot=new THREE.Group(),pench=new THREE.Group(),sens=new THREE.Group(),tourne=new THREE.Group();pivot.position.set(s*Me.roue[0],Me.roue[1],Me.roue[avant?2:3]);sens.rotation.y=s>0?0:Math.PI;pivot.add(pench);pench.add(sens);sens.add(tourne);
   const g=new THREE.Mesh(lePneu(),gomme);g.scale.set(1,Me.rayon/RAY,Me.rayon/RAY);g.castShadow=true;tourne.add(g);if(R.disque){const d=new THREE.Mesh(R.disque,disque);d.name='disque';tourne.add(d)}tout.add(pivot);roues.push({pivot,pench,tourne,s,avant,angle:0,mg:-1})}
  /* le faisceau : un dégradé posé au sol et deux halos, sans vraie lampe (léger pour les vieux ordis) */
  const Q=R.phare.attributes.position;let hx=0,hyy=0,hz=0,hn=0;for(let i=0;i<Q.count;i++)if(Q.getX(i)>.25&&Q.getY(i)>.5){hx+=Q.getX(i);hyy+=Q.getY(i);hz=Math.max(hz,Q.getZ(i));hn++}hx/=hn||1;hyy/=hn||1;
  const G=new THREE.Group();const solM=new THREE.MeshBasicMaterial({map:degrade(0),transparent:true,opacity:.42,depthWrite:false,blending:THREE.AdditiveBlending,color:'#ffe9bd',polygonOffset:true,polygonOffsetFactor:-4}),haloM=new THREE.SpriteMaterial({map:degrade(1),transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending,color:'#fff0cf'});
  const fa=new THREE.PlaneGeometry(6.4,11);fa.rotateX(-Math.PI/2);fa.translate(0,.05,hz+5.3);const fm=new THREE.Mesh(fa,solM);fm.renderOrder=2;G.add(fm);const halos=[1,-1].map(s=>{const h=new THREE.Sprite(haloM);h.position.set(s*hx,hyy,hz+.06);G.add(h);return h});
  fa.boundingBox=new THREE.Box3();const L={tout,phare:m.phare,rouge:m.rouge,g:G,sol:solM,halo:haloM,halos,c:''};
  p.add(tout);p.remove(reserve);pret={L,noirO:o.noir,fond:(()=>{const g=R.noir,i=g.index,q=g.attributes.position,L=[];R.verre.computeBoundingBox();const b=R.verre.boundingBox;for(let t=0;t<i.count;t+=3){const v=[i.getX(t),i.getX(t+1),i.getX(t+2)],m=f=>(q['get'+f](v[0])+q['get'+f](v[1])+q['get'+f](v[2]))/3,x=Math.abs(m('X')),y=m('Y'),z=m('Z');if(x<.60&&y>.24&&y<b.max.y-.03&&z>b.min.z+.12&&z<b.max.z-(y>.8?.16:-.05))continue;L.push(...v)}return[i,new THREE.BufferAttribute(new Uint16Array(L),1)]})(),toles:['paint','paint2','capot','noir'].filter(k=>R[k]).map(k=>[o[k],R[k]]),Me,bas2,hc,finCoffre,zcap,u,paint,capotM,verre,caisse,pieces,roues,tuyau:o.tuyau,capot:o.capot,noirM,chromeM,trou,jante,coffre,hy};o.verre.renderOrder=3;R.verre.computeBoundingBox();pret.H=p.userData.habitacle=monter(caisse,R.verre.boundingBox,fichier==='rx7'?'r':'a',{couleur:()=>(reglage()||{}).in??(fichier==='turbo'?5:0),montrer:vitres,cacher:vitres});p.userData.habitacle.vitres=vitres;habiller()}).catch(e=>console.warn('glisse',e))}

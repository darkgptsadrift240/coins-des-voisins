/* Se sortir du trouble : les ancres qu’on plante dans la terre (elles restent là, pour toi pis pour ta gang), pis les deux madriers qu’on glisse en dessous des roues.
   Un madrier, ça fait un p’tit pont : ses deux bouts s’accotent sur la terre, pis la roue roule sur du bois sec. Tout est bâti ici, aucun modèle téléchargé. */
import * as THREE from 'three';
import {hauteur,REL} from './relief.js?v=2612312248';
import {SAISON} from './terrain.js?v=2612312248';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const CLE='chezmoi_ancres',MIENNES=3,PI=Math.PI,bo=(v,a,b)=>v<a?a:v>b?b:v,H=Math.hypot;
export const DEMI=1.15,LARG=.27,EPAIS=.055;/* un madrier : 2,30 m de long, 54 cm de large, 5 cm et demi d’épais */
/* du bois de construction : le grain dans le long, deux ou trois nœuds, les bouts plus foncés. Dessiné ici */
function planche(){const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d'),r=n=>{const s=Math.sin(n*91.7+3.1)*43758.5;return s-Math.floor(s)};x.fillStyle='#b8925f';x.fillRect(0,0,128,512);for(let i=0;i<150;i++){const X=r(i)*128,w=.5+r(i+7)*2.2,a=.05+r(i+13)*.17;x.strokeStyle=(r(i+29)<.62?'rgba(92,60,30,':'rgba(236,205,150,')+a+')';x.lineWidth=w;x.beginPath();for(let y=0;y<=512;y+=32)x.lineTo(X+Math.sin(y*.011+i)*(2+4*r(i+3)),y);x.stroke()}for(let i=0;i<4;i++){const X=18+r(i+50)*92,Y=40+r(i+60)*430;for(let j=5;j>0;j--){x.fillStyle=j===1?'rgba(58,34,16,.75)':'rgba(104,66,32,.16)';x.beginPath();x.ellipse(X,Y,j*2.4,j*4.4,.1,0,7);x.fill()}}const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'rgba(40,26,14,.55)');g.addColorStop(.05,'rgba(40,26,14,0)');g.addColorStop(.95,'rgba(40,26,14,0)');g.addColorStop(1,'rgba(40,26,14,.55)');x.fillStyle=g;x.fillRect(0,0,128,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshStandardMaterial({map:t,roughness:.92})}
/* une planche dont le dessin suit le long */const boite=(w,h,l,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,l).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const c=Math.abs(n.getX(i))>.5?p.getY(i)/w+.5:p.getX(i)/w+.5;u.setXY(i,Math.abs(n.getZ(i))>.5?c*.2:c,Math.abs(n.getZ(i))>.5?.02:p.getZ(i)/l+.5)}return g.translate(x,y,z)};
export function depannage(k){/* k : scene, RX, dire, clac, bois(), gang() → {envoyer(o)}|null */
 const {scene,RX,dire}=k,A=[],M=[];let mats=null,gA=null,gM=null,T=0;
 const M_=()=>mats||(mats={fer:new THREE.MeshStandardMaterial({color:'#6d7276',roughness:.5,metalness:.75}),rouge:new THREE.MeshStandardMaterial({color:'#b5281e',roughness:.5,metalness:.35}),fanion:new THREE.MeshStandardMaterial({color:'#ff7a1a',roughness:.8,side:THREE.DoubleSide,emissive:'#5a2200'}),bois:planche()});
 /* ---------- les ancres ---------- */
 /* une plaque d’acier penchée, trois tiges plantées en biais, la manille rouge du bord qui tire, pis un p’tit fanion orange pour la voir de loin */
 function batirAncre(){const m=M_();if(!gA){const b=(w,h,d,x,y,z,rx=0)=>new THREE.BoxGeometry(w,h,d).rotateX(rx).translate(x,y,z).toNonIndexed(),c=(r,h,x,y,z,rx=0,n=8)=>new THREE.CylinderGeometry(r,r,h,n).rotateX(rx).translate(x,y,z).toNonIndexed();
   const f=[b(.62,.035,.22,0,.075,0,.12)];for(const x of[-.22,0,.22])f.push(c(.022,.62,x,-.02,-.10,-.62),c(.042,.03,x,.225,-.275,-.62));f.push(b(.09,.05,.20,0,.10,.16));
   const r=[new THREE.TorusGeometry(.075,.018,8,18,PI*1.25).rotateZ(-PI*.125-PI/2).rotateX(PI/2).translate(0,.115,.30).toNonIndexed(),c(.020,.17,0,.115,.255,0).rotateZ(0)];
   const t=c(.007,1.15,.34,.56,-.05);const v=new THREE.BufferGeometry();v.setAttribute('position',new THREE.Float32BufferAttribute([.34,1.12,-.05,.34,.90,-.05,.66,1.02,-.05],3));v.computeVertexNormals();
   gA=[mergeGeometries(f),mergeGeometries(r),t,v]}
  const g=new THREE.Group();g.name='ancre';[m.fer,m.rouge,m.fer,m.fanion].forEach((q,i)=>{const o=new THREE.Mesh(gA[i],q);o.castShadow=i<3;o.receiveShadow=true;g.add(o)});return g}
 function montrer(a){a.o=batirAncre();a.o.position.set(RX+a.x,0,a.z);a.o.rotation.y=a.c;scene.add(a.o)}
 const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(A.filter(a=>!a.de).map(a=>[+a.x.toFixed(2),+a.z.toFixed(2),+a.c.toFixed(2)])))}catch(e){}};
 try{const L=JSON.parse(localStorage.getItem(CLE)||'[]');if(Array.isArray(L))for(const q of L.slice(0,MIENNES))if(Array.isArray(q)&&q.every(Number.isFinite))A.push({x:q[0],z:q[1],c:q[2],de:'',o:null})}catch(e){}
 const oter=a=>{a.o?.removeFromParent();const i=A.indexOf(a);if(i>=0)A.splice(i,1)};
 /* c : de quel bord ça tire. Rend l’ancre, plantée pour de bon */
 function planter(x,z,c){const p=A.find(a=>H(a.x-x,a.z-z)<1.6);if(p)return p;const mi=A.filter(a=>!a.de);let vieille=null;if(mi.length>=MIENNES){vieille=mi[0];oter(vieille);k.gang?.()?.envoyer({t:'ancre',o:1,x:vieille.x,z:vieille.z})}const a={x,z,c,de:'',o:null,neuf:1};A.push(a);montrer(a);garder();k.gang?.()?.envoyer({t:'ancre',x:+x.toFixed(2),z:+z.toFixed(2),c:+c.toFixed(2)});if(vieille)dire('⚓ T’en as trois : la plus vieille est revenue dans ton coffre',2800);return a}
 /* ce qu’un autre de la gang a planté ou ramassé */function recu(id,o){if(!o||o.t!=='ancre'||!Number.isFinite(+o.x)||!Number.isFinite(+o.z))return;const x=+o.x,z=+o.z,p=A.find(a=>a.de&&H(a.x-x,a.z-z)<1);if(o.o){if(p)oter(p);return}if(p||A.length>24)return;const a={x,z,c:Number.isFinite(+o.c)?+o.c:0,de:String(id),o:null};A.push(a);montrer(a)}
 const proche=(x,z,r=5)=>{let m=null,d=r;for(const a of A){if(a.de)continue;const q=H(a.x-x,a.z-z);if(q<d){d=q;m=a}}return m};
 function ramasser(a){if(!a)return;oter(a);garder();k.gang?.()?.envoyer({t:'ancre',o:1,x:a.x,z:a.z});k.clac?.();dire('⚓ Ton ancre est revenue dans le coffre',1900)}
 /* ---------- les madriers ---------- */
 /* deux planches côte à côte, avec deux traverses clouées en dessous */
 function batirMadrier(){const m=M_();if(!gM){const L=[];for(const s of[-1,1])L.push(boite(LARG-.012,EPAIS,DEMI*2,s*LARG/2,0,0));for(const z of[-.72,0,.72])L.push(new THREE.BoxGeometry(LARG*2,.022,.075).translate(0,EPAIS/2+.011,z));/* des lattes pour que la roue morde */gM=mergeGeometries(L.map(g=>{const q=g.index?g.toNonIndexed():g;for(const n of Object.keys(q.attributes))if(!['position','normal','uv'].includes(n))q.deleteAttribute(n);return q}))}
  const o=new THREE.Mesh(gM,m.bois);o.castShadow=o.receiveShadow=true;o.name='madrier';const g=new THREE.Group();g.add(o);g.o=o;return g}
 /* R : les roues de l’essieu [{x, z, r}], c : le cap du truck, sens : +1 en avant des roues, −1 en arrière ; ht(x, z) : le sol */
 function poser(R,c,sens,ht){retirer(true);const s=Math.sin(c)*sens,q=Math.cos(c)*sens;for(const r of R){const d=DEMI+r.r*.42,x=r.x+s*d,z=r.z+q*d,m={x,z,s,q,y0:0,y1:0,o:batirMadrier(),n:0};
   /* les deux bouts sur la terre ; si une bosse dépasse au milieu, il s’accote dessus */const e=u=>ht(x+s*DEMI*u,z+q*DEMI*u);m.y0=Math.min(e(-1),e(-.8)+.02);m.y1=Math.max(e(1),e(.86)-.03);let sup=0;for(let i=-4;i<=4;i++){const u=i/5;sup=Math.max(sup,e(u)-(m.y0+(m.y1-m.y0)*(u+1)/2))}m.y0+=sup*.6;m.y1+=sup;/* le bout du bord de la roue rentre dans le trou qu’elle s’est creusé, juste en dessous d’elle */m.y0=Math.min(m.y0-.02,(r.bas??1e9)-EPAIS+.01);
   M.push(m);scene.add(m.o)}k.clac?.();return M.length}
 function placer(){for(const m of M){const y=hauteur(m.x,m.z),yc=(m.y0+m.y1)/2+EPAIS*.5;m.o.position.set(RX+m.x,yc-y,m.z);m.o.rotation.set(-Math.atan2(m.y1-m.y0,DEMI*2),Math.atan2(m.s,m.q),0,'YXZ')}}
 function retirer(muet){if(!M.length)return;for(const m of M)m.o.removeFromParent();M.length=0;if(!muet){k.clac?.();dire('🪵 Les madriers sont revenus sur le truck',1700)}}
 /* le dessus du madrier à (x, z), ou null. Un peu plus large que le bois : la roue écrase la bouette alentour */function dessus(x,z){for(const m of M){const dx=x-m.x,dz=z-m.z,u=(dx*m.s+dz*m.q)/DEMI;if(u<-1.36||u>1.02)continue;const v=dx*m.q-dz*m.s;if(v<-LARG-.24||v>LARG+.24)continue;return m.y0+(m.y1-m.y0)*(bo(u,-1,1)+1)/2+EPAIS}return null}
 return{get ancres(){return A},planter,recu,proche,ramasser,poser,retirer,dessus,get madriers(){return M},
  /* toutes les ancres d’alentour, pour le choix du winch */autour:(x,z,r)=>A.filter(a=>H(a.x-x,a.z-z)<r),
  /* x, z : où est le joueur, sans RX */maj(dt,x,z,la){T+=dt;for(const a of A){if(!a.o&&la&&H(a.x-x,a.z-z)<220)montrer(a);if(a.o){a.o.visible=la&&H(a.x-x,a.z-z)<160;if(a.neuf){/* trois coups de masse */a.neuf=Math.max(0,a.neuf-dt*1.5);a.o.position.y=.34*Math.ceil(a.neuf*3)/3}}}if(M.length){placer();const m=M[0];if(!la||H(m.x-x,m.z-z)>26)retirer(!la)}},
  /* l’hiver, le bois est enneigé, mais ça mord pareil */prise:()=>SAISON.value<.5?.66:.86}}

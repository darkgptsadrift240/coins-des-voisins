/* Le bord de l’eau : en bas de la rue, l’été. Un feu, du blé d’Inde, un DJ, du monde qui danse, les kayaks pis le quai pour pêcher. */
import * as THREE from 'three';
import {ecouter as entendre,graphe} from './basse.js?v=2612230204';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {personne} from './foule.js?v=2612230204';
import {fete} from './fete.js?v=2612230204';
import {vie,porter,epi,serrer} from './vie.js?v=2612230204';
import {tatou,LIEU} from './tatou.js?v=2612230204';
import {festival} from './festival.js?v=2612230204';
import {manon,QX,FIN,ILE} from './manon.js?v=2612230204';
import {pagayer} from './pagayer.js?v=2612230204';
import {tableEchecs} from './tableechecs.js?v=2612230204';
export const RX=2400;
export const surRive=x=>x>2000&&x<2900;
export const DEPART_V={x:RX+17.5,z:27,cap:Math.PI};
const EAU=-.42,D='m/rive/';
const borne=(x,a,b)=>Math.max(a,Math.min(b,x)),lisse=(a,b,x)=>{x=borne((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* le terrain, en mètres : clairière plate, plage de galets, rivière, montagne en face */
export const haut=(x,z)=>{const on=.09*Math.sin(x*.21+1)*Math.sin(z*.17)+.05*Math.sin(x*.5+z*.4),bord=lisse(24,34,Math.abs(x));
 let h=-lisse(-5,-12.5,z)*.62-lisse(-12,-17,z)*1.1-lisse(-20,-34,z)*.9+lisse(-70,-80,z)*3.8+lisse(-82,-104,z)*17*(1+.25*Math.sin(x*.05));
 /* la p’tite île */if(z<-34&&z>-60&&x<-14&&x>-40){const a=Math.atan2(z-ILE[1],x-ILE[0]),d=Math.hypot((x-ILE[0])*.82,z-ILE[1])/(6.6+.9*Math.sin(a*3+1)+.5*Math.sin(a*5));h+=(1-lisse(.35,1.25,d))*3.75+(1-lisse(0,.6,d))*.35}
 h+=lisse(24,46,z)*4.2;h+=bord*lisse(-14,2,z)*(1.6+on*8);return h+on*lisse(-6,2,z)*bord};

export function rive(k){
const {scene,dire,$}=k;
let G=null,pret=null,temps=0,moment='soir',lampes={},feu=null,gens=[],obst=[],eauN=null,dalle=null,boules=null,ciel=null,avantCiel=null,dedans=false,etincelles=null,barres=[],fumeeM=null;
const petit=matchMedia('(max-width:820px)').matches;
let g_=4242;const rnd=()=>(g_=(g_*16807)%2147483647)/2147483647,H=(a,b)=>a+rnd()*(b-a);
const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.85,...o}),V=(x,y,z)=>new THREE.Vector3(x,y,z);
const met=(g,m,x=0,y=0,z=0,p=G,ombre=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=ombre;o.receiveShadow=true;p.add(o);return o};
const toile=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};

/* ---------- le sol ---------- */
function sol(){const L=new THREE.TextureLoader(),rep=(t,s)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(s)t.colorSpace=THREE.SRGBColorSpace;return t};
 const herbe=toile(512,512,(x,w)=>{x.fillStyle='#4f6236';x.fillRect(0,0,w,w);for(let i=0;i<16000;i++){const a=H(0,w),b=H(0,w),l=H(3,11),t=rnd();x.strokeStyle=t<.4?'rgba(40,62,24,.5)':t<.8?'rgba(112,128,70,.42)':'rgba(158,148,92,.36)';x.lineWidth=H(.6,1.5);for(const u of[-w,0,w])for(const v of[-w,0,w]){if(a+u<-12||a+u>w+12||b+v<-12||b+v>w+12)continue;x.beginPath();x.moveTo(a+u,b+v);x.lineTo(a+u+H(-3,3),b+v-l);x.stroke()}}});rep(herbe);
 const grave=rep(L.load(D+'grave.jpg'),true),graveN=rep(L.load(D+'grave_n.jpg'));
 const nx=petit?90:130,nz=petit?80:120,g=new THREE.PlaneGeometry(190,170,nx,nz);g.rotateX(-Math.PI/2);g.translate(0,0,-35);const p=g.attributes.position,mel=new Float32Array(p.count),uv=g.attributes.uv;
 /* resserre la grille près de la clairière */
 for(let i=0;i<p.count;i++){let x=p.getX(i)/95,z=(p.getZ(i)+35)/85;x=(x*.45+x*x*x*.55)*95;z=(z*.6+z*z*z*.4)*85-15;p.setXYZ(i,x,haut(x,z)-.02,z);uv.setXY(i,x/1.9,z/1.9);
  const chemin=Math.max(1-lisse(1.6,3.2,Math.abs(x-17.5+(z<20?0:Math.sin((z-20)*.12)*2)))*1,0)*lisse(8,11,z),parc=lisse(12.2,13.6,x)*(1-lisse(25.5,27,x))*lisse(9,10.6,z)*(1-lisse(23,25,z)),feu_=1-lisse(2.2,3.6,Math.hypot(x-6.8,z+5.9)+Math.sin(Math.atan2(z+5.9,x-6.8)*5)*.35);
  mel[i]=Math.min(1,Math.max(1-lisse(-5.6,-3.2,z+Math.sin(x*.6)*.7+Math.sin(x*1.7)*.35),chemin*.95,parc,feu_*.9)*(z<-38?0:1));if(z<-34&&z>-60&&x<-14&&x>-40)mel[i]=1-lisse(-.05,.35,haut(x,z)+.12*Math.sin(x*2.1)*Math.sin(z*1.7));else if(z<-34)mel[i]=Math.max(mel[i],1-lisse(.0,.7,haut(x,z)))}
 g.setAttribute('mel',new THREE.BufferAttribute(mel,1));g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({map:herbe,normalMap:graveN,roughness:.95});m.normalScale.set(.9,.9);
 m.onBeforeCompile=s=>{s.uniforms.gr={value:grave};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float mel;varying float vMel;varying vec3 vMonde;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMel=mel;vMonde=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D gr;varying float vMel;varying vec3 vMonde;float hz(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float bz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}float vG;')
   .replace('#include <map_fragment>',`vec3 he=texture2D(map,vMapUv*.8).rgb*mix(vec3(.66,.7,.55),vec3(1.22,1.08,.9),bz(vMonde.xz*.35)*.55+bz(vMonde.xz*1.7)*.45);
    vec3 g1=texture2D(gr,vMapUv).rgb,g2=texture2D(gr,vMapUv.yx*.37+.31).rgb;vec3 gg=mix(g1,g2,smoothstep(.42,.58,bz(vMonde.xz*.45)))*mix(.82,1.12,bz(vMonde.xz*.22));
    vG=smoothstep(.36,.64,vMel+(bz(vMonde.xz*3.1)-.5)*.5);float mouille=smoothstep(${(EAU+.2).toFixed(2)},${(EAU+.03).toFixed(2)},vMonde.y);gg*=mix(1.,.5,mouille);gg=mix(gg,gg*vec3(.42,.62,.6),smoothstep(${(EAU).toFixed(2)},${(EAU-.7).toFixed(2)},vMonde.y));
    diffuseColor.rgb*=mix(he,gg,vG);`).replace('#include <normal_fragment_maps>','vec3 nAv=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(nAv,normal,vG));')};
 const o=new THREE.Mesh(g,m);o.receiveShadow=true;G.add(o)}

/* ---------- l’eau ---------- */
function eau(){const S=128,h=new Float32Array(S*S);for(let i=0;i<34;i++){const kx=Math.round(H(-7,7)),kz=Math.round(H(-9,9)),ph=H(0,6.28),a=1/(1+Math.hypot(kx,kz)*.5);for(let z=0;z<S;z++)for(let x=0;x<S;x++)h[z*S+x]+=a*Math.sin((kx*x+kz*z)/S*6.2832+ph)}
 const d=new Uint8Array(S*S*4);for(let z=0;z<S;z++)for(let x=0;x<S;x++){const dx=h[z*S+(x+1)%S]-h[z*S+(x+S-1)%S],dz=h[((z+1)%S)*S+x]-h[((z+S-1)%S)*S+x],n=V(-dx*1.2,-dz*1.2,1).normalize(),i=(z*S+x)*4;d[i]=n.x*127+128;d[i+1]=n.y*127+128;d[i+2]=n.z*127+128;d[i+3]=255}
 eauN=new THREE.DataTexture(d,S,S);eauN.wrapS=eauN.wrapT=THREE.RepeatWrapping;eauN.generateMipmaps=true;eauN.minFilter=THREE.LinearMipmapLinearFilter;eauN.magFilter=THREE.LinearFilter;eauN.anisotropy=4;eauN.needsUpdate=true;
 const m=new THREE.ShaderMaterial({transparent:true,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{n:{value:null},t:{value:0},bas:{value:new THREE.Color()},hautc:{value:new THREE.Color()},fond:{value:new THREE.Color()},feuP:{value:V(6.8,.8,-5.9)},feuC:{value:new THREE.Color()},luneD:{value:V(0,.5,-1)},luneC:{value:new THREE.Color()}}]),
  vertexShader:`varying vec3 w;varying float pr;attribute float prof;\n#include <fog_pars_vertex>\nvoid main(){vec4 p=modelMatrix*vec4(position,1.);w=position;pr=prof;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
  fragmentShader:`uniform sampler2D n;uniform float t;uniform vec3 bas,hautc,fond,feuP,feuC,luneD,luneC;varying vec3 w;varying float pr;\n#include <fog_pars_fragment>\n#include <common>
  uniform mat4 invG;void main(){vec2 u=w.xz*vec2(.16,.24);float v=.8;vec3 a=texture2D(n,u+vec2(-t*.10*v,t*.012)).xyz-.5,b=texture2D(n,u*2.3+vec2(-t*.19*v,-t*.02)).xyz-.5,c=texture2D(n,u*.31+vec2(-t*.03,0.)).xyz-.5;
  vec3 N=normalize(vec3((a.x+b.x*.7+c.x)*.55,1.,(a.y+b.y*.7+c.y)*.55));vec3 cam=(cameraPosition-vec3(${RX}.,0.,0.));vec3 vd=normalize(w-cam);float f=.03+.97*pow(1.-max(0.,-dot(vd,N)),5.);vec3 r=reflect(vd,N);r.y=abs(r.y);
  /* la montagne d’en face se reflète */float mont=smoothstep(.30,.20,r.y+.05*sin(w.x*.4+r.x*9.)*.6);vec3 refl=mix(mix(bas,hautc,pow(clamp(r.y,0.,1.),.6)),fond,mont*step(r.z,0.));
  vec3 prf=mix(vec3(.11,.12,.085),vec3(.016,.030,.026),smoothstep(.1,1.2,pr))*(hautc*.8+bas*.9+.03);vec3 col=mix(prf,refl,clamp(f+.06,0.,1.));
  float sp=pow(max(0.,dot(r,normalize(luneD))),220.)*3.+pow(max(0.,dot(r,normalize(luneD))),28.)*.12;col+=luneC*sp;vec3 df=normalize(feuP-w);col+=feuC*(pow(max(0.,dot(r,df)),60.)*1.3+pow(max(0.,dot(r,df)),9.)*.10)/(1.+.02*dot(feuP-w,feuP-w));
  float ec=smoothstep(.16,.0,pr+a.x*.22+b.x*.12);float rap=smoothstep(.40,.62,a.y+b.x+c.x*.6)*smoothstep(.2,.6,pr);col=mix(col,(bas*.55+hautc*.35+.08),max(ec*.45,rap*.2));
  gl_FragColor=vec4(col,clamp(smoothstep(-.02,.45,pr)*.6+.34+f*.5,0.,1.)*smoothstep(-.03,.03,pr));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}`.replace('uniform mat4 invG;','')});
 m.uniforms.n.value=eauN;const g=new THREE.PlaneGeometry(190,72,120,petit?64:100);g.rotateX(-Math.PI/2);g.translate(0,0,-45);const p=g.attributes.position,pr=new Float32Array(p.count);for(let i=0;i<p.count;i++)pr[i]=EAU-haut(p.getX(i),p.getZ(i));g.setAttribute('prof',new THREE.BufferAttribute(pr,1));
 const o=new THREE.Mesh(g,m);o.position.y=EAU;o.renderOrder=1;G.add(o);lampes.eau=m}

/* ---------- les arbres : des images détaillées qui font face à la caméra ---------- */
const uVert=[];
function affiches(tex,L,larg,cel,couleurs,ombrePied){const g=new THREE.PlaneGeometry(larg,1).translate(0,.5,0),q=new THREE.Object3D(),ce=new Float32Array(L.length*4),m=new THREE.MeshLambertMaterial({map:tex,alphaTest:.3,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 cel;varying float vH;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=cel.xy+uv*cel.zw;vH=uv.y;')
   .replace('#include <beginnormal_vertex>','vec3 ip=(modelMatrix*instanceMatrix[3]).xyz;vec2 vd=normalize(cameraPosition.xz-ip.xz);vec3 vr=vec3(vd.y,0.,-vd.x);vec3 objectNormal=normalize(vr*(uv.x-.5)*1.6+vec3(0.,.7,0.)+vec3(vd.x,0.,vd.y)*.5);').replace('#include <begin_vertex>','vec3 transformed=vr*position.x+vec3(0.,position.y,0.);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*='+(ombrePied?'mix(.35,1.2,smoothstep(0.,.8,vH))':'mix(.55,1.15,smoothstep(0.,.7,vH))')+';')};
 const o=new THREE.InstancedMesh(g,m,L.length),c=new THREE.Color();L.forEach((a,i)=>{q.position.set(a[0],a[1],a[2]);q.scale.setScalar(a[3]);q.updateMatrix();o.setMatrixAt(i,q.matrix);const u=cel(i);ce.set([u[0]+.002,u[1]+.002,u[2]-.004,u[3]-.004],i*4);c.set(couleurs[i%couleurs.length]).multiplyScalar(H(.8,1.15));o.setColorAt(i,c)});
 g.setAttribute('cel',new THREE.InstancedBufferAttribute(ce,4));o.frustumCulled=false;G.add(o);return o}
function foret(){const tex=new THREE.TextureLoader().load(D+'arbres.webp');tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;const con=[],feu_=[],her=[],n=petit?.6:1;
 const libre=(x,z)=>!(Math.abs(x)<25.5&&z>-14&&z<25)&&!(Math.abs(x-17.5)<5&&z>15);
 for(const[a,b,h]of[[-1.5,-1,8.5],[1.8,.8,7],[-3.6,1.2,6.2],[.6,-2.9,7.6],[3.6,-1.2,5.4],[-1.0,2.7,5.2]])(h>6?con:feu_).push([ILE[0]+a,haut(ILE[0]+a,ILE[1]+b)-.12,ILE[1]+b,h]);for(let i=0;i<14*n;i++){const a=H(0,6.28),d=H(2.5,5.4);her.push([ILE[0]+Math.cos(a)*d*1.15,haut(ILE[0]+Math.cos(a)*d*1.15,ILE[1]+Math.sin(a)*d)-.05,ILE[1]+Math.sin(a)*d,H(.4,.9)])}
 for(let i=0;i<260*n;i++){const x=H(-80,80),z=-79-rnd()**1.4*24;(rnd()<.62?con:feu_).push([x,haut(x,z)-.3,z,H(8,14)])}
 for(let i=0,t=0;i<150*n&&t<3000;t++){const x=H(-62,62),z=H(-7,46);if(!libre(x,z))continue;i++;(rnd()<.6?con:feu_).push([x,haut(x,z)-.2,z,H(7,12.5)])}
 for(const[x,z,h]of[[-24.4,8,10],[-23.5,-1,9],[-23.8,22.5,11],[-9,21,9.5],[1,23,10.5],[8.5,22,9],[27,-3,10],[27.5,9,11],[24.5,-6.2,8]])(rnd()<.5?con:feu_).push([x,haut(x,z)-.15,z,h]);
 for(let i=0,t=0;i<620*n&&t<9000;t++){const x=H(-34,34),z=H(-6,30),b=lisse(17,25,Math.abs(x+1))+lisse(14,20,z)+(z<-3.4?.5:0);if(rnd()>b||x<-7&&x>-23&&z<-3.6||Math.hypot(x-6.8,z+5.9)<3.6||x>-25&&x<-17&&z>7&&z<13.6||Math.abs(x+1.7)<3.9&&Math.abs(z-15)<2.4||Math.abs(x-17.5)<3.5&&z>8||Math.abs(x-LIEU[0])<3.7&&Math.abs(z-LIEU[1]+.3)<3.6||Math.hypot(x+19.4,z-3.2)<1.9||x>12&&x<27&&z>8&&z<25)continue;i++;her.push([x,haut(x,z)-.05,z,H(.45,1.05)])}
 /* on voit les maisons : pas d’arbre devant */const cache=q=>q[2]>-12&&(q[0]<-24&&q[0]>-47&&q[2]<9.5||Math.abs(q[0]+5+(43-q[2])*-.02)<9.5+(q[2]>37?6:0)&&q[2]>17&&q[2]<49);for(const L of[con,feu_])for(let i=L.length;i--;)if(cache(L[i]))L.splice(i,1);
 const tri=L=>L.sort((a,b)=>b[2]-a[2]);affiches(tex,tri(con),.5,i=>[i*7%4*.125,.5,.125,.5],['#ffffff','#e4f0dc','#d2e2cc']);affiches(tex,tri(feu_),.8,i=>[i%4*.125,.1875,.125,.3125],['#8fae52','#7c9e46','#a2b45a','#6f9444','#b3b45c']);
 affiches(tex,her,1.333,i=>[i%8*.125,0,.125,.1875],['#8aa052','#76924a','#a8a865','#657f3e'],true);
 for(const[x,,z]of con.concat(feu_))if(Math.abs(x)<30&&z>-12&&z<34)obst.push([x,z,.55])}

/* ---------- le ciel ---------- */
const MOMENTS={jour:{nom:'☀️ Jour',h:'#4f8fd0',b:'#cfe3ef',m:'#5c7a58',brume:'#c3d6df',sol:['#fff0d2',2.5,[-14,20,10]],hemi:['#dfeaf6','#7c7a5c',1.15],et:0,expo:0,feu:.5,guir:0,lune:['#fff4d8',.7,[-.5,.62,-.6]]},
 soir:{nom:'🌇 Soir',h:'#23365e',b:'#f0905a',m:'#1b2430',brume:'#7a5f63',sol:['#ffa468',2.1,[-20,8,-9]],hemi:['#b3a9c4','#5a4c40',1.25],et:.35,feu:1,guir:1,lune:['#ffb070',.9,[-.75,.16,-.62]]},
 nuit:{nom:'🌙 Nuit',h:'#050a18',b:'#1a2a48',m:'#04070d',brume:'#0d1524',sol:['#a9c0ff',.95,[10,16,-6]],hemi:['#7288bd','#2a2b33',.85],et:1,feu:1.25,guir:1.25,lune:['#dfe8ff',1,[.42,.48,-.77]]}};
function voute(){ciel=new THREE.Mesh(new THREE.SphereGeometry(150,40,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{h:{value:new THREE.Color()},b:{value:new THREE.Color()},et:{value:0},t:{value:0},ld:{value:V(0,1,0)},lc:{value:new THREE.Color()},nuit:{value:0}},
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 h,b,ld,lc;uniform float et,t,nuit;float hz(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float bz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(vec3(i,1.)),hz(vec3(i+vec2(1,0),1.)),f.x),mix(hz(vec3(i+vec2(0,1),1.)),hz(vec3(i+vec2(1,1),1.)),f.x),f.y);}
  void main(){vec3 n=normalize(d);float y=max(0.,n.y);vec3 c=mix(b,h,pow(y,.55));vec2 q=n.xz/(n.y+.12)*1.6+t*.004;float nu=bz(q)*.5+bz(q*2.1)*.3+bz(q*4.3)*.2;nu=smoothstep(.5,.78,nu)*smoothstep(.02,.2,y);c=mix(c,mix(c*1.15,lc*.5+b*.55,.5),nu*mix(.65,.2,nuit));
  vec3 g=floor(n*150.);float s=hz(g);vec3 f=fract(n*150.)-.5;c+=et*step(.9965,s)*smoothstep(.45,.0,length(f))*(.6+.4*sin(t*2.+s*900.))*smoothstep(.04,.3,y)*(1.-nu);
  float l=dot(n,normalize(ld));c+=lc*(smoothstep(.9988,.9992,l)*mix(1.6,1.1,nuit)+pow(max(0.,l),mix(60.,340.,nuit))*.45+pow(max(0.,l),6.)*mix(.22,.05,nuit));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));ciel.renderOrder=-10;ciel.frustumCulled=false;G.add(ciel)}
let soleil=null,hemi=null;
function choisirMoment(m){moment=m;try{localStorage.setItem('chezmoi_rive',JSON.stringify({m,p:musique.poste,v:musique.vol}))}catch(e){}if(dedans)eclairer()}
function eclairer(){const o=MOMENTS[moment];if(!avantCiel){soleil=scene.userData.soleil;scene.traverse(n=>{if(n.isHemisphereLight&&!hemi)hemi=n});avantCiel={bg:scene.background,env:scene.environment,fog:scene.fog.color.clone(),sc:soleil.color.clone(),si:soleil.intensity,hc:hemi.color.clone(),hg:hemi.groundColor.clone(),hi:hemi.intensity}}
 scene.background=null;scene.environment=null;scene.fog.color.set(o.brume);soleil.color.set(o.sol[0]);soleil.intensity=o.sol[1];hemi.color.set(o.hemi[0]);hemi.groundColor.set(o.hemi[1]);hemi.intensity=o.hemi[2]*1.5;
 const c=ciel.material.uniforms;c.h.value.set(o.h);c.b.value.set(o.b);c.et.value=o.et;c.ld.value.fromArray(o.lune[2]);c.lc.value.set(o.lune[0]).multiplyScalar(o.lune[1]);c.nuit.value=moment==='nuit'?1:0;
 const e=lampes.eau.uniforms;e.bas.value.set(o.b);e.hautc.value.set(o.h);e.fond.value.set(o.m);e.luneD.value.fromArray(o.lune[2]);e.luneC.value.set(o.lune[0]).multiplyScalar(o.lune[1]);
 for(const l of lampes.guir||[])l.intensity=l.userData.i*o.guir;if(lampes.ampoules)lampes.ampoules.color.setScalar(o.guir?1:.55)}
function quitter(){if(!avantCiel)return;const a=avantCiel;scene.background=a.bg;scene.environment=a.env;scene.fog.color.copy(a.fog);soleil.color.copy(a.sc);soleil.intensity=a.si;hemi.color.copy(a.hc);hemi.groundColor.copy(a.hg);hemi.intensity=a.hi;avantCiel=null}

/* ---------- le feu ---------- */
const FEU=[6.8,-5.9];/* sur le bord de l’eau, en face de la scène */
function foyer(){const grp=new THREE.Group();grp.position.set(FEU[0],haut(...FEU),FEU[1]);G.add(grp);const roche=new THREE.TextureLoader().load(D+'grave.jpg');roche.colorSpace=THREE.SRGBColorSpace;roche.repeat.set(.2,.2);
 for(let i=0;i<13;i++){const a=i/13*6.283,g=new THREE.IcosahedronGeometry(.2,2),p=g.attributes.position,s=H(0,9);for(let j=0;j<p.count;j++){const v=V(p.getX(j),p.getY(j),p.getZ(j)),b=1+.2*Math.sin(v.x*17+s)*Math.sin(v.y*14+s*2)+.13*Math.sin(v.z*23+s);p.setXYZ(j,v.x*b*H(.995,1.005),v.y*b*.72,v.z*b)}g.computeVertexNormals();const o=met(g,M(['#8d8a86','#77736f','#9a938a'][i%3],{roughness:.95}),Math.cos(a)*.86,.09,Math.sin(a)*.86,grp);o.rotation.y=H(0,6);o.scale.setScalar(H(.9,1.3))}
 const ecorce=M('#2a1c14',{roughness:1}),braise=M('#120a07',{emissive:'#ff4a10',emissiveIntensity:1.6});met(new THREE.CircleGeometry(.72,20).rotateX(-Math.PI/2),braise,0,.03,0,grp,false);lampes.braise=braise;
 for(let i=0;i<6;i++){const a=i/6*6.283+.3,o=met(new THREE.CylinderGeometry(.04,.06,.8,8),ecorce,Math.cos(a)*.22,.3,Math.sin(a)*.22,grp);o.rotation.set(Math.sin(a)*.75,0,-Math.cos(a)*.75)}
 /* les flammes : des voiles qui ondulent */
 const fm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{t:{value:0}},vertexShader:'attribute float s;varying vec2 u;varying float q;void main(){u=uv;q=s;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 u;varying float q;uniform float t;float hz(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float bz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=vec2(u.x-.5,u.y);float n=bz(vec2(p.x*5.+q*7.,p.y*3.4-t*2.7))*.62+bz(vec2(p.x*11.-q*3.,p.y*7.-t*4.6))*.38;p.x+=(n-.5)*.42*u.y;float l=.36*(1.-u.y)*smoothstep(0.,.14,u.y+.04);float f=smoothstep(l,l*.15,abs(p.x))*smoothstep(1.,.25,u.y+(1.-n)*.62);vec3 c=mix(vec3(1.,.18,.02),vec3(1.,.72,.22),smoothstep(.25,.95,f));c=mix(c,vec3(1.,.93,.62),smoothstep(.75,1.15,f*(1.2-u.y)));gl_FragColor=vec4(c*f*1.5,f);}`});
 for(let i=0;i<5;i++){const g=new THREE.PlaneGeometry(1.35,i?1.75:2.25);g.setAttribute('s',new THREE.BufferAttribute(new Float32Array(4).fill(i*1.7),1));const o=met(g,fm,(i-2)*.08,i?.9:1.15,((i*2)%5-2)*.07,grp,false);o.rotation.y=i*.628;o.receiveShadow=false;o.renderOrder=3}
 const n=46,p=new Float32Array(n*3),q=new Float32Array(n);for(let i=0;i<n;i++)q[i]=rnd();const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.BufferAttribute(p,3));etincelles=new THREE.Points(eg,new THREE.PointsMaterial({map:toile(32,32,x=>{const g=x.createRadialGradient(16,16,0,16,16,15);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32)}),color:'#ffb050',size:.05,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));etincelles.userData.q=q;etincelles.frustumCulled=false;grp.add(etincelles);
 const l=new THREE.PointLight('#ff9448',30,24,1.6);l.position.set(0,1.15,0);grp.add(l);feu={l,fm,v:grp.children.filter(o=>o.material===fm)};obst.push([...FEU,1.15]);
 /* les bûches pour s’asseoir */
 const bout=M('#b08a5c'),ec=M('#4a372a',{roughness:1});for(const[a,r]of SIEGES_B){const x=FEU[0]+Math.sin(a)*r,z=FEU[1]+Math.cos(a)*r,o=met(new THREE.CylinderGeometry(.2,.215,1.9,14),[ec,bout,bout],x,haut(x,z)+.2,z);o.rotation.set(0,a,Math.PI/2,'YXZ');for(const d of[-.6,0,.6])obst.push([x+Math.cos(a)*d,z-Math.sin(a)*d,.28])}}
const SIEGES_B=[[2.56,2.6],[1.42,2.7],[-2.56,2.6],[-1.42,2.7]];/* personne dos à la scène */
function guirlandes(){const P=[[2.2,-2.6],[11.4,-2.6],[11.4,7.6],[2.2,7.6]],bois=M('#6b4e35'),fil=[],amp=[];for(const[x,z]of P){met(new THREE.CylinderGeometry(.055,.07,3.7,8),bois,x,1.85,z);obst.push([x,z,.18])}
 const tend=(a,b,n)=>{for(let i=0;i<=n;i++){const u=i/n,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,y=3.6-Math.sin(u*Math.PI)*.62;fil.push(V(x,y,z));if(i)fil.push(V(x,y,z));if(i>0&&i<n)amp.push([x,y-.09,z])}fil.pop()};
 for(const[a,b]of[[0,1],[1,2],[2,3],[3,0],[0,2],[1,3]])tend(P[a],P[b],a+b===2||a+b===4?(petit?11:17):(petit?8:12));
 G.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(fil.length%2?fil.slice(0,-1):fil),new THREE.LineBasicMaterial({color:'#1a1a1c'})));
 lampes.ampoules=new THREE.MeshBasicMaterial({color:'#ffffff'});const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.042,8,6),lampes.ampoules,amp.length),m=new THREE.Matrix4(),c=new THREE.Color();amp.forEach((a,i)=>{im.setMatrixAt(i,m.makeTranslation(...a));im.setColorAt(i,c.set('#ffc061').multiplyScalar(1.7))});G.add(im);
 lampes.guir=[];const l=new THREE.PointLight('#ffd09a',16,20,1.45);l.position.set(6.8,3.1,2.4);l.userData.i=34;G.add(l);lampes.guir.push(l)}

/* ---------- la piste, le DJ ---------- */
const DJ=[6.8,6.1];
function piste(){/* des planches de bois, pis des carreaux de lumière au milieu */
 const plan=toile(512,512,(x)=>{for(let i=0;i<8;i++){x.fillStyle=`hsl(${28+rnd()*8},${30+rnd()*12}%,${33+rnd()*11}%)`;x.fillRect(0,i*64,512,64);for(let j=0;j<26;j++){x.strokeStyle='rgba(30,18,8,.16)';x.beginPath();const y=i*64+H(3,61);x.moveTo(0,y);x.bezierCurveTo(170,y+H(-4,4),340,y+H(-4,4),512,y);x.stroke()}x.fillStyle='rgba(12,7,3,.85)';x.fillRect(0,i*64,512,3)}});plan.wrapS=plan.wrapT=THREE.RepeatWrapping;plan.repeat.set(2,2);
 met(new THREE.BoxGeometry(7.2,.12,6.4),M('#ffffff',{map:plan,roughness:.7}),6.8,.03,1.4);
 dalle=new THREE.InstancedMesh(new THREE.BoxGeometry(.86,.03,.86),new THREE.MeshBasicMaterial({color:'#ffffff'}),20);const m=new THREE.Matrix4();for(let i=0;i<20;i++){dalle.setMatrixAt(i,m.makeTranslation(6.8+(i%5-2)*.92,.095,1.1+(Math.floor(i/5)-1.5)*.92));dalle.setColorAt(i,new THREE.Color('#222'))}G.add(dalle);
 const noir=M('#15161a',{roughness:.5}),gris=M('#2b2d33',{roughness:.4,metalness:.5}),[X,Z]=DJ;
 /* les spots de couleur sur un pied */
 lampes.disco=[];for(const[i,c]of[[-1,'#ff2f9a'],[1,'#2f7bff']]){const x=X+i*4.45,z=Z-1.0;met(new THREE.CylinderGeometry(.025,.03,2.7,8),gris,x,1.35,z);met(new THREE.BoxGeometry(.9,.05,.05),gris,x,2.7,z);obst.push([x,z,.25]);const tetes=[-.32,0,.32].map((d,n)=>{const o=met(new THREE.CylinderGeometry(.07,.09,.16,12),noir,x+d,2.6,z-.06);o.rotation.x=1.1;const v=met(new THREE.CircleGeometry(.075,16),new THREE.MeshBasicMaterial({color:c}),x+d,2.555,z-.155,G,false);v.rotation.set(Math.PI+.45,0,0);return v});
  const l=new THREE.PointLight(c,14,11,1.7);l.position.set(x-i*1.2,2.4,z-2.2);G.add(l);
  const f=new THREE.Mesh(new THREE.ConeGeometry(.75,4.4,20,1,true).translate(0,-2.2,0),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color(c)},f:{value:.2}},vertexShader:'varying float y;varying vec3 n,v;void main(){y=-position.y/4.4;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;uniform float f;varying float y;varying vec3 n,v;void main(){gl_FragColor=vec4(c,f*pow(1.-y,1.6)*pow(abs(dot(n,v)),1.4));}'}));f.position.set(x,2.55,z-.1);f.renderOrder=4;G.add(f);lampes.disco.push({l,f,tetes,i})}
 obst.push([X-.9,Z,.55],[X,Z,.55],[X+.9,Z,.55])}

/* ---------- la bouffe, la glacière, le stationnement, le quai ---------- */
function bouffe(){const plas=M('#e9e7e1',{roughness:.6}),met_=M('#6d7075',{roughness:.35,metalness:.7}),t=new THREE.Group();t.position.set(-13.4,0,7.2);t.rotation.y=1.15;G.add(t);met(new THREE.BoxGeometry(2.1,.05,.8),plas,0,.76,0,t);for(const i of[-1,1])for(const j of[-1,1])met(new THREE.CylinderGeometry(.018,.018,.76,8),met_,i*.95,.38,j*.32,t);obst.push([-13.4,7.2,.7],[-13.1,6.4,.55],[-13.7,8,.55]);
 const nappe=toile(256,128,(x)=>{x.fillStyle='#f6f2ea';x.fillRect(0,0,256,128);x.fillStyle='rgba(190,30,34,.55)';for(let i=0;i<16;i+=2)x.fillRect(i*16,0,16,128);for(let i=0;i<8;i+=2)x.fillRect(0,i*16,256,16)});met(new THREE.BoxGeometry(2.14,.012,.84),M('#fff',{map:nappe}),0,.79,0,t,false);
 const jaune=toile(128,128,(x)=>{x.fillStyle='#c98a12';x.fillRect(0,0,128,128);for(let i=0;i<16;i++)for(let j=0;j<16;j++){const g=x.createRadialGradient(i*8+4,j*8+4,.5,i*8+4,j*8+4,4.4);g.addColorStop(0,rnd()<.1?'#fff0a8':'#ffdb52');g.addColorStop(1,'#d79a17');x.fillStyle=g;x.fillRect(i*8,j*8,8,8)}}),mj=M('#fff',{map:jaune,roughness:.45}),mv=M('#8fae52',{side:THREE.DoubleSide});
 const epi=new THREE.LatheGeometry([[0,-.1],[.022,-.098],[.027,-.06],[.026,.03],[.018,.08],[0,.1]].map(a=>new THREE.Vector2(...a)),14);lampes.epi=[epi,mj];const plat=met(new THREE.CylinderGeometry(.26,.2,.05,24),met_,-.55,.82,0,t);for(let i=0;i<11;i++){const o=met(epi,mj,-.55+H(-.13,.13),.86+Math.floor(i/5)*.045,H(-.1,.1),t);o.rotation.set(Math.PI/2+H(-.1,.1),0,H(-.5,.5))}
 for(let i=0;i<7;i++){const f=met(new THREE.SphereGeometry(.05,8,6,0,2.4),mv,.95+H(-.1,.1),.81,H(-.25,.25),t);f.scale.set(.5,.2,2.4);f.rotation.y=H(0,6)}
 for(let i=0;i<3;i++)met(new THREE.CylinderGeometry(.032,.026,.11,14),M(['#d23','#e9e7e1','#27a'][i]),.15+i*.12,.85,.2-i*.09,t);met(new THREE.BoxGeometry(.13,.05,.08),M('#f7d774'),-.05,.82,-.2,t);
 /* le gros chaudron sur le feu de côté */
 const c=new THREE.Group();c.position.set(-11.2,haut(-11.2,9.4),9.4);G.add(c);const n=M('#1c1d20',{roughness:.55,metalness:.4});met(new THREE.CylinderGeometry(.36,.3,.46,26,1,true),n,0,.72,0,c).material.side=THREE.DoubleSide;met(new THREE.CircleGeometry(.345,26).rotateX(-Math.PI/2),M('#6f7d3c',{roughness:.15}),0,.88,0,c,false);met(new THREE.TorusGeometry(.36,.02,8,28).rotateX(Math.PI/2),n,0,.95,0,c);for(let i=0;i<6;i++){const o=met(epi,mj,H(-.2,.2),.88,H(-.2,.2),c);o.rotation.set(H(1.2,1.8),H(0,6),0)}for(let i=0;i<3;i++){const a=i*2.09,o=met(new THREE.CylinderGeometry(.02,.02,.62,6),n,Math.cos(a)*.34,.28,Math.sin(a)*.34,c);o.rotation.set(Math.sin(a)*.2,0,-Math.cos(a)*.2)}met(new THREE.CylinderGeometry(.22,.24,.08,16),M('#190a05',{emissive:'#ff5a14',emissiveIntensity:1.1}),0,.06,0,c,false);obst.push([-11.2,9.4,.5]);
 fumeeM=new THREE.SpriteMaterial({map:toile(64,64,(x)=>{const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}),color:'#c9ccd2',transparent:true,opacity:.16,depthWrite:false});lampes.fumee=[];for(let i=0;i<9;i++){const s=new THREE.Sprite(fumeeM);s.userData={u:i/9,s:rnd()*6};c.add(s);lampes.fumee.push(s)}
 /* la glacière */
 const gl=new THREE.Group();gl.position.set(-1.4,0,8.6);gl.rotation.y=.5;G.add(gl);const bl=M('#1f5fa8',{roughness:.5}),bc=M('#f1f3f5',{roughness:.5});met(new THREE.BoxGeometry(.78,.4,.44),bl,0,.2,0,gl);const cv=met(new THREE.BoxGeometry(.8,.06,.46),bc,0,.6,.24,gl);cv.rotation.x=1.25;met(new THREE.BoxGeometry(.72,.02,.38),M('#dff0fa',{roughness:.2}),0,.39,0,gl,false);lampes.biere=biere();for(let i=0;i<9;i++){const b=lampes.biere.clone();b.position.set(H(-.3,.3),.38,H(-.13,.13));b.rotation.set(H(-.3,.3),0,H(-.3,.3));gl.add(b)}obst.push([-1.4,8.6,.55])}
function biere(){const g=new THREE.Group(),v=M('#5a2f10',{roughness:.12,transparent:true,opacity:.93});met(new THREE.LatheGeometry([[0,0],[.03,0],[.031,.012],[.031,.115],[.025,.145],[.0125,.17],[.0125,.215],[.014,.217],[.014,.228],[0,.228]].map(a=>new THREE.Vector2(...a)),16),v,0,0,0,g);met(new THREE.CylinderGeometry(.0316,.0316,.06,16,1,true),M('#e8d9a8',{map:toile(128,48,(x)=>{x.fillStyle='#f2e6bf';x.fillRect(0,0,128,48);x.fillStyle='#8a1f1a';x.fillRect(0,4,128,4);x.fillRect(0,40,128,4);x.font='800 17px system-ui';x.textAlign='center';x.fillText('LA MONTMO',64,30)})}),0,.066,0,g);return g}
function stationnement(){const bois=M('#7a5a3c'),f=toile(512,256,(x)=>{x.fillStyle='#2f4a34';x.fillRect(0,0,512,256);x.strokeStyle='#e9dfc2';x.lineWidth=8;x.strokeRect(12,12,488,232);x.fillStyle='#f3ead0';x.textAlign='center';x.font='800 60px system-ui';x.fillText('Bord de l’eau',256,100);x.font='600 32px system-ui';x.fillText('stationnement · kayak · pêche',256,158);x.fillText('ramène tes canettes 🙂',256,206)});
 const p=new THREE.Group();p.position.set(13.1,0,25.4);p.rotation.y=Math.PI*.12;G.add(p);for(const i of[-1,1])met(new THREE.CylinderGeometry(.06,.07,1.9,8),bois,i*.75,.9,0,p);met(new THREE.BoxGeometry(1.8,.9,.06),[bois,bois,bois,bois,M('#fff',{map:f}),M('#fff',{map:f})],0,1.4,0,p);obst.push([13.1,25.4,.8]);
 for(let i=0;i<6;i++){if(i===4)continue;/* le passage vers les toilettes */const o=met(new THREE.CylinderGeometry(.13,.14,2.1,10),M('#5b4432',{roughness:1}),12.4,.12,11.2+i*2.3);o.rotation.x=Math.PI/2;obst.push([12.4,11.2+i*2.3-.5,.3],[12.4,11.2+i*2.3+.5,.3])}
 met(new THREE.CylinderGeometry(.07,.09,4.6,10),M('#5e6268',{roughness:.5,metalness:.5}),26.2,2.3,17);obst.push([26.2,17,.3])}
function quai(){const b=M('#8a6c4b',{roughness:.9}),b2=M('#765a3c',{roughness:.95});for(let i=0;i<17;i++){const o=met(new THREE.BoxGeometry(1.5,.05,.26),i%3?b:b2,QX,-.02,-8.2-i*.285);o.rotation.z=H(-.008,.008)}for(const x of[QX-.7,QX+.7])met(new THREE.BoxGeometry(.09,.16,4.8),b2,x,-.12,-10.5);for(const z of[-9.3,-12.6])for(const x of[QX-.8,QX+.8])met(new THREE.CylinderGeometry(.075,.085,2.3,10),b2,x,-.55,z)}
/* sur le quai, on peut avancer au-dessus de l’eau */
const surQuai=(x,z)=>x>QX-.6&&x<QX+.6&&z<-7&&z>FIN+.2;

let modeles=null;
async function objets(){const L=new GLTFLoader(),l=n=>L.loadAsync(D+n+'.glb').then(g=>g.scene);const[ka,pa,pe,ca]=await Promise.all(['kayak','pagaie','peche','camera'].map(l));for(const s of[ka,pa,pe,ca])s.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(!o.geometry.attributes.normal)o.material.flatShading=true;o.material.metalness=Math.min(.4,o.material.metalness)}});
 modeles={kayak:ka,pagaie:pa,peche:pe};
 /* les kayaks sur la grève */
 [['#c23a18',-16.2,-6.6,.3],['#1f8f6a',-18.1,-6.3,.15],['#e0b01c',-20.1,-6.8,.42]].forEach(([c,x,z,a])=>{const g=unKayak(c);g.position.set(x,haut(x,z)+.02,z);g.rotation.set(.04,a,.05);G.add(g);for(const d of[-1,0,1])obst.push([x-Math.sin(a)*d,z-Math.cos(a)*d,.45])});
 const p=pagaie();p.position.set(-17.1,.02,-4.4);p.rotation.set(0,1.2,0);G.add(p);
 /* la pêche au bout du quai */
 const o=n=>pe.getObjectByName(n),pose=(n,x,y,z,r=0,rx=0)=>{const s=o(n);if(!s)return;const g=new THREE.Group(),c=s.clone(),b=new THREE.Box3().setFromObject(s),ce=b.getCenter(V());c.position.sub(V(ce.x,b.min.y,ce.z));g.add(c);g.scale.setScalar(.01);g.position.set(x,y,z);g.rotation.set(rx,r,0,'YXZ');G.add(g);return g};
 pose('Object_1',QX+.42,.01,-11.6,1.4);pose('Object_3',QX-.56,.01,-11.2,.4);pose('Object_2',QX-.5,.01,-10.6,2);const ep=pose('Object_4',QX+.55,.02,-10.4,.4,0);if(ep){ep.rotation.set(-1.45,.3,0);ep.position.y=.1}
 const canne=pose('Object_0',QX,.55,-12.5,Math.PI/2,0);lampes.canne=canne;if(canne)canne.rotation.set(0,-Math.PI/2,-.35,'YXZ');
 const g=new THREE.Group(),b=new THREE.Box3().setFromObject(ca),s=b.getSize(V()),c=b.getCenter(V());ca.position.sub(c);g.add(ca);g.scale.setScalar(.42/Math.max(s.x,s.y,s.z));g.position.set(26.05,4.45,17);g.rotation.set(0,-Math.PI/2,0);G.add(g)}
/* le vrai kayak : assis dessus, de la couleur qu’on veut ; la proue vers +z */

function unKayak(couleur,long=3.4){const g=new THREE.Group(),c=modeles.kayak.clone(true);c.traverse(o=>{if(o.isMesh&&o.material.name==='RIDER_MATERIAL'){o.material=o.material.clone();o.material.color.set(couleur);o.material.roughness=.32}});const b=new THREE.Box3().setFromObject(c),s=b.getSize(V()),m=b.getCenter(V());c.position.sub(V(m.x,b.min.y,m.z));g.add(c);const e=long/Math.max(s.x,s.z);c.scale.multiplyScalar(1);const i=new THREE.Group();i.add(c);i.scale.setScalar(e);if(s.x>s.z)i.rotation.y=Math.PI/2;g.add(i);return g}
function pagaie(long=2.15){const g=new THREE.Group(),c=modeles.pagaie.clone(true),b=new THREE.Box3().setFromObject(c),s=b.getSize(V()),m=b.getCenter(V());c.position.sub(m);const i=new THREE.Group();i.add(c);i.scale.setScalar(long/Math.max(s.x,s.y,s.z));g.add(i);return g}

/* ---------- le monde ---------- */
const PLACES=()=>{const s=(i,d)=>{const[a,r]=SIEGES_B[i],x=FEU[0]+Math.sin(a)*r+Math.cos(a)*d,z=FEU[1]+Math.cos(a)*r-Math.sin(a)*d;return[x-Math.sin(a)*.02,z,a+Math.PI]};const L=[
 ['m16',DJ[0]-.05,DJ[1]+.72,Math.PI,['m_headphones_idle','m_dancing_neutral'],{y:.0}],
 ['f17',6.1,1.3,.3,['f_dancing_cool','f_dancing_silly']],['m8',7.7,1.9,-.5,['m_dancing_cool','m_dancing_silly']],['f8',8.1,.1,-.4,['f_dancing_neutral','f_dancing_cool']],
 ['m2',...s(0,-.35),['m_sit_chair_breathe_01'],{assis:1}],['f2',...s(0,.4),['f_sit_chair_breathe_01'],{assis:1}],
 ['m5',-1.9,6.9,-2.3,['m_drink_drinking','m_drink_idle'],{biere:1}],['f1',-2.9,6.1,1.0,['f_drink_idle','f_drink_drinking'],{biere:1}],
 ['m12',5.0,-.3,.9,['m_dancing_neutral','m_claphands_01']],['f12',9.4,2.4,-1.3,['f_dancing_silly','f_claphands_01']],
 ['jardin',-12.4,6.0,-1.6,['m_idle_neutral_01','m_idle_neutral_02']],['f5',...s(1,.1),['f_sit_chair_breathe_01'],{assis:1}],['m2',4.1,1.9,1.4,['m_claphands_01','m_dancing_cool']]];return L.slice(0,petit?8:L.length)};
async function peupler(){let place=-1;for(const[n,x,z,cap,gestes,o={}]of PLACES()){place++;let I;try{I=await personne(n)}catch(e){continue}
  const surPiste=x>3.3&&x<10.3&&z>-1.7&&z<4.5?.11:0;I.racine.position.set(x,haut(x,z)+(o.assis?-.05:surPiste),z);I.racine.rotation.y=cap;G.add(I.racine);I.gestes=gestes;I.prochain=8+rnd()*14;I.assis=!!o.assis;I.jouer(gestes[0],{depuis:rnd()*5,vitesse:H(.92,1.06)});I.maj(.001);
  if(o.biere){const b=lampes.biere.clone();b.scale.setScalar(100);b.position.set(9.5,3.4,1.2);b.rotation.set(Math.PI/2,0,0);I.os.R_Hand.add(b);I.biere=b}
  I.place=place;gens.push(I);if(!o.assis)obst.push([x,z,.36])}}
function salutations(p){/* quelqu’un te voit arriver : il te salue une fois */for(const I of gens){if(I.assis||I.salue)continue;const d=Math.hypot(p.x-RX-I.racine.position.x,p.z-I.racine.position.z);if(d<3.4&&rnd()<.02){I.salue=true;const f=I.nom[0]==='f';I.jouer((f?'f':'m')+'_wave_0'+(rnd()<.5?1:2),{unefois:I.gestes[0]})}}}

/* ---------- la musique : les vrais postes de radio ---------- */
const memo=(()=>{try{return JSON.parse(localStorage.getItem('chezmoi_rive'))||{}}catch(e){return{}}})();if(MOMENTS[memo.m])moment=memo.m;
const SERVEURS=['https://de1.api.radio-browser.info','https://at1.api.radio-browser.info'],STYLES=[['dance','💃 Dance'],['80s','🕺 Années 80'],['country','🤠 Country'],['hip hop','🎤 Hip-hop'],['rock','🎸 Rock'],['house','🎧 House'],['quebec','⚜️ Québec']];
const musique={poste:memo.p&&typeof memo.p.u==='string'&&/^https:/.test(memo.p.u)?memo.p:null,vol:typeof memo.v==='number'?borne(memo.v,0,1):.7,listes:{},son:null,actx:null,an:null,buf:null,veut:true,rate:0};
async function postes(style){if(musique.listes[style])return musique.listes[style];for(const s of SERVEURS)try{const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);const r=await fetch(`${s}/json/stations/search?tag=${encodeURIComponent(style)}&hidebroken=true&is_https=true&order=clickcount&reversed=true&limit=40${style==='quebec'?'&countrycode=CA':''}`,{signal:c.signal});clearTimeout(t);const j=await r.json(),vus=new Set(),l=[];for(const x of j){const u=x.url_resolved||x.url,n=String(x.name||'').trim().slice(0,46);if(!/^https:/.test(u)||x.hls||!/mp3|aac/i.test(x.codec)||vus.has(n))continue;vus.add(n);l.push({n,u,s:style})}if(l.length)return musique.listes[style]=l.slice(0,14)}catch(e){}return[]}
/* deux lecteurs : un qui passe par la table (basses, balance, battement pour vrai), pis un tout simple pour les postes qui refusent */
let oreille={v:1,pan:0,db:0,hz:18000,coeur:0};
function lecteur(riche){const q=riche?'riche':'simple';if(musique[q])return musique[q];const s=new Audio();s.preload='none';if(riche)s.crossOrigin='anonymous';s.addEventListener('error',()=>{if(!musique.veut||musique.son!==s||!s.getAttribute('src'))return;if(riche&&musique.sansAnalyse!==musique.poste?.u){/* ce poste refuse la table : on l’écoute quand même */musique.sansAnalyse=musique.poste.u;partir_();return}suivant()});if(riche){musique.table=graphe(musique.actx.createMediaElementSource(s),musique.actx)}return musique[q]=s}
function table_(){if(musique.sansTable)return false;try{const A=musique.actx||(musique.actx=new(window.AudioContext||window.webkitAudioContext)());if(A.state==='suspended')A.resume().catch(()=>{});return A.state==='running'}catch(e){musique.sansTable=true;return false}}
addEventListener('pointerdown',()=>{if(musique.actx?.state==='suspended')musique.actx.resume().catch(()=>{})});
function jouerPoste(p){musique.poste=p;musique.veut=true;musique.rate=0;choisirMoment(moment);partir_();peindre()}
function partir_(){if(!musique.poste)return;const riche=musique.sansAnalyse!==musique.poste.u&&table_();const s=lecteur(riche),v=musique.son;if(v&&v!==s){v.pause();v.removeAttribute('src');v.load()}musique.son=s;s.src=musique.poste.u;s.volume=riche?1:0;s.play().catch(()=>{});dernierVol=-1}
async function suivant(){if(!musique.veut)return;if(++musique.rate>4){dire('Aucun poste répond en ce moment. Essaie un autre style.');return}const l=await postes(musique.poste?.s||'dance');if(!l.length)return;const i=l.findIndex(x=>x.u===musique.poste?.u),r=musique.rate;jouerPoste(l[(i+1)%l.length]);musique.rate=r}
function couper(){musique.veut=false;if(musique.son){musique.son.pause();musique.son.removeAttribute('src');musique.son.load()}peindre()}
let dernierVol=-1,cadre=null;
/* la vraie radio du site, ouverte par-dessus : si elle joue, le poste du party se tait */
const radioSite=()=>{try{return cadre?.contentWindow?.rmParty||null}catch(e){return null}};
const siteJoue=()=>{try{return !!radioSite()?.joue()}catch(e){return false}};
/* plus on descend, plus c’est fort */
function volumeA(p){oreille={v:1,pan:0,db:0,hz:18000,coeur:0};if(k.surCircuit?.(p.x))return .55;if(k.enJeu&&k.enJeu())return .35;if(surRive(p.x)){const ex=p.x-(k.camX?.()??p.x),ez=p.z-(k.camZ?.()??p.z);oreille=entendre(p.x-RX,p.z,Math.hypot(ex,ez)>.6?Math.atan2(ex,ez):k.capMoi?.()||0,[-1,1].map(s=>[DJ[0]+s*3.35,DJ[1]-.35,s*.24]));return oreille.v}oreille={v:1,pan:0,db:0,hz:18000,coeur:0};if(k.surMaRue(p.x)&&p.z<2)return borne((2-p.z)/54,0,1)**1.5*.34;return 0}
function sonner(p){const v=volumeA(p),site=siteJoue();musique.vol=k.volMusique?.()??musique.vol;const bas=F?.scene?.ecoute?.05:1,vise=site||k.radioJoue?.()?0:v*musique.vol*bas;if(site)try{radioSite().espace?.(cadreOuvert()?0:oreille.pan,cadreOuvert()?0:oreille.db,cadreOuvert()?20000:oreille.hz);radioSite().volume(cadreOuvert()?Math.max(.05,musique.vol*1.3):v*musique.vol*1.3*bas)}catch(e){}
 if(musique.poste&&musique.veut&&v>0&&!musique.son&&dedansOuProche(p))jouerPoste(musique.poste);const s=musique.son;if(!s||!s.src)return;if(v<=0&&!s.paused){s.pause();return}if(v>0&&s.paused&&musique.veut&&!site&&musique.poste)s.play().catch(()=>{});if(s===musique.riche){dernierVol+=(vise-dernierVol)*.2;musique.table.poser(borne(dernierVol,0,1),oreille)}else if(Math.abs(vise-dernierVol)>.004){dernierVol+=(vise-dernierVol)*.2;s.volume=borne(dernierVol,0,1)}}
const dedansOuProche=p=>surRive(p.x)||!!k.surCircuit?.(p.x);
/* ce qui joue, pis si on connaît le titre */let titreEcran='';
const quoiJoue=()=>{if(siteJoue())try{const r=radioSite(),i=r.info?.();return i?{n:i.n,t:i.t||'',u:'site:'+i.n}:{n:'La radio du Coin',t:'',u:'site'}}catch(e){}const s=musique.son;if(musique.poste&&musique.veut&&s&&!s.paused&&!k.radioJoue?.()&&dernierVol>.004)return{n:musique.poste.n,u:musique.poste.u};return null};
/* le battement : une horloge à 118 coups par minute quand on peut pas écouter le poste */
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const joueQqch=()=>musique.essai||siteJoue()||!!(musique.son&&musique.veut&&!musique.son.paused&&musique.poste);
const coup=()=>{if(siteJoue())try{const n=radioSite().niveau?.();if(n>=0)return n}catch(e){}if(!joueQqch())return .12;if(musique.son&&musique.son===musique.riche&&!musique.son.paused){const n=musique.table.battement();if(n>=0)return n}const b=temps*118/60%1;return Math.pow(1-b,2.6)};

/* ---------- le panneau ---------- */
const css=document.createElement('style');css.textContent=`#rmus[hidden],#rmix[hidden],#rbar[hidden]{display:none!important}
#rbar{position:fixed;right:8px;top:calc(104px + env(safe-area-inset-top,0px));z-index:4;display:flex;flex-direction:column;gap:6px;align-items:flex-end}#rbar button{font-size:13px;padding:7px 10px}
#rmus{position:fixed;right:8px;top:104px;width:min(300px,calc(100vw - 16px));max-height:calc(100vh - 210px);overflow:auto;z-index:7;background:#0f1726f7;border:1px solid #ffffff30;border-radius:14px;padding:11px;color:#eef3ff;font-size:14px}
#rmus h3{margin:0 0 6px;font-size:15px}#rmus .st{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}#rmus button{font-size:12.5px;padding:6px 9px}#rmus .li button{display:block;width:100%;text-align:left;margin:3px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#rmus button.on{outline:2px solid #ffb43b}#rmus input{width:100%}
#ract{width:max-content;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:4;display:flex;gap:8px;flex-wrap:wrap;justify-content:center;max-width:94vw}#ract button{font-size:15px;padding:10px 14px;font-weight:700}@media(max-width:700px){#ract{gap:6px;left:auto;right:8px;transform:none;width:auto;max-width:calc(100vw - 168px);justify-content:flex-end;bottom:calc(172px + env(safe-area-inset-bottom,0px))}#ract button{font-size:13px;padding:9px 10px}}
#rmix{position:fixed;inset:0;z-index:40;background:#070b14}#rmix iframe{position:absolute;inset:44px 0 0;width:100%;height:calc(100% - 44px);border:0;background:#0b1220}#rmix header{height:44px;display:flex;gap:8px;align-items:center;padding:0 10px;color:#eef3ff;font-size:14px;box-sizing:border-box}#rmix header button{font-size:13px;padding:6px 9px}#rmix header #rmixf{margin-left:auto}#rmix.vue iframe{inset:calc(44px + min(30vh,230px)) 0 0;height:calc(100% - 44px - min(30vh,230px))}@media(max-width:760px){#rmix header b,#rmix header span{display:none}}
body.kayak #rbar,body.kayak #ract,body.peche #rbar,body.peche #ract,body.kayak #rmus{display:none!important}`;document.head.append(css);
const el=(t,p,o={})=>{const e=document.createElement(t);Object.assign(e,o);p.append(e);return e};
const barre=el('div',document.body,{id:'rbar',hidden:true}),bMus=el('button',barre,{id:'bmus',textContent:'🎵 Musique'}),bMom=el('button',barre,{id:'bmoment'}),act=el('div',document.body,{id:'ract'}),pan=el('div',document.body,{id:'rmus',hidden:true});
let style=memo.p?.s||'dance';
bMom.onclick=()=>{const l=Object.keys(MOMENTS);choisirMoment(l[(l.indexOf(moment)+1)%l.length]);bMom.textContent=MOMENTS[moment].nom};bMom.textContent=MOMENTS[moment].nom;
bMus.onclick=()=>{pan.hidden=!pan.hidden;if(!pan.hidden)peindre()};
async function peindre(){if(pan.hidden)return;pan.textContent='';el('h3',pan,{textContent:'🎵 La musique du party'});el('div',pan,{textContent:siteJoue()?'La radio du site joue sur la table de mixage':musique.poste&&musique.veut?'▶ '+musique.poste.n:'Choisis un poste',style:'opacity:.85'});
 const st=el('div',pan,{className:'st'});for(const[c,n]of STYLES)el('button',st,{textContent:n,className:c===style?'on':'',onclick:()=>{style=c;peindre()}});
 const li=el('div',pan,{className:'li',textContent:'Je cherche les postes…'}),s0=style,l=await postes(style);if(s0!==style||pan.hidden)return;li.textContent=l.length?'':'Aucun poste trouvé. Vérifie ta connexion.';for(const p of l)el('button',li,{textContent:p.n,className:musique.veut&&musique.poste?.u===p.u?'on':'',onclick:()=>jouerPoste(p)});
 el('div',pan,{textContent:'Volume',style:'margin-top:8px;font-size:12px;opacity:.8'});const v=el('input',pan,{type:'range',min:0,max:100,value:musique.vol*100});v.setAttribute('aria-label','Volume de la musique');v.oninput=()=>{musique.vol=v.value/100;k.poserVol?.(musique.vol);dernierVol=-1};v.onchange=()=>choisirMoment(moment);
 const b=el('div',pan,{className:'st'});el('button',b,{id:'rcoupe',textContent:musique.veut&&musique.poste?'⏹ Couper':'▶ Repartir',onclick:()=>musique.veut&&musique.poste?couper():musique.poste?jouerPoste(musique.poste):postes(style).then(l=>l[0]&&jouerPoste(l[0]))});el('button',b,{textContent:'Fermer',onclick:()=>pan.hidden=true})}

/* la table de mixage : c’est la vraie radio du site, avec les deux platines */
const mixeur=el('div',document.body,{id:'rmix',hidden:true}),mh=el('header',mixeur);el('b',mh,{textContent:'🎛️ La table de mixage'});el('span',mh,{textContent:'la vraie radio du site',style:'opacity:.7;font-size:12px'});for(const [id,t,f] of[['rmixv','📺',()=>voirParty(!mixeur.classList.contains('vue'))],['rmixc','🎥',()=>k.mini?.('cam')],['rmixd','💥 Drop',()=>F?.drop()],['rmixs','🎨',()=>F?.styleSuivant()]])el('button',mh,{id,textContent:t,onclick:f,title:{rmixv:'Montrer ou cacher le party',rmixc:'Changer de caméra',rmixd:'Drop',rmixs:'Changer les lumières'}[id]});
function voirParty(v){mixeur.classList.toggle('vue',v);k.mini?.(v);if(!v)k.pause(true);else{k.pause(false);for(const I of gens)if(!I.assis&&!I.biere&&I.place)I.jouer((I.nom[0]==='f'?'f':'m')+'_dancing_'+['cool','silly','neutral'][I.place%3])}}
el('button',mh,{id:'rmixf',textContent:'🕺 Retour au party',onclick:()=>{mixeur.hidden=true;k.mini?.(false);k.pause(false);dire(siteJoue()?'Ta musique joue au party':'Pèse sur 🎵 Musique pour mettre un poste')}});
const cadreOuvert=()=>!mixeur.hidden;
function mixer(){if(!cadre){cadre=el('iframe',mixeur,{src:'../index.html#table-de-mixage',title:'La radio du site'});cadre.allow='autoplay; microphone; camera'}pan.hidden=true;mixeur.hidden=false;voirParty(true)}

/* ---------- ce qu’on peut faire, selon où on est ---------- */
let F=null,W=null,T=null,K=null,E=null,N=null,B=null,souffle=0,pris=0,finGeste=0,enMain=null,finMain=0,assis=false,danse=null,derniereAct='';
const PTS=[{x:DJ[0]-.2,z:DJ[1]+1.1,r:2.3,b:[['🎛️ Mixer',mixer]]},{x:DJ[0],z:DJ[1]-1.4,r:1.5,b:[['🎛️ Mixer',mixer]]},
 {x:-13.4,z:7.2,r:2.2,b:[['🌽 Prendre un blé d’Inde',()=>prendre('epi')]]},{x:-1.4,z:8.6,r:1.9,b:[['🍺 Une p’tite bière',()=>prendre('biere')]]},
 {x:QX,z:-12.2,r:1.7,b:[['🎣 Pêcher la truite',()=>k.pecher()]],si:()=>k.peche()},{x:QX-.2,z:-11.4,r:1.9,b:[['🛶 Rembarquer',()=>K.partir()]],si:()=>!!K?.gare()}];
function prendre(q){const os=k.main();lacher();let o;if(q==='epi')o=epi(...lampes.epi);else if(q==='biere')o=lampes.biere.clone();else o=N.plat(q);os?.add(o);enMain={o,q};pris=temps;finMain=temps+(q==='epi'?37:62);if(q==='biere')k.bu?.();dire(q==='limonade'?'Citrons pressés à matin 🍋':q==='epi'?'Du beurre, du sel, pis tu manges ça à deux mains 🌽':'Santé ! 🍺 Ton char reste ici à soir : tu remontes à pied',4500)}
function lacher(){if(!enMain)return;enMain.o.removeFromParent();enMain=null;const I=k.corps?.();if(I?.rest)for(const n in I.rest)if(n.includes('_Finger')&&I.os[n])I.os[n].quaternion.copy(I.rest[n].q)}
/* après la pose du personnage : la bière monte à la bouche, le blé d’Inde se fait gruger */
function corps(I,dt){if(!I)return;if(T?.seance){T.corps(I);return}if(K?.actif()){K.corps(I);return}if(!enMain)return;const t=temps-pris,A=k.doigts?.();if(!A)return;const u=temps<finGeste&&enMain.q!=='epi'?1:W?W.cycle(enMain.q==='epi'?'epi':'biere',t):0;porter(I,enMain.o,enMain.q==='epi'?'epi':'biere',u,k.capMoi(),temps);serrer(I,A,enMain.q==='epi'?['R']:['R']);enMain.o.userData.reste?.(W.reste(t))}
function boutons(p){const x=p.x-RX,z=p.z,auto=k.enAuto(),l=[];if(!auto&&!K?.actif()){let m=null,dm=1e9;for(const q of PTS){if(q.si&&!q.si())continue;const d=Math.hypot(x-q.x,z-q.z);if(d<q.r&&d<dm){dm=d;m=q}}if(m)l.push(...m.b);if(F&&!T?.la)l.push(...F.actions(x,z));if(T)l.push(...T.actions(x,z));if(E)l.push(...E.actions(x,z));if(N&&!T?.la)l.push(...N.actions(x,z,enMain?.q));if(B)l.push(...B.actions(x,z));if(enMain&&!T?.la)l.push(N?.presBac(x,z)?['🗑️ Jeter à la bonne place',()=>{lacher();N.jeter()}]:[enMain.q==='biere'?'🗑️ Déposer ma bière':enMain.q==='epi'?'🗑️ Jeter le coton':'🗑️ Déposer',lacher]);if(N?.actif||B?.actif)l.length=0;
  if(x>3&&x<10.6&&z>-2&&z<4.8)l.push([danse?'🧍 Arrêter de danser':'🕺 Danser',()=>{danse=danse?null:['cool','silly','neutral'][Math.floor(Math.random()*3)];k.geste(danse?'dancing_'+danse:null)}]);
  if(Math.hypot(x-FEU[0],z-FEU[1])<3.7)l.push([assis?'🧍 Se lever':'🔥 S’asseoir au feu',()=>assis?debout():asseoir(x,z)])}
 if(z>30.5)l.push(['🏘️ Remonter sur la rue',()=>k.remonter()]);
 const cle=l.map(a=>a[0]).join('|');if(cle===derniereAct)return;derniereAct=cle;act.textContent='';l.forEach(([t,f],i)=>el('button',act,{id:'ract'+i,textContent:t,onclick:f}))}
function asseoir(x,z){let m=null,dm=1e9;for(const i of[2,3])for(const d of[-.45,.45]){const[a,r]=SIEGES_B[i],sx=FEU[0]+Math.sin(a)*r+Math.cos(a)*d,sz=FEU[1]+Math.cos(a)*r-Math.sin(a)*d,q=Math.hypot(x-sx,z-sz);if(q<dm){dm=q;m=[sx,sz,a+Math.PI]}}assis=true;k.asseoir(RX+m[0],m[1],m[2]);derniereAct='?'}
function debout(){assis=false;k.geste(null);const p=k.position(),a=Math.atan2(p.x-RX-FEU[0],p.z-FEU[1]);p.x=RX+FEU[0]+Math.sin(a)*1.75;p.z=FEU[1]+Math.cos(a)*1.75;derniereAct='?'}

/* ---------- bâtir ---------- */
async function batir_(){G=new THREE.Group();G.position.x=RX;G.visible=false;scene.add(G);sol();voute();eau();foret();foyer();guirlandes();piste();bouffe();stationnement();quai();await objets();
 F=fete({G,M,met,V,toile,haut,obst,petit,RX,DJ,el,barre,dire,gens:()=>gens,k:{...k,vehicule:k.vehicule,trinquer(){if(enMain?.q!=='biere')prendre('biere');k.geste('drink_drinking');finGeste=temps+7},danser(){danse=['cool','silly','neutral'][Math.floor(Math.random()*3)];k.geste('dancing_'+danse)}}});F.batir();
 N=festival({G,RX,EAU,haut,obst,petit,toile,dire,k:{...k,lacher,prendre}});N.batir();
 W=vie({G,toilette:N.etapesToilette,M,met,toile,haut,obst,petit,RX,FEU,k,flamber:f=>{souffle=Math.max(souffle,f)},biere:()=>lampes.biere.clone(),lampes,dire});K=pagayer({G,RX,dire,el,touches:k.touches,kayak:q=>unKayak(q),pagaie:()=>pagaie(),bravo:t=>{F.bravo();dire(t?.texte||'Belle descente !',7000)},k:{...k,lacher}});T=tatou({G,M,met,toile,haut,obst,petit,RX,dire,el,F,k:{...k,lacher,lever:()=>{k.geste(null);k.vueNormale?.()}}});
 E=tableEchecs({G,M,met,toile,haut,obst,petit,RX,dire,el,F,k:{...k,lacher,lever:()=>{k.geste(null);k.vueNormale?.()}}});E.batir();B=manon({G,RX,haut,obst,dire,el,K,F,k:{...k,lacher}});await peupler();{const j=gens.find(I=>I.nom==='jardin');if(j){W.donner(j,'epi');j.occupe=true}const a=gens.filter(I=>I.assis)[1];if(a)W.donner(a,'epi')}
 const[L,ruby,rita,mado,man]=await Promise.all([W.peupler().catch(e=>{console.warn('vie',e);return[]}),T.batir(),E.peupler(),N.peupler().catch(e=>{console.warn('mado',e)}),B.peupler().catch(e=>{console.warn('manon',e)})]);gens.push(...L);if(ruby)gens.push(ruby);if(rita)gens.push(rita);if(mado)gens.push(mado);if(man)gens.push(man);F.nommer(gens)}
const eclat=new THREE.Color();
return{
 charger(){return pret||(pret=batir_().catch(e=>{pret=null;console.warn('rive',e.stack||e);if(G){G.removeFromParent();G=null}gens=[];obst=[];dire('Le bord de l’eau n’a pas pu se charger. Vérifie ta connexion.');throw e}))},
 pret:()=>!!G,musiquePanneau(){pan.hidden=!pan.hidden;if(!pan.hidden)peindre()},get fete(){return F},get vie(){return W},get tatou(){return T},corps,get pagaye(){return K},get echecs(){return E},get festival(){return N},dansTatou:(x,z)=>Math.abs(x-RX-LIEU[0])<3.7&&Math.abs(z-LIEU[1]+.3)<3.3,lacher(){lacher();if(danse||assis){danse=null;assis=false;k.geste(null)}},get manon(){return B},/* un doigt sur l’écran géant */touche:ray=>!!F?.toucheEcran(ray),/* quelqu’un d’autre mène tes pas */get fige(){return !!(E?.actif||N?.actif||B?.actif)},scenario:dt=>B?.actif?B.scenario(dt):N?.actif?N.scenario(dt):false,quoiJoue,titre:t=>{if(t!==titreEcran){titreEcran=t;F?.titre?.(t)}},/* le feeling : proche des caisses, la basse fait trembler l’image un tout petit peu */secouer(c){const f=calme?0:oreille.coeur*(joueQqch()?1:0);if(f<.12||k.enAuto())return;const a=coup()*f*f*.011,t=temps*61;c.position.x+=Math.sin(t)*a;c.position.y+=Math.sin(t*1.31+1)*a*1.2;c.rotation.z+=Math.sin(t*.9)*a*.22},get oreille(){return oreille},camera:(c,dt)=>T?.seance?T.camera(c,dt):E?.actif?E.camera(c,dt):N?.actif&&N.camera(c,dt)?true:K?.actif()?K.camera(c,dt):false,la:()=>dedans,soleil:()=>MOMENTS[moment].sol[2],lampes,get gens(){return gens},get obst(){return obst},musique,postes,sonner,jouerPoste,couper,volumeA,choisirMoment,moment:()=>moment,mixer,siteJoue,prendre,unKayak:(...a)=>unKayak(...a),pagaie:(...a)=>pagaie(...a),modeles:()=>modeles,groupe:()=>G,eclairer,
 permis(x,z){const a=x-RX;if(K?.actif())return true;if(surQuai(a,z))return true;if(T&&!T.permis(a,z))return false;if(N&&!N.permis(a,z,k.enAuto()?.5:.18))return false;if(z<-9.2||z>36||Math.abs(a)>24.5&&!(a>0&&a<27&&z>9.5&&z<21))return false;if(z>25.5&&Math.abs(a-17.5)>4)return false;const au=k.enAuto(),r=au?.35:.18;for(const o of obst){if(o[2]<0||au&&o[3])continue;const dx=a-o[0],dz=z-o[1],s=o[2]+r;if(dx*dx+dz*dz<s*s)return false}return true},
 hauteur:(x,z)=>K?.actif()&&!k.enAuto()?K.hauteur():T?.hauteur(x-RX,z)??(surQuai(x-RX,z)?0:Math.min(haut(x-RX,z)+(x-RX>3.2&&x-RX<10.4&&z>-1.8&&z<4.6?.11:0),6)),
 sol:()=>G?-G.position.y:0,terrain:(x,z)=>surQuai(x-RX,z)?0:Math.min(haut(x-RX,z)+(x-RX>3.2&&x-RX<10.4&&z>-1.8&&z<4.6?.11:0),6),
 maj(p,dt){const la=surRive(p.x);if(lampes.canne)lampes.canne.visible=!document.body.classList.contains('peche');sonner(p);if(!G)return;if(la!==dedans){dedans=la;document.body.classList.toggle('aurive',la);G.visible=la;barre.hidden=!la;if(la)eclairer();else{quitter();F.fermer();T?.fermer();E?.fermer();N?.fermer();B?.fermer();if(K?.actif())K.sortirDe(false);pan.hidden=true;act.textContent='';derniereAct='';if(danse||assis){danse=null;assis=false;k.geste(null)}lacher()}}if(!la)return;
  temps+=dt;const h=this.hauteur(p.x,p.z);G.position.y+=(-h-G.position.y)*Math.min(1,dt*12);if(K?.actif())G.position.y=-h;if(Math.abs(-h-G.position.y)>1.5)G.position.y=-h;ciel.position.set(p.x-RX,-G.position.y,p.z);
  const O=MOMENTS[moment],c=coup(),t=temps;
  const vac=.82+.12*Math.sin(t*9.3)+.1*Math.sin(t*15.7+1)+.06*Math.sin(t*31);souffle=Math.max(0,souffle-dt*.55);feu.l.intensity=62*vac*O.feu*(1+souffle*.9);feu.l.position.set(Math.sin(t*7)*.06,1.15+Math.sin(t*11)*.05,Math.cos(t*8)*.06);feu.fm.uniforms.t.value=t;for(const v of feu.v)v.scale.y=1+souffle*.55;etincelles.material.size=.045*(1+souffle*1.6);lampes.braise.emissiveIntensity=1.2+.5*vac;
  const Et=etincelles.geometry.attributes.position,q=etincelles.userData.q;for(let i=0;i<q.length;i++){const u=(t*(.22+q[i]*.2)+q[i]*7)%1,a=q[i]*40+t*.7;const ax=Math.sin(a)*(.12+u*.5),az=Math.cos(a*1.3)*(.12+u*.5),gx=FEU[0]+ax-(k.camX?.()??1e9)+RX,gz=FEU[1]+az-(k.camZ?.()??1e9);Et.setXYZ(i,Math.sin(a)*(.12+u*.5),.5+u*2.9,Math.cos(a*1.3)*(.12+u*.5));if(gx*gx+gz*gz<2.2)Et.setY(i,-9)}Et.needsUpdate=true;etincelles.material.opacity=.9;
  for(const s of lampes.fumee){const u=(s.userData.u+t*.11)%1;s.position.set(Math.sin(t*.6+s.userData.s)*.12*u+u*.25,1+u*1.7,0);s.scale.setScalar(.3+u*.9)}fumeeM.opacity=.15;
  const e=lampes.eau.uniforms;e.t.value=t;e.feuC.value.set('#ff7a2c').multiplyScalar(O.feu*vac*1.1);ciel.material.uniforms.t.value=t;
  const fete=joueQqch()?1:.25;for(const d of lampes.disco){const te=(t*.13+(d.i>0?.45:0))%1;eclat.setHSL(te,1,.56);d.l.color.copy(eclat);d.l.intensity=(moment==='jour'?6:40)*(.35+c*.9)*(.4+.6*fete);d.l.position.x=DJ[0]+d.i*(2.2+Math.sin(t*.9+d.i)*1.5);d.f.material.uniforms.c.value.copy(eclat);d.f.material.uniforms.f.value=(moment==='jour'?.03:.2)*(.4+c*.7)*(.3+.7*fete);d.f.rotation.set(-.62+Math.sin(t*1.1+d.i)*.35,0,d.i*-.35+Math.sin(t*.8+d.i*2)*.45);for(const v of d.tetes)v.material.color.copy(eclat)}
  const pas=Math.floor(t*118/60/(joueQqch()?1:8));if(pas!==dalle.userData.pas){dalle.userData.pas=pas;for(let i=0;i<20;i++){eclat.setHSL(((i*37+pas*53)%100)/100,.85,joueQqch()?.42:.16);dalle.setColorAt(i,eclat)}dalle.instanceColor.needsUpdate=true}dalle.material.color.setScalar(joueQqch()?.45+c*.75:.6);
   for(const I of gens){const d=Math.hypot(p.x-RX-I.racine.position.x,p.z-I.racine.position.z);I.maj(dt,d<9?0:d<18?.05:.1);if((I.prochain-=dt)<0){I.prochain=12+rnd()*16;if(I.gestes.length>1){const g=I.gestes[I.geste===I.gestes[0]?1:0];I.jouer(g,{fondu:.8,depuis:rnd()*2,vitesse:H(.92,1.06)})}}}
  F.maj(p,dt,c,joueQqch(),moment);K?.maj(dt);E?.maj(dt);N?.maj(dt,p,c,joueQqch(),moment);B?.maj(dt,p);W?.maj(dt,p,k.hEcran?.()||720);T?.maj(dt,p,moment);if(finGeste&&(temps>finGeste||k.bouge())){finGeste=0;if(!danse&&!assis)k.geste(null)}salutations(p);if(enMain&&temps>finMain)lacher();if(danse&&k.bouge()&&!T?.seance&&!E?.actif){danse=null;k.geste(null)}if(assis&&k.bouge()&&!T?.seance&&!E?.actif)debout();boutons(p)}
}}

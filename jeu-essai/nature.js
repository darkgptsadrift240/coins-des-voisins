/* L’eau, le ciel, les arbres pis le sol d’été : partagés entre le bord de l’eau, le kayak et la pêche. */
import * as THREE from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
const D='m/rive/',V=(x,y,z)=>new THREE.Vector3(x,y,z);
let nT=null;
export function ondes(){if(nT)return nT;let g=991;const H=(a,b)=>a+((g=(g*16807)%2147483647)/2147483647)*(b-a),S=128,h=new Float32Array(S*S);
 for(let i=0;i<34;i++){const kx=Math.round(H(-7,7)),kz=Math.round(H(-9,9)),ph=H(0,6.28),a=1/(1+Math.hypot(kx,kz)*.5);for(let z=0;z<S;z++)for(let x=0;x<S;x++)h[z*S+x]+=a*Math.sin((kx*x+kz*z)/S*6.2832+ph)}
 const d=new Uint8Array(S*S*4);for(let z=0;z<S;z++)for(let x=0;x<S;x++){const dx=h[z*S+(x+1)%S]-h[z*S+(x+S-1)%S],dz=h[((z+1)%S)*S+x]-h[((z+S-1)%S)*S+x],n=V(-dx*1.2,-dz*1.2,1).normalize(),i=(z*S+x)*4;d[i]=n.x*127+128;d[i+1]=n.y*127+128;d[i+2]=n.z*127+128;d[i+3]=255}
 nT=new THREE.DataTexture(d,S,S);nT.wrapS=nT.wrapT=THREE.RepeatWrapping;nT.generateMipmaps=true;nT.minFilter=THREE.LinearMipmapLinearFilter;nT.magFilter=THREE.LinearFilter;nT.anisotropy=4;nT.needsUpdate=true;return nT}

export const MOMENTS={jour:{h:'#4f8fd0',b:'#cfe3ef',m:'#4a6a48',brume:'#c3d6df',sol:['#fff0d2',2.6,[-14,20,10]],hemi:['#dfeaf6','#7c7a5c',1.7],et:0,lune:['#fff4d8',.7,[-.5,.62,-.6]]},
 soir:{h:'#23365e',b:'#f0905a',m:'#1b2430',brume:'#8a6a64',sol:['#ffa468',2.2,[-20,8,9]],hemi:['#b3a9c4','#5a4c40',1.8],et:.35,lune:['#ffb070',.9,[-.75,.16,.62]]},
 nuit:{h:'#050a18',b:'#1a2a48',m:'#04070d',brume:'#0d1524',sol:['#a9c0ff',1.1,[10,16,6]],hemi:['#7288bd','#2a2b33',1.2],et:1,lune:['#dfe8ff',1,[.42,.48,.77]]},
 matin:{h:'#5a7fb4',b:'#ffc9a0',m:'#26323a',brume:'#b9a9a6',sol:['#ffc79a',1.9,[19,8,10]],hemi:['#c3c6dc','#5f5a4c',1.7],et:.12,lune:['#ffd0a0',.8,[.78,.15,-.6]]}};
/* entre deux moments : les couleurs se mêlent ; un astre se couche avant que l’autre se lève */
const cA=new THREE.Color(),cB=new THREE.Color(),mel=(a,b,t)=>'#'+cA.set(a).lerp(cB.set(b),t).getHexString(),ORDRE=['jour','soir','nuit','matin'];
export function fondu(h){const i=Math.floor(h)%4,f=h-Math.floor(h),x=Math.max(0,Math.min(1,(f-.35)/.65)),t=x*x*(3-2*x),a=MOMENTS[ORDRE[i]],b=MOMENTS[ORDRE[(i+1)%4]],n=(p,q)=>p+(q-p)*t,saute=i>0,creux=saute?Math.pow(Math.abs(2*t-1),.8)*.92+.08:1,dir=(p,q)=>saute?(t<.5?p:q):p.map((v,j)=>n(v,q[j]));
 return{h:mel(a.h,b.h,t),b:mel(a.b,b.b,t),m:mel(a.m,b.m,t),brume:mel(a.brume,b.brume,t),sol:[mel(a.sol[0],b.sol[0],t),n(a.sol[1],b.sol[1])*creux,dir(a.sol[2],b.sol[2])],hemi:[mel(a.hemi[0],b.hemi[0],t),mel(a.hemi[1],b.hemi[1],t),n(a.hemi[2],b.hemi[2])],et:n(a.et,b.et),lune:[mel(a.lune[0],b.lune[0],t),n(a.lune[1],b.lune[1])*creux,dir(a.lune[2],b.lune[2])],nuit:n(i===2?1:0,i===1?1:0),nom:ORDRE[t<.5?i:(i+1)%4],noir:n([0,.55,1,.5][i],[0,.55,1,.5][(i+1)%4])}}

/* une rivière qui coule dans sa direction, avec de l’écume dans les rapides ; attributs : prof (mètres d’eau), cour (sens du courant, xz), rap (0 à 1) */
export function matEau(){const m=new THREE.ShaderMaterial({transparent:true,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{n:{value:null},t:{value:0},bas:{value:new THREE.Color()},hautc:{value:new THREE.Color()},fond:{value:new THREE.Color()},luneD:{value:V(0,.5,-1)},luneC:{value:new THREE.Color()}}]),
 vertexShader:`varying vec3 w;varying float pr,ra;varying vec2 co,rv;attribute float prof,rap;attribute vec2 cour,riv;uniform float t;
#include <fog_pars_vertex>
void main(){vec3 p0=position;float a=.018+.15*rap;p0.y+=a*(sin(p0.x*1.3+p0.z*.7+t*2.6)*.5+sin(p0.x*-.9+p0.z*1.9+t*3.4)*.35+sin(p0.x*2.7+p0.z*2.1-t*4.1)*.25);vec4 p=modelMatrix*vec4(p0,1.);w=p.xyz;pr=prof;ra=rap;co=cour;rv=riv;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
 fragmentShader:`uniform sampler2D n;uniform float t;uniform vec3 bas,hautc,fond,luneD,luneC;varying vec3 w;varying float pr,ra;varying vec2 co,rv;
#include <fog_pars_fragment>
#include <common>
vec3 on(vec2 u,vec2 d,float k){float f=fract(t*.42),g=fract(t*.42+.5);vec3 a=texture2D(n,(u-d*(f-.5)*2.2)*k).xyz-.5,b=texture2D(n,(u-d*(g-.5)*2.2)*k+.37).xyz-.5;return mix(a,b,abs(f*2.-1.));}
void main(){vec2 u=w.xz,d=co*(1.+ra*1.6);vec3 a=on(u,d,.19),b=on(u.yx*vec2(1.,-1.),vec2(d.y,-d.x),.47),c=texture2D(n,u*.045+vec2(t*.006,0.)).xyz-.5;float fo=.5+ra*1.1;
 vec3 N=normalize(vec3((a.x+b.x*.7)*fo+c.x*.4,1.,(a.y+b.y*.7)*fo+c.y*.4));vec3 vd=normalize(w-cameraPosition);float f=.03+.97*pow(1.-max(0.,-dot(vd,N)),5.);vec3 r=reflect(vd,N);r.y=abs(r.y);
 float mont=smoothstep(.52,.12,r.y+.06*sin(atan(r.x,r.z)*23.)+.04*sin(atan(r.x,r.z)*61.));vec3 refl=mix(mix(bas,hautc,pow(clamp(r.y,0.,1.),.6)),fond,mont*.9);
 vec3 prf=mix(vec3(.12,.12,.08),vec3(.014,.034,.028),smoothstep(.05,1.1,pr))*(hautc*.8+bas*.9+.03);vec3 col=mix(prf,refl,clamp(f+.05,0.,1.));
 float s=max(0.,dot(r,normalize(luneD)));col+=luneC*(pow(s,220.)*3.+pow(s,26.)*.10);
 float bruit=a.x+b.y*.9+c.x*.5,ec=smoothstep(.20,.0,pr+a.x*.25+b.x*.14)*.55,va=t*(.55+ra*1.5),fil=(texture2D(n,vec2(rv.x*.23+a.x*.05,rv.y*.085-va*.085)).x-.5)*.9+(texture2D(n,vec2(rv.x*.61+.3+a.y*.06,rv.y*.24-va*.24)).y-.5)*.75+(texture2D(n,vec2(rv.x*1.7,rv.y*.8-va*.8)).x-.5)*.45,mou=smoothstep(.30-ra*.30,.72-ra*.34,fil+b.x*.18)*smoothstep(.05,.4,ra);
 col=mix(col,bas*.55+hautc*.35+.12,clamp(max(ec,mou*.86),0.,.9));
 gl_FragColor=vec4(col,clamp(smoothstep(-.02,.5,pr)*.55+.36+f*.5+mou*.4,0.,1.)*smoothstep(-.04,.03,pr));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`});m.uniforms.n.value=ondes();return m}
/* la même vague, calculée pour ce qui flotte */
export const vague=(x,z,t,rap=0)=>(.018+.15*rap)*(Math.sin(x*1.3+z*.7+t*2.6)*.5+Math.sin(x*-.9+z*1.9+t*3.4)*.35+Math.sin(x*2.7+z*2.1-t*4.1)*.25);

/* dernier : le ciel se peint après tout le reste, juste dans les trous qui restent (rien de caché à calculer) */export function voute(rayon=150,dernier=false){const o=new THREE.Mesh(new THREE.SphereGeometry(rayon,40,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{h:{value:new THREE.Color()},b:{value:new THREE.Color()},et:{value:0},t:{value:0},ld:{value:V(0,1,0)},lc:{value:new THREE.Color()},nuit:{value:0}},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);'+(dernier?'gl_Position.z=gl_Position.w*.99999;':'')+'}',
 fragmentShader:`varying vec3 d;uniform vec3 h,b,ld,lc;uniform float et,t,nuit;float hz(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float bz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(vec3(i,1.)),hz(vec3(i+vec2(1,0),1.)),f.x),mix(hz(vec3(i+vec2(0,1),1.)),hz(vec3(i+vec2(1,1),1.)),f.x),f.y);}
void main(){vec3 n=normalize(d);float y=max(0.,n.y);vec3 c=mix(b,h,pow(y,.55));if(y>.02){vec2 q=n.xz/(n.y+.12)*1.6+t*.004;float nu=bz(q)*.5+bz(q*2.1)*.3+bz(q*4.3)*.2;nu=smoothstep(.5,.78,nu)*smoothstep(.02,.2,y);c=mix(c,mix(c*1.15,lc*.5+b*.55,.5),nu*mix(.65,.2,nuit));
if(et>0.){vec3 g=floor(n*150.);float s=hz(g);vec3 f=fract(n*150.)-.5;c+=et*step(.9965,s)*smoothstep(.45,.0,length(f))*(.6+.4*sin(t*2.+s*900.))*smoothstep(.04,.3,y)*(1.-nu);}}
float l=dot(n,normalize(ld));c+=lc*(smoothstep(.9988,.9992,l)*mix(1.6,1.1,nuit)+pow(max(0.,l),mix(60.,340.,nuit))*.45+pow(max(0.,l),6.)*mix(.22,.05,nuit));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));o.renderOrder=dernier?9:-10;o.frustumCulled=false;return o}
/* règle le ciel, l’eau pis les lumières selon le moment */
export function regler(moment,{ciel,eau,soleil,hemi,fog}){const o=typeof moment==='object'?moment:MOMENTS[moment]||MOMENTS.jour,c=ciel.material.uniforms;c.h.value.set(o.h);c.b.value.set(o.b);c.et.value=o.et;c.ld.value.fromArray(o.lune[2]);c.lc.value.set(o.lune[0]).multiplyScalar(o.lune[1]);c.nuit.value=o.nuit??(moment==='nuit'?1:0);
 if(eau){const e=eau.uniforms;e.bas.value.set(o.b);e.hautc.value.set(o.h);e.fond.value.set(o.m);e.luneD.value.fromArray(o.lune[2]);e.luneC.value.set(o.lune[0]).multiplyScalar(o.lune[1])}
 if(soleil){soleil.color.set(o.sol[0]);soleil.intensity=o.sol[1]}if(hemi){hemi.color.set(o.hemi[0]);hemi.groundColor.set(o.hemi[1]);hemi.intensity=o.hemi[2]}if(fog)fog.color.set(o.brume);return o}

let tA=null;const arbresT=()=>{if(!tA){tA=new THREE.TextureLoader().load(D+'arbres.webp');tA.colorSpace=THREE.SRGBColorSpace;tA.anisotropy=4}return tA};
/* L : [x, y, z, hauteur] ; sorte : 'sapin', 'feuillu', 'herbe' */
const SORTES={sapin:[.5,i=>[i*7%4*.125,.5,.125,.5],['#ffffff','#e4f0dc','#d2e2cc']],feuillu:[.8,i=>[i%4*.125,.1875,.125,.3125],['#8fae52','#7c9e46','#a2b45a','#6f9444','#b3b45c']],herbe:[1.333,i=>[i%8*.125,0,.125,.1875],['#8aa052','#76924a','#a8a865','#657f3e']]};
export function plantes(p,sorte,L,rnd=Math.random){const [larg,cel,couleurs]=SORTES[sorte],g=new THREE.PlaneGeometry(larg,1).translate(0,.5,0),q=new THREE.Object3D(),ce=new Float32Array(L.length*4),m=new THREE.MeshLambertMaterial({map:arbresT(),alphaTest:.3,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 cel;varying float vH;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=cel.xy+uv*cel.zw;vH=uv.y;')
   .replace('#include <beginnormal_vertex>','vec3 ip=(modelMatrix*instanceMatrix[3]).xyz;vec2 vd=normalize(cameraPosition.xz-ip.xz);vec3 vr=vec3(vd.y,0.,-vd.x);vec3 objectNormal=normalize(vr*(uv.x-.5)*1.6+vec3(0.,.7,0.)+vec3(vd.x,0.,vd.y)*.5);').replace('#include <begin_vertex>','vec3 transformed=vr*position.x+vec3(0.,position.y,0.);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*='+(sorte==='herbe'?'mix(.35,1.2,smoothstep(0.,.8,vH))':'mix(.55,1.15,smoothstep(0.,.7,vH))')+';')};
 const o=new THREE.InstancedMesh(g,m,L.length),c=new THREE.Color();L.forEach((a,i)=>{q.position.set(a[0],a[1],a[2]);q.scale.setScalar(a[3]);q.updateMatrix();o.setMatrixAt(i,q.matrix);const u=cel(i);ce.set([u[0]+.002,u[1]+.002,u[2]-.004,u[3]-.004],i*4);c.set(couleurs[i%couleurs.length]).multiplyScalar(.8+rnd()*.35);o.setColorAt(i,c)});
 g.setAttribute('cel',new THREE.InstancedBufferAttribute(ce,4));o.frustumCulled=false;p.add(o);return o}

/* le sol : herbe et galets mélangés selon l’attribut « mel » ; niveau = hauteur de l’eau */
/* le sol est noir tant que ses images sont pas arrivées : on les attend avant de t'amener là (8 secondes au plus) */
const enRoute_=[];export const solsPrets=()=>Promise.race([Promise.all(enRoute_),new Promise(r=>setTimeout(r,8000))]);
export function matSol(niveau){const L0=new THREE.TextureLoader(),L={load:u=>{let fini;enRoute_.push(new Promise(r=>fini=r));return L0.load(u,fini,undefined,fini)}},rep=(t,s)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(s)t.colorSpace=THREE.SRGBColorSpace;return t};let g=77;const H=(a,b)=>a+((g=(g*16807)%2147483647)/2147483647)*(b-a);
 const c=document.createElement('canvas');c.width=c.height=512;{const x=c.getContext('2d'),w=512;x.fillStyle='#4f6236';x.fillRect(0,0,w,w);for(let i=0;i<14000;i++){const a=H(0,w),b=H(0,w),l=H(3,11),t=H(0,1);x.strokeStyle=t<.4?'rgba(40,62,24,.5)':t<.8?'rgba(112,128,70,.42)':'rgba(158,148,92,.36)';x.lineWidth=H(.6,1.5);const dx=H(-3,3);for(const u of[-w,0,w])for(const v of[-w,0,w]){if(a+u<-12||a+u>w+12||b+v<-12||b+v>w+12)continue;x.beginPath();x.moveTo(a+u,b+v);x.lineTo(a+u+dx,b+v-l);x.stroke()}}}
 const herbe=rep(new THREE.CanvasTexture(c),true),grave=rep(L.load(D+'grave.jpg'),true),m=new THREE.MeshStandardMaterial({map:herbe,normalMap:rep(L.load(D+'grave_n.jpg')),roughness:.95});m.normalScale.set(.9,.9);
 m.onBeforeCompile=s=>{s.uniforms.gr={value:grave};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float mel;varying float vMel;varying vec3 vMonde;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMel=mel;vMonde=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D gr;varying float vMel;varying vec3 vMonde;float hz(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float bz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}float vG;')
   .replace('#include <map_fragment>',`vec3 he=texture2D(map,vMapUv*.8).rgb*mix(vec3(.66,.7,.55),vec3(1.22,1.08,.9),bz(vMonde.xz*.35)*.55+bz(vMonde.xz*1.7)*.45);
 vec3 g1=texture2D(gr,vMapUv).rgb,g2=texture2D(gr,vMapUv.yx*.37+.31).rgb;/* pas encore arrivée : du gravier ordinaire, pas du noir */if(dot(g1,vec3(1.))<.001)g1=g2=vec3(.22,.18,.135);vec3 gg=mix(g1,g2,smoothstep(.42,.58,bz(vMonde.xz*.45)))*mix(.82,1.12,bz(vMonde.xz*.22));
 vG=smoothstep(.36,.64,vMel+(bz(vMonde.xz*3.1)-.5)*.5);gg*=mix(1.,.5,smoothstep(${(niveau+.2).toFixed(2)},${(niveau+.03).toFixed(2)},vMonde.y));gg=mix(gg,gg*vec3(.42,.62,.6),smoothstep(${niveau.toFixed(2)},${(niveau-.7).toFixed(2)},vMonde.y));diffuseColor.rgb*=mix(he,gg,vG);`)
   .replace('#include <normal_fragment_maps>','vec3 nAv=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(nAv,normal,vG));')};return m}

/* une grosse roche arrondie, chaque fois différente */
export function roche(r,graine=1,detail=3){let g=new THREE.IcosahedronGeometry(r,detail+2);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,r*1e-3);const p=g.attributes.position,s=graine*7.3;for(let j=0;j<p.count;j++){const x=p.getX(j)/r,y=p.getY(j)/r,z=p.getZ(j)/r,b=1+.17*Math.sin(x*3.1+s)*Math.sin(y*2.7+s*2)+.11*Math.sin(z*5.3+s*.7)+.05*Math.sin(x*11+z*9+s);p.setXYZ(j,x*b*r,y*b*r*.66,z*b*r)}g.computeVertexNormals();return g}
let mR=null;export function matRoche(){if(!mR){const t=new THREE.TextureLoader().load(D+'grave.jpg');mR=new THREE.MeshStandardMaterial({color:'#858179',roughness:.88});mR.onBeforeCompile=s=>{s.uniforms.gr={value:t};t.wrapS=t.wrapT=THREE.RepeatWrapping;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position+vec3(modelMatrix[3].x);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;float hR=0.;float hz3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float bz3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hz3(i),hz3(i+vec3(1,0,0)),f.x),mix(hz3(i+vec3(0,1,0)),hz3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz3(i+vec3(0,0,1)),hz3(i+vec3(1,0,1)),f.x),mix(hz3(i+vec3(0,1,1)),hz3(i+vec3(1,1,1)),f.x),f.y),f.z);}').replace('#include <map_fragment>','float q=bz3(vO*3.)*.5+bz3(vO*9.)*.3+bz3(vO*27.)*.2;diffuseColor.rgb*=mix(vec3(.62,.6,.58),vec3(1.25,1.22,1.18),q);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.62,.42),smoothstep(.55,.75,bz3(vO*1.7+4.))*.55);/* le grain, les creux plus foncés, le lichen en p’tites plaques ; quelques fentes droites, cassées */float g1=bz3(vO*vec3(4.3,7.,4.3)+q*1.6),g2=bz3(vO*13.+3.),g3=bz3(vO*41.);diffuseColor.rgb*=(.66+.34*g1+.20*g2)*(.82+.36*g3);float li=smoothstep(.68,.80,bz3(vO*5.1+21.)*.75+g2*.25)*smoothstep(.42,.6,bz3(vO*.9+3.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.42,.33),li*.5);hR=(q*.10+g1*.085+g2*.035+g3*.010)*smoothstep(45.,8.,length(vViewPosition));').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hR)*r1+dFdy(hR)*r2));}')}}return mR}

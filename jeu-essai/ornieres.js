/* Les ornières : chaque roue, chaque ski, chaque pas laisse sa marque dans la neige, la bouette, le sable pis le foin.
   Une petite carte de ce que t’as écrasé, qui te suit (elle fait le tour d’elle-même, comme un tapis roulant). On dessine dedans juste le bout que la roue vient de faire,
   pis le terrain la lit pour creuser, foncer, pis lever un bourrelet de chaque bord. Le foin la lit aussi : il se couche. Tout est écrit ici, aucune librairie.
   Rouge = la profondeur, vert = le bourrelet, bleu = la terre à nu, alpha = les crampons. */
import * as THREE from 'three';
export const ORN={uOr:{value:null},/* centre x, centre z, largeur de la carte, allumé */uOrC:{value:new THREE.Vector4(0,0,44,0)},uOrN:{value:1024}};
/* ce que le terrain a besoin pour la lire */
export const ORN_GL=`uniform sampler2D uOr;uniform highp vec4 uOrC;uniform float uOrN;
float orn_(vec2 p){vec2 d=abs(p-uOrC.xy);return uOrC.w*(1.-smoothstep(uOrC.z*.36,uOrC.z*.47,max(d.x,d.y)));}
`;
const TYPE={pneu:0,/* la roue d’en avant : celle d’en arrière repasse dessus, c’est son dessin à elle qui reste */avant:.3,chenille:1,ski:2,pied:3};
export function ornieres({petit=false}={}){
 const S=petit?36:44,N=petit?512:1024,MAX=petit?200:500,GARDE=petit?2200:6000,K=11;
 const rt=new THREE.WebGLRenderTarget(N,N,{format:THREE.RGBAFormat,depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping});
 ORN.uOr.value=rt.texture;ORN.uOrC.value.z=S;ORN.uOrN.value=N;
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0, 1,0,0, 1,1,0, -1,1,0],3));g.setIndex([0,1,2,0,2,3]);
 const aS=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4),aP=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4),aQ=new THREE.InstancedBufferAttribute(new Float32Array(MAX*2),2);
 for(const[n,a]of[['aS',aS],['aP',aP],['aQ',aQ]]){a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a)}g.instanceCount=0;
 const m=new THREE.ShaderMaterial({uniforms:{uS:{value:S}},depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,side:THREE.DoubleSide,
  vertexShader:`attribute vec4 aS,aP;attribute vec2 aQ;uniform float uS;varying vec2 vU,vW;varying float vL;varying vec4 vP;varying float vT;
void main(){vec2 a=aS.xy,b=aS.zw,d=b-a;float l=length(d);d=l>1e-5?d/l:vec2(0.,1.);float e=aQ.y>2.5?0.:.015;a-=d*e;b+=d*e;vec2 n=vec2(d.y,-d.x),p=mix(a,b,position.y)+n*position.x*aP.x*1.75;vU=vec2(position.x*1.75,position.y);vW=p;vL=aQ.x+(l+2.*e)*position.y;vP=aP;vT=aQ.y;gl_Position=vec4(p/uS*2.-1.,0.,1.);}`,
  fragmentShader:`varying vec2 vU,vW;varying float vL;varying vec4 vP;varying float vT;
float h_(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1.,0.)),f.x),mix(h_(i+vec2(0.,1.)),h_(i+1.),f.x),f.y);}
void main(){float a=abs(vU.x),n=br(vW*9.)*.6+br(vW*23.)*.4,ed=(n-.5)*.22,fond,cr=0.,bor=0.;
 if(vT<.5){/* un pneu à crampons : des barres en V */fond=1.-smoothstep(.80,1.04,a+ed);cr=smoothstep(.30,.52,abs(fract(vL/.17+a*.55)-.5)*2.)*(1.-.4*smoothstep(.0,.25,.25-a));bor=smoothstep(.86,1.10,a+ed)*(1.-smoothstep(1.18,1.70,a-ed));}
 else if(vT<1.5){/* une chenille : des palettes de bord en bord */fond=1.-smoothstep(.90,1.03,a+ed*.5);cr=smoothstep(.25,.55,abs(fract(vL/.15)-.5)*2.);bor=smoothstep(.92,1.10,a+ed)*(1.-smoothstep(1.10,1.60,a-ed));}
 else if(vT<2.5){/* un ski : une gouttière, avec la lisse au milieu */fond=(1.-smoothstep(.70,1.05,a+ed*.4))*(.72+.28*(1.-smoothstep(.05,.22,a)));cr=1.-smoothstep(.05,.20,a);bor=smoothstep(.86,1.15,a+ed)*(1.-smoothstep(1.15,1.70,a-ed))*.8;}
 else{/* un pied : la semelle, plus large en avant */float y=vU.y*2.-1.,w=.62+.16*y-.20*(1.-abs(y+.15));float q=length(vec2(a/max(.2,w+.25),y))+ed*.5;fond=1.-smoothstep(.80,1.,q);cr=smoothstep(.3,.6,abs(fract(vU.y*5.)-.5)*2.);bor=smoothstep(.90,1.05,q)*(1.-smoothstep(1.10,1.5,q))*.6;}
 gl_FragColor=vec4(vP.y*fond*(vT>.1&&vT<.5?.72:.62+.38*cr),vP.z*bor*(.35+1.1*n),vP.w*max(fond,bor*n*1.3),fond*cr*step(.02,vP.y)*(vT>.1&&vT<.5?0.:1.));}`});
 m.toneMapped=false;const o=new THREE.Mesh(g,m);o.frustumCulled=false;const sc=new THREE.Scene();sc.add(o);sc.matrixAutoUpdate=false;const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),cl=new THREE.Color();
 /* tout ce qui a été écrasé : si tu reviens sur tes pas, tes traces sont encore là */const M=new Float32Array(GARDE*K);let im=0,nm=0;let file=[],cx=1e9,cz=1e9,tout=true;const der=new Map();
 function trait(x0,z0,x1,z1,w,p,b,t,d,ty){const i=im*K;M[i]=x0;M[i+1]=z0;M[i+2]=x1;M[i+3]=z1;M[i+4]=w;M[i+5]=p;M[i+6]=b;M[i+7]=t;M[i+8]=d;M[i+9]=ty;M[i+10]=1;im=(im+1)%GARDE;nm=Math.min(GARDE,nm+1);file.push(i)}
 /* une roue : cle = une par roue. On attend qu’elle ait assez roulé, pis on tire un trait depuis la dernière place */
 function rouler(cle,x,z,w,p,b,t,type='pneu'){let q=der.get(cle);if(!q){der.set(cle,{x,z,d:0,ox:x,oz:z});return}const l=Math.hypot(x-q.x,z-q.z);if(l>2.5){q.x=x;q.z=z;return}if(l<.10)return;trait(q.x,q.z,x,z,w,Math.min(1,p),Math.min(1,b),Math.min(1,t),q.d%64,TYPE[type]);q.d+=l;q.x=x;q.z=z}
 const lever=cle=>der.delete(cle);
 function pied(x,z,cap,p,b,t){const s=Math.sin(cap)*.085,c=Math.cos(cap)*.085;trait(x-s,z-c,x+s,z+c,.055,p,b,t,0,TYPE.pied)}
 function dessiner(R,L){/* L : les numéros des traits à refaire */let n=0;const A=aS.array,B=aP.array,C=aQ.array,fl=()=>{if(!n)return;g.instanceCount=n;aS.needsUpdate=aP.needsUpdate=aQ.needsUpdate=true;R.render(sc,cam);n=0};
  for(const i of L){const x0=M[i],z0=M[i+1],x1=M[i+2],z1=M[i+3],w=M[i+4]*1.75+.05,kx=Math.floor(Math.min(x0,x1)/S-w/S),kz=Math.floor(Math.min(z0,z1)/S-w/S),lx=Math.floor((Math.max(x0,x1)+w)/S),lz=Math.floor((Math.max(z0,z1)+w)/S);
   for(let a=kx;a<=lx;a++)for(let b=kz;b<=lz;b++){if(n>=MAX)fl();const j=n*4;A[j]=x0-a*S;A[j+1]=z0-b*S;A[j+2]=x1-a*S;A[j+3]=z1-b*S;B[j]=M[i+4];B[j+1]=M[i+5];B[j+2]=M[i+6];B[j+3]=M[i+7];C[n*2]=M[i+8];C[n*2+1]=M[i+9];n++}}fl()}
 const PAS=2;/* la carte avance par coups de 2 */
 function bandes(a,b){/* [a,b[ en mètres → une ou deux bandes de pixels */const u=((a%S)+S)%S,l=b-a;return u+l<=S?[[u,l]]:[[u,S-u],[0,l-(S-u)]]}
 function maj(R,x,z,on){const C=ORN.uOrC.value;C.w=on&&(nm||file.length)?1:0;if(!on){file.length=0;return}const nx=Math.round(x/PAS)*PAS,nz=Math.round(z/PAS)*PAS;if(nx===cx&&nz===cz&&!file.length&&!tout)return;
  const dx=nx-cx,dz=nz-cz,neuf=tout||Math.abs(dx)>=S||Math.abs(dz)>=S;if(!nm){/* rien d’écrasé encore : rien à dessiner */cx=nx;cz=nz;C.x=cx;C.y=cz;return}
  const t0=R.getRenderTarget(),co=R.getClearColor(cl).clone(),al=R.getClearAlpha(),ac=R.autoClear,sa=R.shadowMap.autoUpdate,sn=R.shadowMap.needsUpdate,xr=R.xr.enabled;R.xr.enabled=false;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false;R.autoClear=false;R.setClearColor('#000000',0);R.setRenderTarget(rt);let L=file;
  if(neuf){rt.scissorTest=false;R.setRenderTarget(rt);R.clear();L=[];for(let i=0;i<nm;i++){const q=i*K;if(Math.abs(M[q]-nx)<S/2+2&&Math.abs(M[q+1]-nz)<S/2+2)L.push(q)}tout=false}
  else if(dx||dz){/* juste la bande qui vient d’arriver : on l’efface, pis on redessine les vieilles traces qui y sont */const H=S/2,X=dx>0?[cx+H,nx+H]:dx<0?[nx-H,cx-H]:null,Z=dz>0?[cz+H,nz+H]:dz<0?[nz-H,cz-H]:null,px=N/S;rt.scissorTest=true;
   if(X)for(const[a,l]of bandes(...X)){rt.scissor.set(Math.round(a*px),0,Math.round(l*px),N);R.setRenderTarget(rt);R.clear()}if(Z)for(const[a,l]of bandes(...Z)){rt.scissor.set(0,Math.round(a*px),N,Math.round(l*px));R.setRenderTarget(rt);R.clear()}
   rt.scissorTest=false;rt.scissor.set(0,0,N,N);R.setRenderTarget(rt);const s=new Set(file);for(let i=0;i<nm;i++){const q=i*K,a=M[q],b=M[q+1];if(X&&a>X[0]-3&&a<X[1]+3&&Math.abs(b-nz)<H+3||Z&&b>Z[0]-3&&b<Z[1]+3&&Math.abs(a-nx)<H+3)s.add(q)}L=[...s]}
  if(L.length)dessiner(R,L);file=[];cx=nx;cz=nz;C.x=cx;C.y=cz;
  R.setRenderTarget(t0);R.setClearColor(co,al);R.autoClear=ac;R.shadowMap.autoUpdate=sa;R.shadowMap.needsUpdate=sn;R.xr.enabled=xr}
 const effacer=()=>{nm=im=0;file=[];tout=true;der.clear()};
 return{rouler,lever,pied,maj,effacer,rt,get n(){return nm}}}

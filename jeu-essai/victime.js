/* Le char pris dans le fossé, dans le banc de neige ou dans la bouette : une sangle, ton char qui force, pis il sort tranquillement. Tout est inventé. */
import * as THREE from 'three';
import {hauteur,REL,raidir} from './relief.js?v=2612302153';
const ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),bo=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export function victime(k){/* k : scene, RX, objet(), longueur(g), kilos(), haut(x,z), zone() */
 let bt=1.95,g=null,o=null,x=0,z=0,cap=0,enf=0,enf0=0,rou=0,rou0=0,S0=0,besoin=3.4,fait=0,v=0,lie=null,L0=0,winch=false,T=0,cable=null,t_=0,tension=0;const ref={get dy(){return hauteur(x,z)-REL.h0}},ch={k:1,f:[0,0,0,0]},cl=new THREE.MeshBasicMaterial({color:'#ff9a1a'}),feux=[];
 const poser_=()=>{if(!g)return;const s=Math.sin(cap),c=Math.cos(cap),re=k.zone(),H=(a,b)=>re?hauteur(x+a*c+b*s,z-a*s+b*c):k.haut(k.RX+x+a*c+b*s,z-a*s+b*c),av=H(0,1.35),ar=H(0,-1.35),ga=H(.75,0),dr=H(-.75,0),h=(av+ar)/2;if(re)raidir(g,ref);else raidir(g,false);const base=re?hauteur(x,z):0;g.position.set(k.RX+x,h-base-enf,z);g.rotation.set(-Math.atan2(av-ar,2.7)+enf*.22,cap,Math.atan2(ga-dr,1.5)+rou,'YXZ')};
 function mettre(q){/* q : objet, x, z, cap, enf, rou, S (ce qui le retient), besoin */oter();g=new THREE.Group();o=q.objet;o.position.set(0,0,0);o.rotation.set(0,0,0);g.add(o);bt=q.bout||1.95;if(!feux.length)for(const[a,b]of[[.68,2.02],[-.68,2.02],[.68,-2.02],[-.68,-2.02]]){const m=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),cl);m.position.set(a,.62,b);feux.push(m)}if(!q.sansFeux)for(const f of feux)g.add(f);x=q.x;z=q.z;cap=q.cap;enf=enf0=q.enf||0;rou=rou0=q.rou||0;S0=q.S||0;besoin=q.besoin||3.4;fait=0;v=0;lie=null;k.scene.add(g);poser_()}
 function oter(){lie=null;winch=false;T=0;if(cable)cable.visible=false;if(g){raidir(g,false);g.removeFromParent();for(const f of feux)f.removeFromParent()}g=null}
 const bouts=()=>{const c=k.objet();if(!c)return null;const l=k.longueur(c)+.10,s=Math.sin(c.rotation.y),q=Math.cos(c.rotation.y),X=c.position.x-k.RX,Z=c.position.z;let m=null;for(const e of[-1,1])for(const b of[1,-1]){const hx=X+s*l*e,hz=Z+q*l*e,ax=x+Math.sin(cap)*bt*b,az=z+Math.cos(cap)*bt*b,d=Math.hypot(hx-ax,hz-az);if(!m||d<m.d-(e<0?0:.5))m={e,b,d,l}}return m};
 return{mettre,oter,get la(){return!!g},get lie(){return!!lie},get fait(){return bo(fait/besoin)},get tension(){return tension},get winch(){return winch},set winch(b){winch=b},get place(){return{x,z,cap}},get g(){return g},
  /* assez proche pour accrocher ? */portee(){const m=g&&bouts();return m?m.d:99},
  accrocher(){const m=g&&bouts();if(!m||m.d>9.5)return false;lie={e:m.e,b:m.b};L0=Math.max(3.4,m.d+.25);if(!cable){cable=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(17*3),3)),new THREE.LineBasicMaterial({color:'#e8c33a'}));cable.frustumCulled=false;cable.name='cable'}k.scene.add(cable);cable.visible=true;return true},
  decrocher(){lie=null;winch=false;tension=0;if(cable)cable.visible=false},
  /* rend l’objet pour le mettre sur le lève-roues */prendre(){const r={objet:o,cap,b:lie?.b||1};if(o){raidir(g,false);o.removeFromParent()}oter();return r},
  get charge(){return lie&&tension>.02?ch:null},
  maj(dt){if(!g)return'';t_+=dt;cl.color.set((t_*1.4)%1<.5?'#ffae2a':'#5a2c06');const c=k.objet();tension=0;if(lie&&c){const l=k.longueur(c)+.10,s=Math.sin(c.rotation.y),q=Math.cos(c.rotation.y),hx=c.position.x-k.RX+s*l*lie.e,hz=c.position.z+q*l*lie.e,ax=x+Math.sin(cap)*bt*lie.b,az=z+Math.cos(cap)*bt*lie.b,dx=hx-ax,dz=hz-az,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,M=k.kilos()||1400,r=M/1350;
    if(d>L0+5){this.decrocher();return'casse'}if(winch)L0=Math.max(2.3,L0-.95*dt);const ex=d-L0;T=ex>0?Math.min(12.5,ex*24):0;tension=T;const S=S0*(1-.82*bo(fait/besoin)),a=T*r-S-(v>.02?.6:0);if(a>0||v>0){v=Math.max(0,v+a*dt);v*=Math.exp(-dt*1.9);v=Math.min(v,3.2)}
    if(v>.004){const p=v*dt;x+=ux*p;z+=uz*p;fait+=p;const u=1-bo(fait/besoin);enf=enf0*u*u;rou=rou0*u;const de=Math.atan2(ux,uz)+(lie.b>0?0:Math.PI);cap+=ang(de-cap)*Math.min(1,p*.62)}
    ch.f[0]=-ux*T;ch.f[1]=-T*.05;ch.f[2]=-uz*T;ch.f[3]=l*lie.e;
    const P=cable.geometry.attributes.position,mou=Math.max(0,L0-d)*.45;for(let i=0;i<17;i++){const w=i/16;P.setXYZ(i,k.RX+ax+dx*w,Math.max(.04,.42+.06*w-mou*4*w*(1-w)*.5+(T>4?Math.sin(t_*60+i)*.006:0)),az+dz*w)}P.needsUpdate=true}else{v*=Math.exp(-dt*3)}
   poser_();return fait>=besoin&&S0>0?'sorti':''}}}

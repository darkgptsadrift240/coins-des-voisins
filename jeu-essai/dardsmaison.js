/* Le jeu de dards de la maison : le même jeu que celui du party (kermesse.js), accroché où t'as posé ta cible, sur n'importe quel mur. */
import * as THREE from 'three';
import {kermesse} from './kermesse.js?v=2701020515';
const PI=Math.PI,CIB=[-9.6,10.05],HAUT=1.62;
const toile=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
export function dardsMaison(k){/* k : scene, P() mon bonhomme de dedans, libre(x,z), petit, dire, niveau(), gagner(n), touches, ivre(), vueNormale(), arret() */
 let K=null,G=null,it=null,T=0;const L={x:0,z:0},cam=new THREE.PerspectiveCamera(),M=new THREE.Matrix4(),v=new THREE.Vector3();
 const monde=(x,z)=>{v.set(x,0,z).applyMatrix4(G.matrixWorld);return[v.x,v.z]},cacher=()=>{if(it)it.visible=true;it=null;if(G)G.visible=false};
 function batir(){G=new THREE.Group();k.scene.add(G);K=kermesse({G,RX:0,haut:()=>0,obst:[],petit:k.petit,toile,dire:k.dire,k:{position:()=>L,capMoi:()=>0,geste(){},lacher(){},ivre:k.ivre,niveau:k.niveau,gagner:k.gagner,touches:k.touches,vueNormale:k.vueNormale,asseoir:(x,z)=>{L.x=CIB[0];L.z=CIB[1]-T;const[a,b]=monde(L.x,L.z),P=k.P();k.arret();P.g.position.set(a,0,b);P.cap=P.yaw=G.rotation.y}}});K.batir();K.init();/* juste la cible pis les dards : le reste du kiosque est au party */for(const o of G.children)if(!o.userData.dards&&!o.userData.mire)o.visible=false;
  const a=new THREE.Mesh(new THREE.TorusGeometry(.305,.018,10,48),new THREE.MeshStandardMaterial({color:'#1b1d22',roughness:.6}));a.position.set(CIB[0],HAUT,CIB[1]-.012);a.userData.dards=1;G.add(a)}
 return{get actif(){return!!K?.actif},get seance(){return K?.seance},get K(){return K},
  jouer(g){if(!G)batir();else if(K.actif)K.finir();cacher();it=g;const r=g.rotation.y+PI,S=Math.sin(r),C=Math.cos(r),p=g.position;/* le mur est en arrière de la cible : on la sort de deux, trois centimètres */G.rotation.y=r;G.position.set(p.x-(C*CIB[0]+S*(CIB[1]+.03)),p.y-HAUT,p.z-(-S*CIB[0]+C*(CIB[1]+.03)));G.visible=true;G.updateMatrixWorld(true);g.visible=false;/* deux mètres et quelque, ou ce que la pièce permet */for(T=2.4;T>1.2;T-=.15){const[a,b]=monde(CIB[0],CIB[1]-T);if(k.libre(a,b))break}K.jouer('dards')},
  finir(){K?.actif&&K.finir()},pad:(n,a,p)=>!!K?.actif&&K.pad(n,a,p),
  corps(I){if(K?.actif){const P=k.P();K.corpsA(I,P.g.position,P.cap)}},
  maj(dt){if(!K)return;if(!K.actif){if(it){cacher();const[a,b]=monde(L.x,L.z),P=k.P();P.g.position.set(a,0,b)}return}K.maj(dt)},
  /* le jeu pense dans son coin à lui ; on tourne sa caméra dans la maison */camera(c,dt){if(!K?.actif)return false;cam.aspect=c.aspect;cam.near=c.near;cam.far=c.far;if(cam.userData.f0===undefined){cam.userData.f0=c.fov;cam.fov=c.fov}K.camera(cam,dt);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);M.multiplyMatrices(G.matrixWorld,cam.matrixWorld);M.decompose(c.position,c.quaternion,v);if(Math.abs(c.fov-cam.fov)>.02){c.fov=cam.fov;c.updateProjectionMatrix()}return true}}}

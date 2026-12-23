/* Le portrait d'un sapin : on photographie le vrai sapin de trois côtés, pis de loin on montre la photo sur trois cartons croisés.
   De loin c'est pareil à l'oeil, mais 12 triangles au lieu de 2300. */
import * as THREE from 'three';
let F=null;
export function silhouette(R,epinettes){if(F)return F;if(!R)return null;
 try{const W=256,Ht=512,S=new THREE.Scene(),g=new THREE.Group();S.add(g);epinettes(g,[[0,0,10,2.1,0]],false,false);
  S.add(new THREE.HemisphereLight('#ffffff','#c4cedb',3.5));const d=new THREE.DirectionalLight('#ffffff',1.6);d.position.set(3,9,6);S.add(d);
  const cam=new THREE.OrthographicCamera(-2.6,2.6,10.4,0,.1,40),rt=new THREE.WebGLRenderTarget(W*3,Ht,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,samples:4});rt.texture.anisotropy=4;
  const c0=R.getClearColor(new THREE.Color()),a0=R.getClearAlpha(),t0=R.getRenderTarget(),ac=R.autoClear,sh=R.shadowMap.autoUpdate,pr=R.getPixelRatio();void pr;R.shadowMap.autoUpdate=false;
  R.setRenderTarget(rt);R.setClearColor('#33443f',0);R.autoClear=false;R.clear();
  for(let i=0;i<3;i++){const a=i*Math.PI/3;cam.position.set(Math.sin(a)*15,0,Math.cos(a)*15);cam.lookAt(Math.sin(a)*5,0,Math.cos(a)*5);cam.updateMatrixWorld();rt.viewport.set(i*W,0,W,Ht);rt.scissor.set(i*W,0,W,Ht);rt.scissorTest=true;R.setRenderTarget(rt);R.render(S,cam)}
  R.setRenderTarget(t0);R.setClearColor(c0,a0);R.autoClear=ac;R.shadowMap.autoUpdate=sh;
  g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
  /* trois cartons, chacun ses deux faces (les normales regardent en haut : la lumière est la même de partout) */
  const P=[],N=[],U=[],I=[];let n=0;for(let i=0;i<3;i++){const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a),e=1.238,y=1.04;for(const f of[1,-1]){for(const [q,h]of[[-1,0],[1,0],[1,1],[-1,1]]){P.push(q*e*c,h*y,-q*e*s);N.push(f*s*.35,.94,f*c*.35);U.push((i+(q+1)/2)/3,h)}if(f>0)I.push(n,n+1,n+2,n,n+2,n+3);else I.push(n,n+2,n+1,n,n+3,n+2);n+=4}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);
  F={geo:G,mat:new THREE.MeshLambertMaterial({map:rt.texture,alphaTest:.32})}}catch(e){console.warn('silhouette',e);F=null}
 return F}

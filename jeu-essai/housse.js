/* La housse d’un char : la forme sous la toile, avec des plis pis un ourlet. Pour le gros garage pis les granges. */
import * as THREE from 'three';
const sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},PI=Math.PI;
export function tissu(){/* une housse : la forme d’un char sous une toile, avec des plis pis un ourlet */const nu=26,nv=20,pos=[],idx=[],prof=u=>{const a=Math.abs(u);const capot=.60,toit=1;let h=u>.42?capot+(1-sm((u-.42)/.58))*.10:u>.10?capot+.10+(toit-capot-.10)*(1-sm((u-.10)/.32)):u>-.55?toit:toit-.26*sm((-.55-u)/.38);return h*(1-Math.pow(Math.max(0,(a-.90)/.10),2)*.30)};
  for(let i=0;i<=nu;i++){const u=-1+2*i/nu;for(let j=0;j<=nv;j++){const a=j/nv*PI,cx=-Math.cos(a),sy=Math.sin(a),e=.42,X=Math.sign(cx)*Math.pow(Math.abs(cx),e),Yy=Math.pow(sy,.36);const bas=1-Yy,pli=.018*Math.sin(u*23+j*.7)*bas+.012*Math.sin(u*41+j)*bas;let x=X*(1+.05*bas+pli),y=.07+(prof(u)-.07)*Yy,z=u*(1+.02*bas)+pli*.3;const bout=Math.max(0,(Math.abs(u)-.93)/.07);x*=1-.10*bout*bout;pos.push(x,y,z)}}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;idx.push(a,b,c,b,d,c)}
  /* les deux bouts tombent drette */for(const[i,s]of[[0,1],[nu,-1]])for(let j=0;j<nv>>1;j++){const a=i*(nv+1)+j,b=a+1,c=i*(nv+1)+nv-j,d=c-1;s>0?idx.push(a,c,b,b,c,d):idx.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}

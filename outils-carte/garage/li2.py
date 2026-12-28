exec(open('/home/claude/drift/L.py').read())
from PIL import Image,ImageDraw
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,700,400);ev=p.evaluate
        for c in ['croix','montmagny','mirabel','ovale1','ovale2']:
            r=await ev("""async c=>{const J=__j;await J.pistes.batir(c);const T=J.pistes.T,n=T.n,p=T.p,d=T.d,pas=T.pas,m=T.large/2-1.5;const t0=performance.now();
            let o=new Float64Array(n);for(let k=0;k<260;k++){const q=new Float64Array(n);for(let i=0;i<n;i++){const a=(i+n-7)%n,b=(i+7)%n,ax=p[a].x+d[a].z*o[a],az=p[a].z-d[a].x*o[a],bx=p[b].x+d[b].z*o[b],bz=p[b].z-d[b].x*o[b],t=((ax+bx)/2-p[i].x)*d[i].z-((az+bz)/2-p[i].z)*d[i].x;q[i]=Math.max(-m,Math.min(m,o[i]*.45+t*.55))}o=q}
            const temps=o=>{const P=j=>{j=(j+n)%n;return[p[j].x+d[j].z*o[j],p[j].z-d[j].x*o[j]]},K=[],D=[];for(let i=0;i<n;i++){const A=P(i-5),B=P(i),C=P(i+5),a1=Math.atan2(B[0]-A[0],B[1]-A[1]),a2=Math.atan2(C[0]-B[0],C[1]-B[1]),N=P(i+1);D.push(Math.hypot(N[0]-B[0],N[1]-B[1]));K.push(Math.atan2(Math.sin(a2-a1),Math.cos(a2-a1))/(Math.hypot(B[0]-A[0],B[1]-A[1])))}const vm=K.map(k=>Math.min(40,Math.sqrt(5/Math.max(.0012,Math.abs(k)))));for(let q=0;q<2;q++){for(let i=2*n-1;i>=0;i--){const a=i%n,b=(i+1)%n;vm[a]=Math.min(vm[a],Math.sqrt(vm[b]**2+12*pas))}for(let i=0;i<2*n;i++){const a=i%n,b=(i+n-1)%n;vm[a]=Math.min(vm[a],Math.sqrt(vm[b]**2+2*Math.max(.15,Math.min(4,40/vm[b]))*pas))}}let t=0;for(let i=0;i<n;i++)t+=D[i]/vm[i];return[+t.toFixed(2),+Math.min(...vm).toFixed(1),+D.reduce((a,b)=>a+b).toFixed(0)]};
            return{av:temps(o),ap:temps(T.o),o:[...o],o2:[...T.o],p:p.map(a=>[a.x,a.z]),d:d.map(a=>[a.x,a.z]),l:T.large}}""",c)
            print(c,'avant',r['av'],'apres',r['ap'])
            P=r['p'];xs=[a[0] for a in P];zs=[a[1] for a in P];W=1500;e=min(W/(max(xs)-min(xs)+30),1000/(max(zs)-min(zs)+30));im=Image.new('RGB',(W,int((max(zs)-min(zs)+30)*e)),'#2a5a2a');D=ImageDraw.Draw(im);f=lambda i,o:((P[i][0]+r['d'][i][1]*o-min(xs)+15)*e,(P[i][1]-r['d'][i][0]*o-min(zs)+15)*e);n=len(P)
            for i in range(n):
                j=(i+1)%n;D.polygon([f(i,-r['l']/2),f(j,-r['l']/2),f(j,r['l']/2),f(i,r['l']/2)],fill='#444')
            for o,co in((r['o'],'#ff5533'),(r['o2'],'#44ff88')):D.line([f(i%n,o[i%n]) for i in range(n+1)],fill=co,width=2)
            im.save(f'/tmp/im/li_{c}.png')
        print(erreurs()[:3]);await b.close()
jouer(main)

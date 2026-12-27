exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
from PIL import Image
NOMS=sys.argv[1].split(',');OUT=sys.argv[2]
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8987,larg=640,haut=440);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:400]));I=[]
        await ev("()=>{__j.R.setAnimationLoop(null)}")
        for n in NOMS:
            r=await ev("""async n=>{const J=__j;if(J.char_.actif())J.char_.debarquer();J.voyager(3.4,11.2,0);J.ajouter(n);const g=J.items.dehors.at(-1);await new Promise(r=>setTimeout(r,2600));J.avancer(3,.05);J.char_.prendre(g);await J.allerRoute('route');J.avancer(2,.05);J.circ.preparer();
              const o=J.char_.objet();let c=null;for(let i=0;i<40&&!c;i++){J.avancer(10,.05);c=J.circ.tous.find(o=>o.auto&&o.V);if(!c)await J.circ.naitre?.(true);await new Promise(r=>setTimeout(r,120))}if(!c)return 'pas de char';
              for(const q of [...J.circ.tous])if(q!==c)J.circ.enlever(q);window.C_=c;
              /* face à face, un peu décalé */const X=J.chemin.X,s=Math.sin(c.cap),k=Math.cos(c.cap);o.position.set(X+c.x+s*14+k*.5,o.position.y,c.z+k*14-s*.5);o.rotation.y=c.cap+Math.PI;J.touches.a=1;let mx=0,t=0,vu=0,L=[];
              for(let i=0;i<160;i++){J.avancer(1,.02);const v=J.char_.vitesse();mx=Math.max(mx,v);if(c.V.tole?.bosses&&!vu){vu=1;t=i;J.touches.a=0;for(let j=0;j<5;j++){J.avancer(1,.02);L.push([+o.userData.int.position.y.toFixed(2),+(c.py||0).toFixed(2),+(c.pr||0).toFixed(2)])}break}}J.touches.a=0;
              return {mx,t,vu,ec:J.debris.eclats(),bT:c.V.tole?.bosses,bM:o.userData.int.userData.usure?.etat().d.length,L,x:o.position.x,z:o.position.z,cap:o.rotation.y,cx:X+c.x,cz:c.z}}""",n);print(n,r)
            if not isinstance(r,dict):continue
            mx,mz=(r['x']+r['cx'])/2,(r['z']+r['cz'])/2;import math;c=r['cap'];s,k=math.sin(c),math.cos(c)
            f=f'/tmp/cr_{n}_0.jpg';await vue(p,[mx+k*4.6,1.9,mz-s*4.6],[mx,.6,mz],f);I.append(f)
            r=await ev("""()=>{const J=__j,o=J.char_.objet();J.avancer(60,.03);const a=J.char_.vitesse();J.touches.r=1;J.avancer(60,.03);J.touches.r=0;const X=J.chemin.X;return {recul:Math.hypot(o.position.x-X-C_.x,o.position.z-C_.z),v:J.char_.vitesse(),x:o.position.x,z:o.position.z,cap:o.rotation.y,cx:X+C_.x,cz:C_.z,ccap:C_.cap,ec:J.debris.eclats()}}""");print('  après',r)
            s,k=math.sin(r['cap']),math.cos(r['cap'])
            f=f'/tmp/cr_{n}_1.jpg';await vue(p,[r['x']+s*4.4+k*1.9,1.35,r['z']+k*4.4-s*1.9],[r['x'],.6,r['z']],f);I.append(f)
            s,k=math.sin(r['ccap']),math.cos(r['ccap'])
            f=f'/tmp/cr_{n}_2.jpg';await vue(p,[r['cx']+s*4.6+k*2,1.35,r['cz']+k*4.6-s*2],[r['cx'],.6,r['cz']],f);I.append(f)
        W=Image.new('RGB',(1920,440*((len(I)+2)//3)))
        for i,f in enumerate(I):W.paste(Image.open(f),(640*(i%3),440*(i//3)))
        W.save(OUT,quality=84)
        await b.close()
asyncio.run(main())

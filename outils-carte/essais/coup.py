# grille de photos : coup.py fichier "x,z,cap[,haut,loin,recul]" ...
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
import math,os
from PIL import Image
async def main():
    out=sys.argv[1];L=[list(map(float,a.split(','))) for a in sys.argv[2:]]
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,int(os.environ.get('PORT','8969')),larg=1280,haut=720);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:700]));p.on('console',lambda m:m.type in('error','warning') and 'GPU' not in m.text and 'GL Driver' not in m.text and print('C',m.text[:900]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(2,.05)}")
        if os.environ.get('HEURE'):print(await ev("h=>__j.heure?.choisir?.(h)??'?'",os.environ['HEURE']))
        await ev("async()=>{await __j.allerRoute('route')}");X=await ev("()=>__j.chemin.X");F=[]
        for n,l in enumerate(L):
            x,z,c=l[:3];h=l[3] if len(l)>3 else 2.2;r=l[4] if len(l)>4 else 14;rec=l[5] if len(l)>5 else 5
            await ev("async([x,z,c])=>{const J=__j;J.voyager(x,z,c);J.avancer(2,.05);await J.chemin.preparer(x,z);for(let i=0;i<8;i++)J.avancer(1,.05)}",[X+x,z,c])
            for i in range(6):
                await p.wait_for_timeout(150);await ev("()=>{for(let i=0;i<10;i++)__j.avancer(1,.06)}")
            s,k=math.sin(c),math.cos(c);await vue(p,[X+x-s*rec,h,z-k*rec],[X+x+s*r,h*.55 if h<6 else 0,z+k*r],f'/tmp/_{n}.jpg');F.append(f'/tmp/_{n}.jpg');print(l,await ev("()=>{const i=__j.R.info.render;return [i.calls,i.triangles]}"))
        await b.close()
    im=[Image.open(f) for f in F];w,h=im[0].size;C=2 if len(im)>1 else 1;o=Image.new('RGB',(w*C,h*((len(im)+C-1)//C)))
    for i,a in enumerate(im):o.paste(a,((i%C)*w,(i//C)*h))
    o.save(out,quality=86)
asyncio.run(main())

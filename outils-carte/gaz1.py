exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
from PIL import Image
NOMS=sys.argv[1].split(',');OUT=sys.argv[2]
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8986,larg=640,haut=440);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]));I=[]
        await ev("()=>{__j.R.setAnimationLoop(null)}")
        for n in NOMS:
            r=await ev("""async n=>{const J=__j;if(J.char_.actif())J.char_.debarquer();J.voyager(3.4,11.2,0);J.ajouter(n);const g=J.items.dehors.at(-1);await new Promise(r=>setTimeout(r,2600));J.avancer(3,.05);J.char_.prendre(g);await J.allerRoute('route');J.avancer(2,.05);
              const st=J.chemin?J.chemin.station():null;return !!st}""",n)
            r=await ev("""([i,n])=>{const J=__j,o=J.char_.objet?J.char_.objet():J.items.dehors.at(-1),st=J.chemin.station(),X=J.chemin.X,[px,pz]=st.pompes[0],c=st.t+Math.PI/2*(i%2?1:-1),s=Math.sin(c),q=Math.cos(c);const w=J.char_.dim()[0],e=(i%2?1:-1);
              /* le char à côté de la pompe, le derrière vis-à-vis */const L=J.char_.dim()[1],D=w+1.15;let bx=q*e,bz=-s*e;o.position.set(X+px-bx*D+s*L*.3,o.position.y,pz-bz*D+q*L*.3);o.rotation.y=c;J.avancer(2,.02);o.rotation.y=c;J.ess.mettre(n,.4);const A=J.ess.actions();if(!A.length)return ['rien',o.position.toArray(),px+X,pz];A[0][1]();J.avancer(20,.05);window.O_=o;const R=J.ess.etatR?.();return [J.ess.remplit(),R]}""",[NOMS.index(n),n]);print(n,r)
            if r[0]!=True:continue
            t=r[1]['trou'];nn=r[1]['n'];
            f=f'/tmp/gz_{n}_0.jpg';await vue(p,[t[0]+r[1]['d'][0]*2.6-r[1]['d'][1]*r[1]['a']*1.9,1.9,t[2]+r[1]['d'][1]*2.6+r[1]['d'][0]*r[1]['a']*1.9],[t[0],.95,t[2]],f);I.append(f)
            f=f'/tmp/gz_{n}_1.jpg';await vue(p,[t[0]+r[1]['d'][0]*.55-r[1]['d'][1]*r[1]['a']*.8,t[1]+.35,t[2]+r[1]['d'][1]*.55+r[1]['d'][0]*r[1]['a']*.8],[t[0],t[1]-.03,t[2]],f);I.append(f)
        W=Image.new('RGB',(1280,440*((len(I)+1)//2)))
        for i,f in enumerate(I):W.paste(Image.open(f),(640*(i%2),440*(i//2)))
        W.save(OUT,quality=84)
        await b.close()
asyncio.run(main())

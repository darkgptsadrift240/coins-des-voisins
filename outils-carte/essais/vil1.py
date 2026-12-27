exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import json
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8878,larg=1000,haut=520);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await p.add_style_tag(content='button,#haut,#bas,#joy,.pad,#toast{visibility:hidden!important}')
        await ev("()=>__j.allerRoute('route')");T0=__import__('time').time();await p.wait_for_function("()=>__j.chemin.pret()&&__j.persos.dehors.g.position.x>2900",timeout=60000);print('charge',round(__import__('time').time()-T0,1),await ev('()=>__j.chemin.etat()'));await ev("()=>{__j.R.setAnimationLoop(null)}")
        L=await ev("()=>__j.chemin.lots().filter(l=>l.sorte!=='maison'&&l.sorte!=='remise').map(l=>[l.sorte,Math.round(l.x),Math.round(l.z),Math.round(l.w),Math.round(l.d)])");print(L)
        from PIL import Image,ImageDraw;I=[];K=['eglise','ecole','mairie','resto','magasin','epicerie','station']
        P=[]
        for k in K:
            q=[l for l in L if l[0]==k]
            if q:P.append((k,q[0][1],q[0][2],max(q[0][3],q[0][4])))
        P+=[('rue 2',100,-900,0),('rue 3',300,-1500,0),('grand rue',560,-2860,0),('rue 5',620,-2700,0),('rue 6',-200,-2900,0)]
        for n,x,z,r in P:
            t=await ev("""([x,z,r])=>{const S=__j.chemin.voies();let m=null;for(const v of S)for(let i=1;i<v.p.length;i++){const d=Math.hypot(v.p[i][0]-x,v.p[i][1]-z);if(d>r*.4&&(!m||d<m[0]))m=[d,v.p[i],v.p[i-1],v.n]}const P=__j.persos.dehors,q=m[1],o=m[2];let c=r?Math.atan2(x-q[0],z-q[1]):Math.atan2(q[0]-o[0],q[1]-o[1]);P.g.position.set(__j.chemin.X+q[0],0,q[1]);P.cap=P.yaw=c;__j.avancer(20,.05);__j.montrer();const i=__j.R.info.render;return[m[3],Math.round(m[0]),i.calls,i.triangles]}""",[x,z,r]);print(n,t)
            await p.wait_for_timeout(150);await p.screenshot(path='/tmp/v.jpg',type='jpeg',quality=86);i=Image.open('/tmp/v.jpg').copy();ImageDraw.Draw(i).text((8,8),f'{n} {t[0]}',fill='red');I.append(i)
        c=2;M=Image.new('RGB',(2000,520*(-(-len(I)//2))));[M.paste(i,(j%2*1000,j//2*520)) for j,i in enumerate(I)];M.save('/tmp/vil.jpg',quality=85);await b.close()
asyncio.run(main())

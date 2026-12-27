# le nouveau village au téléphone
src=open('/home/claude/drift/tel2.py').read();exec(src.split("async def main():")[0].replace('return b,p','return b,p'))
import re
corps=src.split("async def main():")[1]
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8868);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        from PIL import Image,ImageDraw;L=[]
        async def photo(t):
            await ev("()=>__j.montrer()");await p.wait_for_timeout(150);await p.screenshot(path='/tmp/q.jpg',type='jpeg',quality=84);i=Image.open('/tmp/q.jpg').copy();ImageDraw.Draw(i).text((6,742),t,fill='#ff3030');L.append(i)
            r=await ev("""()=>{const V=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&getComputedStyle(b).visibility!=='hidden').map(b=>[b.textContent.trim().slice(0,18)||b.id,b.getBoundingClientRect()]),O=[];for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){const a=V[i][1],c=V[j][1],w=Math.min(a.right,c.right)-Math.max(a.left,c.left),h=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top);if(w>6&&h>6)O.push(V[i][0]+' × '+V[j][0])}return O}""")
            if r:print(t,r[:6])
        await ev("()=>{__j.allerRoute('route')}");await p.wait_for_function("()=>__j.chemin.pret()&&__j.persos.dehors.g.position.x>2900",timeout=60000)
        await ev("()=>{__j.R.setAnimationLoop(null);window.C=__j.chemin;window.X0=C.X;window.G=__j.persos.dehors;window.va=(x,z,c)=>{G.g.position.set(X0+x,0,z);if(c!==undefined)G.cap=G.yaw=c;__j.avancer(14,.05)}}")
        await ev("()=>{const E=C.sentier().entree();va(E.bx,E.bz,E.a+Math.PI)}");await photo('entree du sentier')
        await ev("()=>{const R=C.sentier().relais,s=Math.sin(R.t),c=Math.cos(R.t);va(R.x+1.4*c+.7*s,R.z-1.4*s+.7*c,R.t+2.6)}");await photo('relais')
        await ev("()=>{const q=C.portes()[0];va(q.x,q.z)}");await photo('resto')
        await p.tap('#vact button');await ev("()=>__j.avancer(20,.05)");await photo('poutine')
        await ev("()=>{const q=C.patin().w(8.6,8.4);va(q[0],q[1],C.patin().L.t+Math.PI)}")
        for _ in range(50):
            await p.wait_for_timeout(400);await ev("()=>__j.avancer(1,.03)")
            if await ev("()=>C.patin().J.length>=4"):break
        await ev("()=>__j.avancer(8,.05)");await photo('patinoire');print(await ev("()=>[...document.querySelectorAll('#vact button')].map(b=>b.textContent)"))
        await p.tap('#vact button');await ev("()=>__j.avancer(30,.05)");await photo('hockey');await ev("()=>{__j.R.info.reset();__j.montrer()}");print('dessins',await ev("()=>[__j.R.info.render.calls,__j.R.info.render.triangles]"))
        await ev("()=>{C.patin().quitter();va(560,-2860,2.2)}");await photo('eglise');await ev("()=>va(300,-1500)")
        c=4;r=-(-len(L)//c);M=Image.new('RGB',(390*c,760*r));[M.paste(i,(j%c*390,j//c*760)) for j,i in enumerate(L)];M.save('/tmp/tl3.jpg',quality=84);await b.close()
asyncio.run(main())

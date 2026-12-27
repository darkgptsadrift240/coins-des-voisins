# téléphone tactile : le menu défile, les pédales sont là, rien ne dépasse
src=open('/home/claude/drift/tel2.py').read();exec(src.split("async def main():")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8879);ev=p.evaluate;err=[];p.on('pageerror',lambda e:err.append(str(e)[:300]));T=[]
        def ok(t,v,x=''):T.append(bool(v));print('ok' if v else 'ÉCHEC',t,'' if v else x,flush=True)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.voyager(3,11.5,0);__j.avancer(20,.05)}")
        await p.tap('#bplus');await p.wait_for_timeout(200);r=await ev("()=>{const e=document.getElementById('plus'),r=e.getBoundingClientRect();e.scrollTop=9999;const Z=[...e.querySelectorAll('button,a')].filter(b=>b.offsetParent).at(-1),d=Z.getBoundingClientRect();return[r.bottom<=innerHeight,e.scrollHeight>e.clientHeight,d.bottom<=innerHeight+1,document.elementFromPoint(d.left+20,d.top+8)===Z]}");ok('menu : tout est atteignable',r[0] and r[2] and r[3],r);await p.screenshot(path='/tmp/m41.jpg',type='jpeg',quality=85)
        await ev("()=>document.getElementById('plus').style.display='none'")
        await ev("()=>{__j.ajouter('auto');const g=__j.items.dehors.at(-1);g.position.set(6,0,11.5);g.rotation.y=Math.PI/2;__j.choisir(null)}");await p.wait_for_timeout(2500);await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(10,.05)}")
        r=await ev("()=>[...document.querySelectorAll('#tvol,#tped b')].filter(b=>b.getClientRects().length).length");ok('le volant pis les pédales sont là',r>=4,r)
        ok('aucune erreur',not err,err[:3]);print(sum(T),'/',len(T));await b.close()
asyncio.run(main())

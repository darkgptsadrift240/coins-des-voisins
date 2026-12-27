# tour complet au format téléphone (doigt)
import sys
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def ouvrir(pw,port,larg=390,haut=760):
    servir(port);b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=await b.new_context(viewport={'width':larg,'height':haut},device_scale_factor=1,has_touch=True,is_mobile=True);base=route_pour('jeu')
    async def route(r):
        u=r.request.url
        if 'cdn.jsdelivr.net' in u and 'three' in u:return await r.fulfill(path=R+('three.module.js' if u.endswith('three.module.js') else 'jsm/'+u.split('/jsm/')[1]),content_type='text/javascript')
        await base(r)
    await ctx.route('**/*',route);p=await ctx.new_page();await p.goto(f'http://127.0.0.1:{port}/jeu-essai/index.html',wait_until='domcontentloaded');await p.wait_for_function('!!window.__j && __j.items.dehors.length>5',timeout=90000,polling=500);await p.wait_for_function('!!__j.persos.dehors.reel',timeout=120000,polling=500);return b,p
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8880,larg=390,haut=760);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        from PIL import Image,ImageDraw;L=[]
        async def photo(t,rend=True):
            if rend:await ev("()=>__j.montrer()")
            await p.wait_for_timeout(200);f=f'/home/claude/drift/tl{len(L)}.jpg';await p.screenshot(path=f,type='jpeg',quality=84);i=Image.open(f);ImageDraw.Draw(i).text((6,742),t,fill='#ff3030');L.append(i)
            # boutons qui se marchent dessus ou qui dépassent
            r=await ev("""()=>{const V=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&getComputedStyle(b).visibility!=='hidden'&&b.getClientRects().length).map(b=>[b.textContent.trim().slice(0,18)||b.id,b.getBoundingClientRect(),b]);const O=[];for(const[t,r]of V)if(r.width&&(r.left<-2||r.right>innerWidth+2)&&!t.match(/Vue|Voisins|Signaler|Mon livre|Me coucher|Aménager|Radio|Dedans|Dehors|Parler|Coucou|Appeler/))O.push('dépasse : '+t);for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){const a=V[i][1],b=V[j][1];const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(w>6&&h>6){const e=document.elementFromPoint((Math.max(a.left,b.left)+Math.min(a.right,b.right))/2,(Math.max(a.top,b.top)+Math.min(a.bottom,b.bottom))/2);if(e===V[i][2]||e===V[j][2])O.push(V[i][0]+' × '+V[j][0])}}return O.slice(0,6)}""")
            if r:print(t,r)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.voyager(3,11.5,0);__j.avancer(20,.05)}");await photo('cour')
        await ev("()=>document.getElementById('bplus').click()");await photo('menu plus');await ev("()=>document.getElementById('bplus').click()")
        await ev("()=>{document.getElementById('bdedans').click();__j.avancer(20,.05)}");await photo('dedans');await ev("()=>{document.getElementById('bdehors').click();__j.avancer(10,.05)}")
        await ev("()=>{__j.ajouter('panda');const g=__j.items.dehors.at(-1);g.position.set(6,0,11.5);g.rotation.y=Math.PI/2;__j.choisir(null)}");await p.wait_for_timeout(2500);await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(20,.05)}");await photo('en char, chez moi')
        await ev("()=>document.getElementById('blac')?.click()");
        try:
            await p.wait_for_function("()=>__j.lac.enDefi()",timeout=40000);await ev("()=>__j.avancer(30,.05)");await photo('drift sur le lac')
        except Exception as e:print('lac',str(e)[:80])
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>__j.chemin.pret()&&__j.persos.dehors.g.position.x>2900",timeout=60000)
        for i in range(12):await ev("()=>__j.avancer(6,.05)");await p.wait_for_timeout(120)
        await photo('village, à pied ou en char')
        try:
            await ev("()=>__j.allerTrail()");await p.wait_for_function("()=>__j.trail.pret()&&__j.persos.dehors.g.position.x>8000",timeout=60000);await ev("()=>__j.avancer(30,.05)");await photo('off-road')
        except Exception as e:print('trail',str(e)[:80])
        try:
            await ev("()=>{__j.char_.debarquer?.();__j.voyager(3,11.5,0);__j.avancer(5,.05)}");await ev("()=>document.getElementById('bkayak').click()");await p.wait_for_timeout(1500);await ev("()=>__j.avancer(10,.05)");await photo('kayak : accueil')
        except Exception as e:print('kayak',str(e)[:80])
        c=6;r=-(-len(L)//c);M=Image.new('RGB',(390*c,760*r));[M.paste(i,(j%c*390,j//c*760)) for j,i in enumerate(L)];M.save('/tmp/tl.jpg',quality=84);await b.close()
asyncio.run(main())

# au doigt : volant, pédales, frein à bras en même temps que le gaz, bulle du kayak
exec(open('/home/claude/drift/tel_base.py').read())
import math
async def main():
    async with async_playwright() as pw:
        for n,(l,h) in {'p':(390,760),'l':(780,390)}.items():
            b,p=await ouvrir(pw,8872 if n=='p' else 8873,larg=l,haut=h);ev=p.evaluate;err=[];p.on('pageerror',lambda e:(err.append(str(e)[:300]),print('ERR',str(e)[:300])))
            c=await p.context.new_cdp_session(p)
            async def T(t,pts):await c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i,'radiusX':8,'radiusY':8} for i,x,y in pts]});await p.wait_for_timeout(70)
            async def centre(s):return await ev("s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width,r.height]}",s)
            await ev("()=>{__j.R.setAnimationLoop(null);__j.voyager(3,11.5,0);__j.avancer(4,.05);__j.ajouter('panda');const g=__j.items.dehors.at(-1);g.position.set(6,0,11.5);g.rotation.y=Math.PI/2;__j.choisir(null);window.G=g}")
            await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000)
            await ev("()=>{__j.reglages.panda={bt:1};__j.char_.prendre(G);__j.avancer(20,.05)}")
            await ev("()=>document.getElementById('blac').click()");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.lac.enDefi()}",timeout=60000,polling=200);await ev("()=>{__j.lac.arreter();__j.avancer(10,.05)}")
            V=await centre('#tvol');g=await centre('#tped .g');m=await centre('#tped .m');f=await centre('#tped .f')
            ok(n+' : le volant pis les pédales sont là, les vieilles flèches parties',V[2]>120 and g[2]>60 and await ev("()=>['#pg','#pd','#pf','#pv'].every(s=>getComputedStyle(document.querySelector(s)).display==='none')"),[V,g])
            await T('touchStart',[(1,g[0],g[1])]);await ev("()=>__j.avancer(30,.05)");r=await ev("()=>[__j.char_.vitesse(),__j.tact.etat.gaz,__j.char_.tableau().manuelle]");ok(n+' : le pouce droit donne du gaz, en automatique même si le char est réglé manuel',r[0]>4 and r[1]==1 and not r[2],r)
            await T('touchStart',[(1,g[0],g[1]),(2,V[0],V[1])]);await T('touchMove',[(1,g[0],g[1]),(2,V[0]-45,V[1])]);a=await ev("()=>[...'x'].map(()=>[__j.tact.etat.dir,__j.tact.etat.gaz,__j.tact.etat.main])[0]");ok(n+' : deux pouces, à gauche en gardant le gaz',a[0]>.6 and a[1]==1 and not a[2],a)
            # le pouce droit monte sur le frein à bras sans lâcher
            await T('touchMove',[(1,m[0],m[1]),(2,V[0]-45,V[1])]);a=await ev("()=>[__j.tact.etat.dir,__j.tact.etat.gaz,__j.tact.etat.main]");ok(n+' : volant, gaz pis frein à bras en même temps',a[0]>.6 and a[1]==1 and a[2],a)
            r=await ev("()=>{let mx=0;for(let i=0;i<26;i++){__j.avancer(1,.05);mx=Math.max(mx,Math.abs(__j.char_.derive().beta))}__j.montrer();return[mx,__j.char_.derive().actif]}");ok(n+' : le char part en drift',r[0]>.25,r);await p.screenshot(path=f'/tmp/tt_{n}_char.jpg',type='jpeg',quality=84)
            await T('touchMove',[(1,g[0],g[1]),(2,V[0]-45,V[1])]);a=await ev("()=>[__j.tact.etat.gaz,__j.tact.etat.main]");ok(n+' : il redescend, le frein à bras lâche',a[0]==1 and not a[1],a)
            await T('touchMove',[(1,f[0],f[1]),(2,V[0],V[1])]);a=await ev("()=>[__j.tact.etat.gaz,__j.tact.etat.frein]");ok(n+' : il glisse sur le frein',a[0]==0 and a[1]==1,a)
            await T('touchEnd',[]);a=await ev("()=>{__j.avancer(3,.05);return[__j.tact.etat.gaz,__j.tact.etat.frein,__j.tact.etat.dir,__j.tact.etat.main]}");ok(n+' : tout lâché, tout revient',a==[0,0,0,False],a)
            await ev("()=>{__j.char_.debarquer();__j.avancer(4,.05)}");ok(n+' : à pied, les pédales s’en vont',await ev("()=>getComputedStyle(document.getElementById('tped')).display==='none'"))
            # la voiturette
            await ev("()=>__j.allerGolf()");await ev("()=>{const G=__j.golf,J=G.etat;__j.avancer(5,.05);J.av={x:0,z:0,y:0};J.b.x=2;J.b.z=110;J.e='repos';J.pause=0;J.coups=1;__j.avancer(6,.05)}");g=await centre('#tped .g');await T('touchStart',[(1,g[0],g[1])]);r=await ev("()=>{__j.avancer(50,.05);__j.montrer();return[__j.golf.etat.e,__j.golf.etat.k?.v]}");await T('touchEnd',[]);ok(n+' : la voiturette avance au doigt',r[0]=='kart' and r[1]>4,r);await p.screenshot(path=f'/tmp/tt_{n}_golf.jpg',type='jpeg',quality=84)
            await ev("()=>{document.querySelector('#golf .q').click();__j.avancer(5,.05)}")
            # le kayak devant le party
            await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.bord.la()&&!!__j.bord.manon?.perso}",timeout=90000,polling=300);await ev("()=>{__j.bord.pagaye.partir({});__j.avancer(10,.05)}")
            j=await centre('#joy');ok(n+' : la bulle est là en kayak',j[2]>90 and await ev("()=>getComputedStyle(document.getElementById('pg')).display==='none'"),j)
            await T('touchStart',[(1,j[0],j[1])]);await T('touchMove',[(1,j[0],j[1]-52)]);r=await ev("()=>{const a=__j.bord.pagaye.etat();__j.avancer(50,.05);const b=__j.bord.pagaye.etat();return[b.v,Math.hypot(b.x-a.x,b.z-a.z),b.cap-a.cap]}");ok(n+' : bulle en haut, on rame tout droit',r[0]>2 and abs(r[2])<.15,r)
            await T('touchMove',[(1,j[0]-46,j[1]-20)]);r=await ev("()=>{const a=__j.bord.pagaye.etat();__j.avancer(24,.05);const b=__j.bord.pagaye.etat();__j.montrer();return[b.cap-a.cap,b.v]}");ok(n+' : bulle à gauche, on tourne à gauche en avançant',math.sin(r[0])>.3 or r[0]>.4,r);await p.screenshot(path=f'/tmp/tt_{n}_kay.jpg',type='jpeg',quality=84)
            await T('touchMove',[(1,j[0],j[1]+52)]);r=await ev("()=>{__j.avancer(50,.05);return __j.bord.pagaye.etat().v}");ok(n+' : bulle en bas, on freine',r<.4,r);await T('touchEnd',[])
            await ev("()=>{__j.bord.pagaye.sortirDe(true);__j.avancer(4,.05);__j.retourMaison();__j.rame.partir('balade')}");await p.wait_for_timeout(900);await ev("()=>__j.avancer(20,.05)")
            j=await centre('#joy');await T('touchStart',[(1,j[0],j[1])]);await T('touchMove',[(1,j[0]+18,j[1]-50)]);r=await ev("()=>{const a=__j.rame.etat();__j.avancer(50,.05);const b=__j.rame.etat();__j.montrer();return[a.v,b.v,b.cap-a.cap]}");ok(n+' : la descente en kayak, à la bulle',r[1]>2,r);await p.screenshot(path=f'/tmp/tt_{n}_ray.jpg',type='jpeg',quality=84);await T('touchEnd',[]);await ev("()=>__j.rame.sortir()")
            ok(n+' : aucune erreur',not err,err[:3]);await b.close()
        print(sum(B),'/',len(B))
asyncio.run(main())

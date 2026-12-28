exec(open('/home/claude/drift/L.py').read())
# le guide du vrai télescope : les chiffres, le jour, la nuit, le viseur du téléphone
import http.server as hs,functools,threading
B=[]
def ok(n,c,i=''): B.append(bool(c));print(('  ok  ' if c else 'ÉCHEC ')+n+('' if c else ' → '+str(i)[:400]),flush=True)
async def main():
    async with async_playwright() as pw:
        H=functools.partial(hs.SimpleHTTPRequestHandler,directory=os.environ.get('JEU','/home/claude/drift'));sv=hs.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=sv.serve_forever,daemon=True).start()
        b=await pw.chromium.launch();E=[];PERM=['accelerometer','gyroscope','magnetometer']
        async def page(w,h,quand,tel=False):
            c=await b.new_context(viewport={'width':w,'height':h},has_touch=tel,is_mobile=tel,timezone_id='America/Toronto',device_scale_factor=1,permissions=PERM);p=await c.new_page();p.on('pageerror',lambda e:E.append(str(e)[:300]));await p.clock.install(time=quand);await p.goto(f'http://127.0.0.1:{sv.server_port}/jeu-essai/telescope.html');await p.wait_for_function("()=>window.__t&&__t.L.length>20",timeout=20000);await p.clock.run_for(2500);return p
        # le soir du 28 décembre 2026, 19 h 30 : comparé à ephem (autre calcul)
        p=await page(1200,1000,'2026-12-29T00:30:00Z')
        import ephem,math;o=ephem.Observer();o.lat='47';o.lon='-71.2';o.elevation=200;o.pressure=0;o.date='2026/12/29 00:30:00'
        pire=0
        for i,n in(('lune','Moon'),('ven','Venus'),('jup','Jupiter'),('sat','Saturn'),('mar','Mars'),('ura','Uranus'),('nep','Neptune')):
            v=await p.evaluate("([i,t])=>{const p=__t.place(i,t);return[p.alt,p.az,p.d.ra,p.d.dec,p.j.ra,p.j.dec]}",[i,'2026-12-29T00:30:00Z']);q=getattr(ephem,n)(o);al=math.degrees(q.alt)
            if al>10:o2=o;d=max(abs(v[0]-al),abs((v[1]-math.degrees(q.az)+180)%360-180)*math.cos(math.radians(al)));pire=max(pire,d);print('   ',n,'guide',round(v[0],2),round(v[1],2),'ephem',round(al,2),round(math.degrees(q.az),2))
        ok('pareil à un autre calcul, à 3 centièmes de degré près',pire<.035,pire)
        ok('étoile : Capella à la bonne place',await p.evaluate("()=>{const q=__t.L.find(a=>/Capella/.test(a.n));const p=__t.place(q.id,'2026-12-29T00:30:00Z');return[p.alt,p.az]}"))
        c=ephem.star('Capella');c.compute(o);v=await p.evaluate("()=>{const q=__t.L.find(a=>/Capella/.test(a.n));const p=__t.place(q.id,'2026-12-29T00:30:00Z');return[p.alt,p.az]}");ok('Capella pareille à ephem',abs(v[0]-math.degrees(c.alt))<.04 and abs(v[1]-math.degrees(c.az))<.06,(v,math.degrees(c.alt),math.degrees(c.az)))
        T=await p.evaluate("()=>document.body.innerText");ok('Saturne : direction, hauteur, coordonnées',all(x in T for x in('Saturne','Direction','Hauteur','AD (RA)','JNow')) and '39,' in T,T[:900])
        await p.screenshot(path='/tmp/im/tl_ordi.png',full_page=True)
        await p.evaluate("()=>document.getElementById('mode').click()");await p.screenshot(path='/tmp/im/tl_jour.png')
        # le jour : rien
        p2=await page(390,844,'2026-12-28T19:00:00Z',True);T=await p2.evaluate("()=>document.body.innerText");ok('le jour : aucune direction donnée','Le soleil est levé' in T and 'AD (RA)' not in T and not await p2.evaluate("()=>document.querySelector('.liste')"),T[:500]);await p2.screenshot(path='/tmp/im/tl_soleil.png')
        await p2.evaluate("()=>[...document.querySelectorAll('button')].find(b=>/Préparer/.test(b.textContent)).click()");await p2.clock.run_for(1500);T=await p2.evaluate("()=>document.body.innerText");ok('préparer ma soirée : une prévision, bien dite','Prévision pour' in T and 'AD (RA)' in T,T[:700]);await p2.screenshot(path='/tmp/im/tl_prev.png',full_page=True)
        ok('pas plus large que le téléphone',await p2.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"),await p2.evaluate("()=>document.documentElement.scrollWidth"))
        # l'aube
        p3=await page(390,844,'2026-12-29T12:10:00Z',True);T=await p3.evaluate("()=>document.body.innerText");ok('avant le lever : avertit d’arrêter','Arrête avant' in T,T[:400])
        # le viseur du téléphone
        p4=await page(390,844,'2026-12-29T00:30:00Z',True)
        ok('viseur : le haut du téléphone',await p4.evaluate("()=>{const a=__t.versOu(0,30),b=__t.versOu(270,45),c=__t.versOu(180,10);return Math.abs(a.alt-30)<.01&&(a.az<.01||a.az>359.9)&&Math.abs(b.az-90)<.01&&Math.abs(b.alt-45)<.01&&Math.abs(c.az-180)<.01}"))
        await p4.tap('#viseur button');await p4.clock.run_for(1500);print('   viseur :',(await p4.evaluate("()=>document.getElementById('viseur').innerText"))[:160])
        r=await p4.evaluate("""()=>{const t=new Date(),et=__t.L.find(q=>/Capella/.test(q.n)),a=__t.place(et.id,t),s=__t.place('sat',t);/* le téléphone est décalé de 63° pis de 4° : le calage doit l’enlever */const tel=p=>({alpha:((-(p.az+63))%360+720)%360,beta:p.alt-4,gamma:0});for(let i=0;i<60;i++)__t.bouge(tel(a));document.getElementById('vsur').value=et.id;[...document.querySelectorAll('#viseur button')].find(b=>/C’est ça/.test(b.textContent)).click();const mi={az:s.az-5.3,alt:s.alt+2.1};for(let i=0;i<60;i++)__t.bouge(tel(mi));return[document.getElementById('vdit').textContent]}""");await p4.clock.run_for(400)
        f=await p4.evaluate("()=>[...document.querySelectorAll('#fleche span')].map(e=>e.textContent)");ok('viseur : dit 5,3° à droite pis 2,1° plus bas',f[0].startswith('5,') and 'droite' in f[0] and f[1].startswith('descends de 2,'),(r,f));await p4.evaluate("()=>document.getElementById('viseur').scrollIntoView()");await p4.screenshot(path='/tmp/im/tl_vis.png')
        # les vrais modèles
        for i,(w,h,tel) in enumerate(((1200,1000,False),(390,844,True))):
            p5=await page(w,h,'2026-12-29T00:30:00Z',tel);await p5.evaluate("()=>__t.prendre('sat')");await p5.select_option('#mien select','70x700');T=await p5.evaluate("()=>document.getElementById('mien').innerText");ok('70/700 : 35 et 70 fois','grossit 35 fois' in T and 'grossit 70 fois' in T and '140 fois' in T,T[:500])
            await p5.select_option('#mien select[aria-label="Comparer avec"]','c200');await p5.wait_for_timeout(300);T=await p5.evaluate("()=>document.getElementById('mien').innerText");ok('comparé au 200 mm','120×' in T and '70×' in T,T[:700]);await (await p5.query_selector('#mien')).screenshot(path=f'/tmp/im/tl_mien{i}.png')
            if not tel:
                await p5.evaluate("()=>__t.prendre('jup')");await p5.evaluate("()=>__t.aller(Date.parse('2026-12-29T05:00:00Z'))");await p5.evaluate("()=>__t.prendre('jup')");await p5.wait_for_timeout(200);await (await p5.query_selector('#mien')).screenshot(path='/tmp/im/tl_jup.png')
                await p5.evaluate("()=>__t.prendre('lune')");await p5.wait_for_timeout(900);await (await p5.query_selector('#mien')).screenshot(path='/tmp/im/tl_lune.png')
                await p5.evaluate("()=>__t.prendre('M51')");T=await p5.evaluate("()=>document.getElementById('mien').innerText");ok('trop pâle pour 70 mm','Trop pâle pour 70 mm' in T,T[-500:])
                await p5.select_option('#mien select','moi');await p5.fill('#mien input >> nth=0','60');await p5.keyboard.press('Tab');await p5.wait_for_timeout(100);await p5.fill('#mien input >> nth=1','900');await p5.keyboard.press('Tab');T=await p5.evaluate("()=>document.getElementById('mien').innerText");ok('mes chiffres à moi : 60/900','grossit 90 fois' in T and '120 fois' in T,T[:500])
                n=await p5.evaluate("async()=>{const m=await import('/jeu-essai/modeles.js?v=2612280323');return[m.MODELES.length,new Set(m.MODELES.map(a=>a.id)).size,m.MODELES.every(a=>a.D>20&&a.F>100&&(a.p==='photo'||a.o.length))]}");print('   modèles :',n);ok('liste en ordre',n[0]==n[1] and n[2])
            else: ok('téléphone : rien qui dépasse',await p5.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"),await p5.evaluate("()=>document.documentElement.scrollWidth"))
        ok('aucune erreur',not E,E[:3]);print('%d / %d'%(sum(B),len(B)));await b.close()
jouer(main)

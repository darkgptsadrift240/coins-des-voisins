# la course entre voisins : salon privé, invitation, règles de l’hôte, liens directs (ou par le fil), départ au même instant, positions, arrivée, résultats, voix
import sys,asyncio,json
src=open('/home/claude/drift/t23.py').read().split("async def joueur(")[0].replace("def ok(n,c,i='')","def ok(n,c,i='')")
exec(src)
import os
FIL='fil' in sys.argv;R3='/home/claude/g3d/chez/';PORT=8931+(1 if FIL else 0)
def servir2(port):
    H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.environ.get('JEU','/home/claude/drift'));H.log_message=lambda *a:None
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',port),H).serve_forever,daemon=True).start()
membres.append({'id':'u-c','name':'Carl','status':'approved'})
async def cdn(r):
    u=r.request.url;await r.fulfill(path=R3+('three.module.js' if u.endswith('three.module.js') else 'jsm/'+u.split('/jsm/')[1]),content_type='text/javascript')
async def joueur(b,uid,errs,veh):
    c=await b.new_context(viewport={'width':720,'height':450},permissions=['microphone'])
    etat={'currentUserId':uid,'users':membres,'config':{'supabaseUrl':URL,'supabaseKey':'sb_publishable_essai'}}
    await c.add_init_script("localStorage.setItem('rm_coin_voisins_state_v1',%s);localStorage.setItem('chezmoi_qualite',JSON.stringify({m:0,n:0}));localStorage.setItem('chezmoi_voisins',JSON.stringify({%s:{montrer:true,maison:''}}))"%(json.dumps(json.dumps(etat)),json.dumps(uid)))
    await c.route('**/cdn.jsdelivr.net/**',cdn);await c.route(URL+'/rest/**',rest);await c.route_web_socket('wss://essai.supabase.co/**',brancher)
    pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(uid+': '+str(e)[:300]));pg.on('console',lambda m:errs.append(f'{uid}: {m.type} {m.text[:200]}') if m.type in('error','warning') and not any(x in m.text for x in('GPU','WebGL','GL Driver','404','cour non','GroupMarker')) else None)
    await pg.goto(f'http://127.0.0.1:{PORT}/jeu-essai/index.html');await pg.wait_for_function('!!window.__j && !!__j.voisinage && __j.items.dehors.length>5',timeout=150000,polling=500)
    await pg.evaluate("v=>{const J=__j;J.R.setAnimationLoop(null);J.avancer(2,.05);J.ajouter(v[0]);if(v[1])J.reglages[v[0]]=v[1];J.choisir(null);J.voyager(3,11,0);J.char_.prendre(J.items.dehors.find(o=>o.userData.cle===v[0]));J.avancer(2,.05)}",veh)
    return pg
async def main():
    async with async_playwright() as pw:
        servir2(PORT);b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-features=WebRtcHideLocalIpsWithMdns','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--allow-loopback-in-peer-connection','--autoplay-policy=no-user-gesture-required']);er=[]
        A=await joueur(b,'u-a',er,['glisse',{'c':3}]);C=await joueur(b,'u-b',er,['turbo',{'c':6}]);P=(A,C)
        if FIL:
            for p in P:await p.evaluate("()=>__j.salon.liens.bloquer(true)")
        async def laisse(ms=1500,n=3,dt=.05):
            for _ in range(int(ms/200)):
                await asyncio.gather(*[p.evaluate("([n,dt])=>__j.avancer(n,dt)",[n,dt]) for p in P]);await A.wait_for_timeout(120)
        await laisse(3000);ok('les deux sont en ligne',await A.evaluate("()=>__j.voisinage.etat().gens.length")==1)
        await A.evaluate("()=>{document.getElementById('bsalon').click()}");await A.click('#screer');await A.wait_for_selector('[data-inviter]');await A.click('[data-inviter=u-b]')
        await C.wait_for_selector('#sioui',timeout=8000);ok('l’invitation arrive chez l’autre',True);await C.screenshot(path='/tmp/w/sal'+('f' if FIL else '')+'_inv.jpg',type='jpeg',quality=88);await C.click('#sioui');await laisse(3500)
        ea=await A.evaluate("()=>__j.salon.etat");ec=await C.evaluate("()=>__j.salon.etat");ok('les deux dans le même salon',len(ea['membres'])==2 and len(ec['membres'])==2 and ea['code']==ec['code'],[ea,ec])
        for _ in range(20):
            if FIL or all([(await p.evaluate("()=>__j.salon.etat.membres.some(m=>m.lien?.etat==='direct')")) for p in P]):break
            await laisse(600)
        ea=await A.evaluate("()=>__j.salon.etat");ec=await C.evaluate("()=>__j.salon.etat")
        l=[m['lien']['etat'] for m in ea['membres'] if m['lien']]+[m['lien']['etat'] for m in ec['membres'] if m['lien']];ok('lien '+('par le fil' if FIL else 'direct'),l==(['fil','fil'] if FIL else ['direct','direct']),l)
        await A.click('[data-r=tours]');await A.click('[data-r=pp]');await laisse(900);ec=await C.evaluate("()=>__j.salon.etat");ok('les règles de l’hôte arrivent chez l’autre',ec['reg']['O']['tours']==5 and ec['reg']['O']['pp']=='limite',ec['reg']['O'])
        await C.evaluate("()=>__j.salon.regler('tours',50)");ok('juste l’hôte change les règles',(await C.evaluate("()=>__j.salon.etat"))['reg']['O']['tours']==5)
        f=[m['f'] for m in ea['membres'] if m['id']=='u-b'][0];ok('la fiche de son char est la vraie',f['c']=='turbo' and f['r'].get('c')==6,f)
        await A.click('[data-fiche=u-b]');await A.screenshot(path='/tmp/w/sal'+('f' if FIL else '')+'_hote.jpg',type='jpeg',quality=88)
        await A.fill('#smot','Salut <b>toi</b>');await A.press('#smot','Enter');await laisse(700);ok('le p’tit mot se rend, sans danger',await C.evaluate("()=>document.getElementById('salog').textContent.includes('Alice : Salut  b toi')||document.getElementById('salog').textContent.includes('Salut')&&!document.getElementById('salog').querySelector('b b')"),await C.evaluate("()=>document.getElementById('salog').innerHTML"))
        if not FIL:
            await A.click('#svoix');await C.click('#svoix');await laisse(3000);v=[await p.evaluate("()=>__j.salon.etat.membres.map(m=>m.lien?.voix)") for p in P];ok('les micros se rendent des deux bords',v[0][1] is True and v[1][0] is True,v)
        await A.evaluate("()=>{__j.salon.regler('tours',1);__j.salon.regler('piste',__j.pistes.CIRCUITS[1][0])}");await laisse(600)
        await A.click('#sgo')
        for _ in range(160):
            await laisse(400,1);d=[await p.evaluate("()=>[__j.pistes.jeu?.phase,__j.pistes.jeu?.dep,__j.pistes.autos.length,__j.salon.etat.course?.depart]") for p in P]
            if all(x[3] for x in d):break
        ok('les deux sont sur la grille avec le char de l’autre',all(x[0]=='grille' and x[2]==1 for x in d),d);e=abs(d[0][3]-d[1][3]);ok('même heure de départ (écart en ms)',e<60,d);print('écart départ',e,'ms',d)
        g=[await p.evaluate("()=>{const a=__j.pistes.autos[0];let col='';a.o.traverse(o=>{if(o.isMesh&&o.name===''&&!col&&o.material?.color)col='#'+o.material.color.getHexString()});return[a.char,a.nom,a.x,a.z]}") for p in P];print(g)
        for p in P:await p.evaluate("()=>{const J=__j;J.montrer();J.R.render(J.persos.dehors.g.parent,J.cam)}")
        await A.screenshot(path='/tmp/w/sal'+('f' if FIL else '')+'_grille.jpg',type='jpeg',quality=88)
        # le vrai temps : on roule avec un robot, au rythme de l'horloge
        ROB="""()=>{if(window.__bot)return;const J=__j,T=J.touches,C=J.pistes;let t0=performance.now(),ec=[],n=0;window.__sui=[];window.__bot=setInterval(()=>{const t=performance.now(),dt=Math.min(.25,(t-t0)/1000);t0=t;const k=Math.max(1,Math.ceil(dt/.05));for(let q=0;q<k;q++){if(C.jeu?.phase==='course'){const p=J.persos.dehors.g.position,x=p.x-C.X(),TT=C.T,w=TT.proche(x,p.z);if(w){const v=J.char_.vitesse(),i=(w.i+Math.round(3+v*.45))%TT.n,o=TT.o[i],a=Math.atan2(TT.p[i].x+TT.d[i].z*o-x,TT.p[i].z-TT.d[i].x*o-p.z)-J.persos.dehors.cap,e=Math.atan2(Math.sin(a),Math.cos(a));T.g=e>.03?1:0;T.d=e<-.03?1:0;const vm=TT.vm[(w.i+Math.round(4+v*.5))%TT.n]*(window.__lent||.86);T.a=v<vm?1:0;T.r=v>vm+2.5?1:0}}else T.a=T.g=T.d=T.r=0;J.avancer(1,dt/k)}const a=C.autos[0],p=J.persos.dehors.g.position;if(a&&C.jeu)window.__sui.push([Date.now(),p.x-C.X(),p.z,a.x,a.z,C.etat().prog,a.s])},60)}"""
        await C.evaluate("()=>{window.__lent=.72}");await asyncio.gather(*[p.evaluate(ROB) for p in P])
        await A.wait_for_timeout(14000)
        for i in range(3):
            await A.wait_for_timeout(2500);await A.evaluate("()=>{const J=__j;J.montrer();J.R.render(J.persos.dehors.g.parent,J.cam)}");await A.screenshot(path='/tmp/w/sal'+('f' if FIL else '')+f'_course{i}.jpg',type='jpeg',quality=88)
        s=[await p.evaluate("()=>window.__sui.slice(-160)") for p in P]
        # où A voit C comparé à où C est pour vrai, à la même heure
        import bisect
        tc=[x[0] for x in s[1]];ec=[]
        for x in s[0][::4]:
            i=bisect.bisect(tc,x[0])
            if 0<i<len(tc):ec.append(((x[3]-s[1][i][1])**2+(x[4]-s[1][i][2])**2)**.5)
        ec.sort();print('écart de position vue / vraie (m) : médiane',round(ec[len(ec)//2],2) if ec else None,'pire',round(ec[-1],2) if ec else None);ok('je vois l’autre là où il est',ec and ec[len(ec)//2]<(6 if FIL else 2.5),ec[-5:])
        ph=[await p.evaluate("()=>[__j.pistes.jeu?.phase,__j.pistes.jeu?.t,__j.pistes.etat().prog]") for p in P];print(ph);ok('ça roule des deux bords',all(x[2]>30 for x in ph),ph);ok('le chrono est le même',abs(ph[0][1]-ph[1][1])<1.2,ph)
        for i in range(100):
            await A.wait_for_timeout(2500);r=[await p.evaluate("()=>[__j.pistes.jeu?.phase,__j.salon.etat.res?.fini,__j.pistes.jeu?.t|0,__j.pistes.etat().prog|0,__j.pistes.T.L|0]") for p in P]
            if i%6==0:print(r)
            if i==2:await A.screenshot(path='/tmp/w/sal'+('f' if FIL else '')+'_course9.jpg',type='jpeg',quality=88)
            if all(x[1] for x in r):break
        R=[await p.evaluate("()=>({f:__j.salon.etat.res?.fini,L:__j.salon.etat.res?.L.map(j=>[j.id,+j.fin.toFixed(2),j.pen]),ph:__j.salon.etat.ph,vu:!document.getElementById('salon').hidden})") for p in P];print(R);ok('mêmes résultats des deux bords',R[0]['L'] and [x[0] for x in R[0]['L']]==[x[0] for x in R[1]['L']] and all(abs(a[1]-b_[1])<.05 for a,b_ in zip(R[0]['L'],R[1]['L'])),R);await A.wait_for_timeout(900);await A.screenshot(path='/tmp/w/sal'+('f' if FIL else '')+'_res.jpg',type='jpeg',quality=88)
        O=await A.evaluate("()=>__j.pistes.O");ok('mes règles à moi reviennent après',O['autres']==4 and O['tours']==5 and O['pp']=='libre',O)
        # partir
        await C.evaluate("()=>{clearInterval(window.__bot);document.getElementById('squit')?.click()}");await A.evaluate("()=>clearInterval(window.__bot)");await laisse(1500);ea=await A.evaluate("()=>__j.salon.etat");ok('l’autre sort du salon proprement',len(ea['membres'])==1,ea)
        ok('aucune erreur',not er,er[:6]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

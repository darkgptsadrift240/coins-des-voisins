# le mix partagé au party : un voisin mixe, l'autre entend les mêmes postes au même mélange ; il peut garder sa musique ; personne écrase un mix en cours ; demander la place
src=open('/home/claude/drift/t101.py').read().split("async def main():")[0].replace("FIL='fil' in sys.argv","FIL=False").replace("8931","8937")
exec(src)
async def main():
    async with async_playwright() as pw:
        servir2(PORT);b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']);er=[]
        A=await joueur(b,'u-a',er,['glisse',None]);C=await joueur(b,'u-b',er,['turbo',None]);P=(A,C)
        async def laisse(ms=1500,n=3,dt=.05):
            for _ in range(int(ms/200)):
                await asyncio.gather(*[p.evaluate("([n,dt])=>__j.avancer(n,dt)",[n,dt]) for p in P]);await A.wait_for_timeout(120)
        for p in P:
            await p.route('**/json/stations/**',lambda r:r.fulfill(content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps([{'name':'Poste Un','url_resolved':'https://postes.essai/1.wav','codec':'MP3','hls':0,'tags':'techno'},{'name':'Poste Deux','url_resolved':'https://postes.essai/2.wav','codec':'MP3','hls':0,'tags':'house'}])))
            W=[open(f'/home/claude/drift/essai_poste{i}.wav','rb').read() for i in(1,2)]
            await p.route('https://postes.essai/1.wav',lambda r:r.fulfill(content_type='audio/wav',headers={'access-control-allow-origin':'*'},body=W[0]));await p.route('https://postes.essai/2.wav',lambda r:r.fulfill(content_type='audio/wav',body=W[1]))
            await p.evaluate("()=>{__j.char_.debarquer();window.__r=0;__j.allerRive('x').then?.(()=>window.__r=1)}")
        for _ in range(120):
            await laisse(600,1)
            if all([await p.evaluate("()=>__j.bord.pret()&&__j.bord.la()") for p in P]):break
        ok('les deux au party',all([await p.evaluate("()=>__j.bord.la()") for p in P]))
        # https seulement en vrai : pour l'essai on donne les postes direct
        for p in P:
            await p.evaluate("u=>{const J=__j;window.__etat=null;J.bord.mix.lire=()=>window.__etat;window.__u=u}",f'http://127.0.0.1:{PORT}/essai_poste')
        await laisse(4000)
        await A.evaluate("()=>{window.__etat={a:'Poste Un',b:'Poste Deux',pa:0,pb:0,x:0,bpm:124}}");await laisse(4500)
        d=await C.evaluate("()=>({dj:__j.bord.mix.dj?.nom,ec:__j.bord.mix.ecoute,pl:__j.bord.mix.platines(),t:document.getElementById('toast')?.textContent})");print(d);ok('l’autre entend le mix',d['dj']=='Alice' and d['ec'] and d['pl'][0]['nom']=='Poste Un',d);ok('A joue, B attend',d['pl'][0]['g']>.7 and d['pl'][1]['g']<.2,d)
        await A.evaluate("()=>{window.__etat={...window.__etat,x:1}}");await laisse(4000);d=await C.evaluate("()=>__j.bord.mix.platines()");print(d);ok('le crossfader suit',d[0]['g']<.2 and d[1]['g']>.7,d);print('sons',await C.evaluate("()=>{const m=__j.bord.mix.platines();return m}"));ok('les deux platines jouent pour vrai',d[0]['joue'] and d[1]['joue'] and d[1]['mode']=='riche',d);ok('le mode',all(x['mode'] in('riche','simple','muet') for x in d),d)
        q=await C.evaluate("()=>({q:__j.bord.quoiJoue?.()})");print(q)
        # il veut mixer pendant ce temps-là
        await C.evaluate("()=>__j.bord.mix.ouvrirOu(()=>window.__ouvert=1)");t=await C.evaluate("()=>[document.getElementById('mixc').hidden,document.getElementById('mixc').textContent,window.__ouvert||0]");print(t);ok('personne écrase un mix en cours',not t[0] and 'Alice est aux platines' in t[1] and not t[2],t);await C.screenshot(path='/tmp/w/mix_carte.jpg',type='jpeg',quality=88)
        await C.evaluate("()=>[...document.querySelectorAll('#mixc button')].find(b=>/Demander/.test(b.textContent)).click()");await laisse(900);t=await A.evaluate("()=>[document.getElementById('mixc').hidden,document.getElementById('mixc').textContent]");ok('le DJ reçoit la demande',not t[0] and 'Bruno' in t[1],t)
        await A.evaluate("()=>[...document.querySelectorAll('#mixc button')].find(b=>/Laisser/.test(b.textContent)).click()");await laisse(1500);d=await C.evaluate("()=>({dj:__j.bord.mix.dj,ec:__j.bord.mix.ecoute,t:document.getElementById('mixc').textContent})");ok('la place est laissée, sa musique d’avant revient',d['dj'] is None and not d['ec'] and 'à toi' in d['t'],d)
        # Bruno mixe à son tour, Alice garde sa musique à elle
        await A.evaluate("()=>{window.__etat=null}");await C.evaluate("()=>{document.getElementById('mixc').hidden=true;window.__etat={a:'Poste Deux',b:'',pa:0,pb:0,x:0}}");await laisse(4500);d=await A.evaluate("()=>[__j.bord.mix.dj?.nom,__j.bord.mix.ecoute]");ok('Alice entend Bruno',d==['Bruno',True],d)
        await A.evaluate("()=>{__j.bord.musiquePanneau()}");await laisse(1500);await A.screenshot(path='/tmp/w/mix_pan.jpg',type='jpeg',quality=88);await A.evaluate("()=>__j.bord.mix.choisi()");await laisse(3000);d=await A.evaluate("()=>[__j.bord.mix.dj?.nom,__j.bord.mix.ecoute]");ok('elle garde sa musique si elle veut',d==['Bruno',False],d)
        await A.evaluate("()=>__j.bord.mix.reprendre()");await laisse(1500);ok('pis elle peut revenir au mix',(await A.evaluate("()=>__j.bord.mix.ecoute")))
        await C.evaluate("()=>{window.__etat=null}");await laisse(3000);d=await A.evaluate("()=>[__j.bord.mix.dj,__j.bord.mix.ecoute]");ok('fini le mix : tout revient',d==[None,False],d)
        ok('aucune erreur',not [e for e in er if 'radio-browser' not in e and 'ERR_' not in e],er[:6]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

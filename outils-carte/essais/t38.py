# le bouton Signaler avec l'image, dans le jeu servi avec le vrai site
exec(open('/home/claude/drift/t.py').read().split("async def main")[0].replace("directory='/home/claude/drift'","directory='/home/claude/complet/coins-des-voisins'"))
import json
async def main():
    async with async_playwright() as pw:
        T=[]
        def ok(t,v,x=''):T.append(bool(v));print('ok' if v else 'ÉCHEC',t,'' if v else x,flush=True)
        b,p=await ouvrir(pw,8886,larg=1000,haut=620);ev=p.evaluate;err=[];p.on('pageerror',lambda e:err.append(str(e)[:300]))
        ok('pas connecté au site : pas de bouton',await ev("()=>!document.getElementById('sg-btn')"))
        await ev("()=>localStorage.setItem('rm_coin_voisins_state_v1',JSON.stringify({currentUserId:'u-essai',users:[{id:'u-essai',name:'Voisin Essai'}]}))");envois=[]
        async def sb(r):
            if r.request.method=='POST':envois.append(json.loads(r.request.post_data))
            await r.fulfill(status=201 if r.request.method=='POST' else 200,content_type='application/json',body='[]',headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'})
        await p.context.route('**/*.supabase.co/**',sb)
        await p.reload();await p.wait_for_function("()=>window.__j&&document.getElementById('sg-btn')",timeout=60000);await p.wait_for_timeout(2500);await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>__j.bord.manon?.perso",timeout=90000);await ev("()=>{const P=__j.persos.dehors;P.g.position.set(2406,0,-1);__j.avancer(20,.05)}")
        await p.click('#sg-btn');await p.wait_for_timeout(500);r=await ev("()=>{const i=document.getElementById('sg-img');return[document.getElementById('sg-photo').hidden,i.src.slice(0,22),i.src.length,i.naturalWidth]}");ok('petite image de l’écran',not r[0] and 1000<r[2]<=4800 and r[3]>90,r);await p.screenshot(path='/tmp/sg.jpg',type='jpeg',quality=88)
        await p.fill('#sg-texte','La table à blé d’Inde flotte dans les airs.');await p.click('[data-sg=envoyer]');await p.wait_for_timeout(900);q=[e for l in envois for e in l if e['id'].startswith('bogue_')];ok('envoyé, avec l’endroit',len(q)==1 and 'bord de l’eau' in q[0]['payload']['ou'] and q[0]['payload']['img'].startswith('data:image/'),[len(q),q and {k:str(v)[:60] for k,v in q[0]['payload'].items()}])
        ok('tient dans la limite prévue (8000)',len(json.dumps(q[0]['payload'],ensure_ascii=False).encode())<8000)
        await p.wait_for_timeout(2500);await p.click('#sg-btn');await p.wait_for_timeout(300);await p.uncheck('#sg-joindre');await p.fill('#sg-texte','Sans image cette fois.');await p.click('[data-sg=envoyer]');await p.wait_for_timeout(900);q=[e for l in envois for e in l if e['id'].startswith('bogue_')];ok('case décochée : pas d’image',len(q)==2 and 'img' not in q[1]['payload'],len(q))
        ok('aucune erreur',not err,err[:3]);print(sum(T),'/',len(T));await b.close()
asyncio.run(main())

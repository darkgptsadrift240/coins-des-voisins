exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64
# la vue satellite : monter, glisser, piquer, se faire déposer, revenir ; la couche de l'administrateur
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'2');IMG='img' in sys.argv;HE=next((a[1:] for a in sys.argv if a[0]=='h'),'jour');QU=int(next((a[1:] for a in sys.argv if a[0]=='q'),'0'))
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8995,prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','{HE}');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:{QU},n:{QU}}}))",larg=1280 if IMG else 640,haut=720 if IMG else 400);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:er.append(m.text[:900]) if m.type=='error' and '404' not in m.text and 'Failed to load' not in m.text else None)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05)}");av=await ev("()=>{const q=__j.persos.dehors.g.position;return[q.x,q.z]}")
        await ev("()=>{__j.ouvrirCiel({h:420})}");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.ciel.on()}",polling=300,timeout=120000)
        async def image(n):
            await ev("()=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;__j.montrer();__j.R.shadowMap.needsUpdate=true;__j.R.render(sc,__j.cam);__j.R.render(sc,__j.cam)}");await p.wait_for_timeout(300);await p.screenshot(path=f'/tmp/ul_ci_{n}_{SA}{HE[0]}.jpg',type='jpeg',quality=92)
        async def vue(n,x,z,h):
            await ev("([x,z,h])=>{__j.ciel.aller(x,z,h);__j.ciel.sauter();__j.avancer(3,.05)}",[x,z,h]);await p.wait_for_timeout(500);await ev("()=>__j.avancer(3,.05)")
            if IMG:await image(n)
        r=await ev("()=>[__j.ciel.on(),document.body.classList.contains('ciel'),!document.getElementById('ciel').hidden,Math.round(__j.cam.position.y)]");ok('de chez nous, je monte dans le ciel',r[0] and r[1] and r[2] and r[3]>5,r)
        await vue('chez',0,0,500);await vue('village',560,-2900,900);await vue('large',400,-2500,3600)
        await ev("()=>{document.querySelector('[data-c=tout]').click();__j.ciel.sauter();__j.avancer(4,.05)}");r=await ev("()=>{const V=__j.cam.position.clone(),X=__j.chemin.X,o=[];for(const[x,z]of[[-4100,-12600],[4100,-12600],[-4100,5300],[4100,5300]]){V.set(X+x,__j.chemin.dy(X+x,z),z).project(__j.cam);o.push([+V.x.toFixed(2),+V.y.toFixed(2),Math.round(__j.chemin.dy(X+x,z))])}return[o,__j.ciel.etat(),__j.cam.position.toArray(),__j.chemin.X,__j.cam.aspect]}");ok('je vois toute la municipalité d’un coup',all(abs(q[0])<=1 and abs(q[1])<=1 for q in r[0]),r)
        if IMG:await image('tout')
        # glisser et zoomer
        await vue('x',0,0,800);await p.mouse.move(300,200);await p.mouse.down();await p.mouse.move(200,200,steps=4);await p.mouse.up();r=await ev("()=>{__j.avancer(20,.05);return __j.ciel.etat()}");ok('glisser déplace la carte',60<r['x']<400,r)
        await p.mouse.wheel(0,-400);r2=await ev("()=>{__j.avancer(40,.05);return __j.ciel.etat().h}");ok('la roulette descend',r2<r['h'],[r['h'],r2])
        # la couche de l'administrateur : invisible pour un visiteur
        r=await ev("()=>[document.querySelector('[data-c=noms]').hidden,document.getElementById('psecret').hidden]");ok('un visiteur voit pas le bouton des vrais noms',r==[True,True],r)
        J=open('/home/claude/osm/admin.json').read()
        async def faux(route):await route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'},body='[{"payload":'+J+'}]')
        await p.route('**/rest/v1/voisins_state?id=eq.bogue_carte_admin*',faux)
        await ev("()=>{localStorage.setItem('rm_coin_voisins_state_v1',JSON.stringify({users:[{id:'u-fred',name:'Essai',status:'approved'}],currentUserId:'u-fred',config:{supabaseUrl:'https://essai.supabase.co',supabaseKey:'k'}}))}")
        r=await ev("()=>{const c=__j.ciel;c.quitter();__j.avancer(3,.05);c.ouvrir({x:1300,z:-1600,h:1500});c.sauter();__j.avancer(3,.05);const b=document.querySelector('[data-c=noms]');const v=!b.hidden;b.click();return v}");await p.wait_for_timeout(900);await ev("()=>__j.avancer(4,.05)");ok('l’administrateur a le bouton des vrais noms',r is True,r)
        await vue('admin1',1300,-1600,1500);await vue('admin2',1000,-1500,6500);await ev("()=>{document.querySelector('[data-c=noms]').click();localStorage.removeItem('rm_coin_voisins_state_v1')}")
        # piquer une place et s'y faire déposer
        await vue('x',560,-2900,500);r=await ev("()=>{__j.ciel.piquer(innerWidth/2+30,innerHeight/2-20);const f=document.querySelector('#ciel .f');return[f.hidden,f.textContent]}");ok('piquer montre la fiche',not r[0] and 'déposer' in r[1],r)
        r=await ev("()=>{const c=__j.ciel.etat().choix;document.querySelector('#ciel .f button').click();__j.avancer(6,.05);const q=__j.persos.dehors.g.position,X=__j.chemin.X;return[__j.ciel.on(),Math.hypot(q.x-X-c.x,q.z-c.z),__j.chemin.permis(q.x,q.z),__j.cam.fov,document.body.classList.contains('ciel'),__j.cam.position.distanceTo(q)]}");ok('je me fais déposer là, debout, caméra normale',not r[0] and r[1]<60 and r[2] and not r[4] and r[5]<30,r)
        # de chez nous, aller-retour
        await ev("([x,z])=>{__j.voyager(x,z,0);__j.avancer(4,.05);__j.ouvrirCiel({h:300})}",av);await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.ciel.on()}",polling=300,timeout=60000);r=await ev("()=>{__j.avancer(10,.05);document.querySelector('[data-c=fin]').click();__j.avancer(4,.05);const q=__j.persos.dehors.g.position;return[q.x,q.z,__j.ciel.on()]}");ok('redescendre me ramène chez nous',abs(r[0]-av[0])<1 and abs(r[1]-av[1])<1 and not r[2],[av,r])
        ok('aucune erreur',not er,er[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

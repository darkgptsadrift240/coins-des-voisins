exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64,json
# le guide au complet dans le jeu : nature, photo, carte à toucher, fiches, si tout lâche, marche dans le bois
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'2');IMG='img' in sys.argv;TEL='tel' in sys.argv;QU=int(next((a[1:] for a in sys.argv if a[0]=='q'),'0'))
CLE=base64.b64encode(open('/home/claude/nature/cle.bin','rb').read()).decode();CA=json.load(open('/home/claude/osm/plan.json'))['crise']
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8997 if TEL else 8996,prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:{QU},n:{QU}}}))",larg=390 if TEL else 1280 if IMG else 900,haut=844 if TEL else 720 if IMG else 600);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:er.append(m.text[:600]) if m.type=='error' and '404' not in m.text and 'Failed to load' not in m.text and 'ERR_' not in m.text else None)
        async def photo(n,rendu=False):
            if not IMG:return
            if rendu:await ev("()=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;__j.montrer();__j.R.shadowMap.needsUpdate=true;__j.R.render(sc,__j.cam);__j.R.render(sc,__j.cam)}")
            await p.wait_for_timeout(350);await p.screenshot(path=f'/tmp/ul_gu_{n}_{SA}{"t" if TEL else ""}.jpg',type='jpeg',quality=92)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05)}")
        VITE='vite' in sys.argv
        # un visiteur
        await ev("()=>__j.guideN.ouvrir('nature')");await p.wait_for_selector('#guide .es',timeout=30000);r=await ev("()=>[document.querySelectorAll('#guide .on[role=tablist] button').length,document.querySelectorAll('#guide .es').length,document.querySelector('#guide h2').textContent]");ok('un visiteur a la nature, la carte, la photo et le carnet, rien de plus',r[0]==4 and r[1]>40,r);await photo('nature')
        await ev("()=>__j.guideN.ouvrir('carte')");await p.wait_for_selector('#guide .ca canvas',timeout=30000);await p.wait_for_timeout(2500);r=await ev("()=>document.querySelector('#guide').textContent.match(/Relais|Base|Dernier recours|Coin isolé/g)");ok('la carte publique montre rien de l’administrateur',r is None,r)
        bx=await ev("()=>{const r=document.querySelector('#guide .ca').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}");await p.mouse.click(bx[0]+20,bx[1]+30);await p.wait_for_selector('#guide .fp',timeout=8000);r=await ev("()=>document.querySelector('#guide .fp').textContent");ok('toucher la carte dit le milieu et les espèces','espèces' in r and 'altitude' in r,r[:200]);await photo('touche')
        # une espèce, pis revenir à la place
        await ev("()=>{const d=document.querySelector('#guide .fp details');d.open=true;d.querySelector('button').click()}");await p.wait_for_timeout(500);r=await ev("()=>document.querySelector('#guide h2').textContent");await ev("()=>document.querySelector('#guide main button').click()");await p.wait_for_selector('#guide .fp',timeout=20000);ok('d’une espèce, retour à la même place',len(r)>3,r)
        # la photo
        await ev("()=>__j.guideN.ouvrir('photo')");await p.wait_for_selector('#guide input[type=file]',state='attached');
        t0=time.time() if 'time' in globals() else 0
        r=await p.evaluate("""async s=>{const g=await import('./guide.js'),i=new Image;i.src=s;await i.decode();const o=await g.analyser('./','oiseaux',i);return o.slice(0,3).map(x=>[x.latin,x.en,+x.p.toFixed(3)])}""",'data:image/jpeg;base64,'+base64.b64encode(open('/tmp/oiseau.jpg','rb').read()).decode());ok('la photo d’oiseau est reconnue sur l’appareil',r[0][2]>.3,r)
        # l'administrateur, avec la clé gardée sur l'appareil
        await ev("c=>{localStorage.setItem('guide_cle',c);localStorage.setItem('rm_coin_voisins_state_v1',JSON.stringify({users:[{id:'u-fred',name:'Essai',status:'approved'}],currentUserId:'u-fred',config:{supabaseUrl:'https://essai.supabase.co',supabaseKey:'k'}}))}",CLE)
        await ev("()=>__j.guideN.ouvrir('crise')");await p.wait_for_selector('#guide .li .es',timeout=30000);await p.wait_for_timeout(1500);r=await ev("()=>[document.querySelectorAll('#guide .li .es').length,document.querySelectorAll('#guide details').length]");ok('« si tout lâche » : 13 places, 8 cas',r[0]==13 and r[1]==8,r);await photo('crise')
        await ev("()=>document.querySelectorAll('#guide .li .es')[5].click()");await p.wait_for_selector('#guide .fp');await p.wait_for_timeout(600);r=await ev("()=>[...document.querySelectorAll('#guide .fp h3')].map(h=>h.textContent)");ok('la fiche dit pourquoi, contre, l’autre, comment, haltes, arriver, espèces',all(any(q in h for h in r) for q in['Pourquoi ici','joue contre','pas l’autre','s’y rendre','Haltes','arrivant','vit ici']),r);await photo('fiche')
        await ev("()=>{document.querySelector('#guide .fp').scrollTop=620}");await photo('fiche2');await ev("()=>{document.querySelector('#guide .fp').scrollTop=1350}");await photo('fiche3')
        await ev("()=>{for(const v of['nature','carte','sorties','survie','crise'])__j.guideN.ouvrir(v)}");await p.wait_for_timeout(4000);r=await ev("()=>[document.querySelectorAll('#guide h2').length,document.querySelectorAll('#guide .li .es').length]");ok('cinq clics vite : la page se dessine une fois, pas deux fois',r==[1,13],r)
        for v,t in(('carte','Relais'),('sorties','Distance'),('survie','priorités')):
            await ev("v=>__j.guideN.ouvrir(v)",v);await p.wait_for_timeout(1800);r=await ev("()=>document.querySelector('#guide main').textContent");ok('onglet '+v,t in r,r[:120]);await photo(v)
        # marcher dans le bois
        o=[q for q in CA['places'] if q['role']=='base'][1];await ev("o=>{__j.guideN.fermer();window.__pr=__j.expe.partir(o)}",o);await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.expe.etat()&&!document.getElementById('exp').hidden}",polling=300,timeout=180000);await ev("()=>window.__pr");await ev("()=>__j.avancer(6,.05)");r=await ev("()=>[__j.expe.etat().L,__j.expe.etat().n,__j.expe.etat().roches,document.getElementById('exp').textContent]");ok('la marche commence, avec ses haltes et le gué',r[0]>3000 and r[1]==2 and r[2]>3,r);await photo('depart',True)
        # traverser le gué pour vrai, en marchant sur le tracé
        r=await ev("""()=>{const X=__j.chemin.X,E=__j.expe.etat(),c=[0];for(let i=1;i<E.p.length;i++)c[i]=c[i-1]+Math.hypot(E.p[i][0]-E.p[i-1][0],E.p[i][1]-E.p[i-1][1]);let n=0,mal=0,ex=[];for(let s=0;s<E.L;s+=1){let i=0;while(i<c.length-2&&c[i+1]<s)i++;const t=(s-c[i])/(c[i+1]-c[i]||1),x=E.p[i][0]+(E.p[i+1][0]-E.p[i][0])*t,z=E.p[i][1]+(E.p[i+1][1]-E.p[i][1])*t;n++;if(!__j.chemin.permis(X+x,z)){mal++;if(ex.length<40)ex.push([Math.round(s),Math.round(x),Math.round(z)])}}return[n,mal,ex]}""");ok('tout le tracé se marche d’un bout à l’autre',r[1]<=4,r)
        await ev("()=>__j.expe.sauter()");await p.wait_for_timeout(300);await p.wait_for_function("()=>{__j.avancer(1,.05);return true}");await p.wait_for_timeout(2500);await ev("()=>__j.avancer(20,.05)");await photo('halte',True)
        r=await ev("()=>{const E=__j.expe.etat(),b=E.B[0].q,q=__j.persos.dehors.g.position;q.x=__j.chemin.X+b.x+4;q.z=b.z+5;__j.avancer(14,.05);__j.expe.allumer();__j.avancer(6,.05);return[__j.expe.etat().b,E.B[0].fini,JSON.parse(localStorage.getItem('chezmoi_expe')).b]}");ok('arriver à la halte : cochée et gardée',r==[1,True,1],r);await photo('halte2',True)
        await ev("()=>__j.expe.sauter()");await p.wait_for_timeout(3000);await ev("()=>__j.avancer(20,.05)");r=await ev("()=>{const E=__j.expe.etat(),b=E.B[1].q,q=__j.persos.dehors.g.position;q.x=__j.chemin.X+b.x+5;q.z=b.z+5;__j.avancer(14,.05);__j.expe.allumer();__j.avancer(6,.05);return[__j.expe.etat().b,document.getElementById('exp').textContent]}");ok('rendu au camp',r[0]==2 and 'Rendu' in r[1],r);await photo('camp',True)
        r=await ev("()=>{__j.expe.arreter();__j.avancer(3,.05);return[__j.expe.actif(),localStorage.getItem('chezmoi_expe')]}");ok('arrêter ramasse tout',r==[False,None],r)
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

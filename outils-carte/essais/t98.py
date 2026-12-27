# descendre la Montmorency : la ligne du milieu, le courant, les ponts, les rapides, les chutes
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'2');TEL='tel' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8700+int(SA)+(5 if TEL else 0),prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','jour');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:0,n:0}}))",larg=390 if TEL else 1280,haut=844 if TEL else 720);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));K=SA+('t' if TEL else '')
        await ev("()=>{const J=__j;J.R.setAnimationLoop(null);J.avancer(4,.05);window.SC=()=>{let s=J.persos.dehors.g.parent;while(s.parent)s=s.parent;return s};window.PH=()=>{J.montrer();J.R.shadowMap.needsUpdate=true;J.R.render(SC(),J.cam);J.R.render(SC(),J.cam)};window.__ok=0;J.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000)
        async def ph(n):
            for _ in range(8):await p.wait_for_timeout(350);await ev("()=>__j.avancer(1,.02)")
            await ev("()=>PH()");await p.screenshot(path=f'/tmp/rv_{n}{K}.jpg',type='jpeg',quality=90)
        A=await ev("""async()=>{const t=await import('./terrain.js'),r=await import('./ruisseaux.js'),A=await (await import('./riviere.js')).chargerAxe();let sec=0;const ponts=[],rap=[];for(let i=0;i<A.P.length;i++){const[x,z]=A.P[i];if(t.eauA(x,z)>-.5)sec++;if((await import('./relief.js')).trou(x,z)>1.2&&(!ponts.length||A.D[i]-A.D[ponts.at(-1)]>60))ponts.push(i);if(t.courant(x,z)[2]>.6&&(!rap.length||A.D[i]-A.D[rap.at(-1)]>400))rap.push(i)}return{n:A.P.length,L:A.L,sec,ponts,rap,a:A.P[0],z:A.P.at(-1)}}""");print(A);ok('la rivière au complet, toujours dans l’eau',A['L']>4000 and A['sec']<A['n']*.03,A)
        ROB="""([n,dt])=>{const J=__j,T=J.touches,A=J.riv.axe();let hors=0,nan=0,ch=0;for(let i=0;i<n;i++){const e=J.riv.etat();if(!e)break;const m=A.P[Math.min(A.P.length-1,(e.n??0)+4)],a=Math.atan2(m[0]-e.x,m[1]-e.z)-e.cap,d=Math.atan2(Math.sin(a),Math.cos(a));T.a=1;T.g=d>.08?1:0;T.d=d<-.08?1:0;if(e.cha>0)ch++;if(!Number.isFinite(e.x+e.z+e.cap+e.v))nan++;J.avancer(1,dt)}T.a=T.g=T.d=0;const e=J.riv.etat();return{e:e&&{x:e.x,z:e.z,n:e.n,v:e.v,t:e.t},nan,ch,y:J.persos.dehors.g.position.y}}"""
        await ev("()=>{window.__c=0;__j.riv.depart(2).then(()=>window.__c=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__c}",polling=200,timeout=60000);ok('parti d’en haut',await ev("()=>__j.riv.actif()"))
        for _ in range(8):await p.wait_for_timeout(400);await ev("()=>__j.avancer(4,.04)")
        await ph('haut');r0=await ev("()=>__j.riv.etat()");r=await ev(ROB,[500,.05]);ok('ça descend',r['e'] and r['e']['n']>r0['n']+2 and r['nan']==0,[r0['n'],r]);print(r);await ph('descend')
        for nom,L in(('pont',A['ponts'][:3]),('rapide',A['rap'][:2])):
            for i,q in enumerate(L):
                await ev("q=>{window.__c=0;const J=__j;J.riv.accoster;document.body.click();const e=J.riv;window.__q=q}",q);await ev("()=>{const J=__j;window.__c=0;J.touches.a=0;(async()=>{if(J.riv.actif()){J.sortirRiv?.()}await J.riv.depart(Math.max(2,window.__q-(6)));window.__c=1})()}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__c}",polling=200,timeout=60000)
                for _ in range(10):await p.wait_for_timeout(400);await ev("()=>__j.avancer(1,.03)")
                r=await ev(ROB,[60,.04]);await ph(f'{nom}{i}');r2=await ev(ROB,[140,.04]);ok(f'{nom} {i} : on passe',r2['nan']==0 and r2['e'],r2);print(nom,i,r2)
        # les chutes
        await ev("n=>{window.__c=0;__j.riv.depart(n).then(()=>window.__c=1)}",max(2,A['n']-24));await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__c}",polling=200,timeout=60000);r=await ev(ROB,[1100,.06]);print(r)
        await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.bord.la()&&__j.bord.pagaye?.actif()}",polling=250,timeout=120000);ok('au bout : te v’là aux chutes',True);await ev("()=>__j.avancer(30,.04)");await ph('chutes')
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

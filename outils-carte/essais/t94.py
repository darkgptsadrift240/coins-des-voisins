# pêcher au village : la rivière, un ruisseau, un lac (été) ; la glace (hiver)
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'2');TEL='tel' in sys.argv;HE=next((a for a in sys.argv if a in('jour','soir','nuit')),'jour')
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8770+int(SA)+(5 if TEL else 0),prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','{HE}');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:0,n:0}}))",larg=390 if TEL else 1280,haut=844 if TEL else 720);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));K=SA+('t' if TEL else '')
        await ev("()=>{const J=__j;J.R.setAnimationLoop(null);J.avancer(4,.05);window.SC=()=>{let s=J.persos.dehors.g.parent;while(s.parent)s=s.parent;return s};window.PH=()=>{J.montrer();J.R.shadowMap.needsUpdate=true;J.R.render(SC(),J.cam);J.R.render(SC(),J.cam)};window.__ok=0;J.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000)
        # trouver des places
        P=await ev("""async()=>{const t=await import('./terrain.js'),r=await import('./ruisseaux.js'),b=await import('./bordeau.js');const R={riv:null,lac:null,rui:null,gel:null},J=__j,X=7000;const hiv=t.SAISON.value===0;
          for(let k=0;k<60000&&(!R.riv||!R.lac||!R.rui);k++){const a=k*2.39996,d=12*Math.sqrt(k),x=-100+Math.sin(a)*d,z=-600+Math.cos(a)*d*1.6,e=t.eauA(x,z);if(hiv){if(e<-6&&b.glace(x,z)&&!R.gel){R.gel=[x,z,e];break}continue}if(e<.4||e>2.6||r.surPont(x,z))continue;if(!J.chemin.permis(X+x,z))continue;const q=J.bordeau.chercher(x,z);if(!q)continue;const s=Math.sin(q.cap),c=Math.cos(q.cap),m=t.eauA(x+s*8,z+c*8),co=t.courant(x+s*6,z+c*6),v=Math.hypot(co[0],co[1]);const lac=b.surLac(x+s*(e+4),z+c*(e+4));if(lac&&m<-3){if(!R.lac)R.lac=[x,z,e]}else if(m<-2.5&&v>.4){if(!R.riv)R.riv=[x,z,e]}else if(m>-1.5&&!lac){if(!R.rui)R.rui=[x,z,e]}}return R}""");print(P)
        async def aller(q):
            await ev("([x,z])=>{__j.voyager(7000+x,z,0)}",q[:2])
            for _ in range(14):await p.wait_for_timeout(500);await ev("()=>__j.avancer(5,.05)")
        for n in(['gel'] if SA=='0' else ['riv','lac','rui']):
            if not P.get(n):ok('place trouvée '+n,False);continue
            await aller(P[n]);r=await ev("()=>{const p=__j.persos.dehors.g.position;return[p.x-7000,p.z,__j.chemin.permis(p.x,p.z),__j.chemin.actions(p.x,p.z).map(a=>a[0])]}");ok(n+' : le bouton est là',any('pêcher' in a or 'Pêcher' in a for a in r[3]),r)
            await ev("()=>{const p=__j.persos.dehors.g.position;__j.chemin.actions(p.x,p.z).find(a=>/êcher/.test(a[0]))[1]()}");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.truites.actif()}",timeout=60000,polling=200);await ev("()=>__j.avancer(30,.05)")
            await ev("()=>PH()");await p.screenshot(path=f'/tmp/pv_{n}_pret{K}.jpg',type='jpeg',quality=90)
            tenir=lambda v:ev(f"()=>{{__j.touches.a={v}}}")
            if n=='gel':
                await tenir(1);await ev("()=>__j.avancer(40,.05)");await ev("()=>PH()");await p.screenshot(path=f'/tmp/pv_{n}_perce{K}.jpg',type='jpeg',quality=90);await ev("()=>__j.avancer(60,.05)");await tenir(0);await ev("()=>__j.avancer(3,.05)");ok('le trou est percé',await ev("()=>__j.truites.etat().etape==='pret'"),await ev("()=>__j.truites.etat()"));await tenir(1);await ev("()=>__j.avancer(3,.05)");await tenir(0)
            else:
                await tenir(1);await ev("()=>__j.avancer(16,.05)");await tenir(0)
            await ev("()=>__j.avancer(40,.05)");r=await ev("()=>{const e=__j.truites.etat(),g=__j.truites.obj.leurre;g.updateMatrixWorld();const m=g.matrixWorld.elements;return[e.etape,m[12]-7000,m[13],m[14]]}");ok(n+' : la ligne est à l’eau',r[0] in('attente','touche'),r)
            ok(n+' : la flotte est bien dans l’eau',await ev("async([,x,,z])=>{const t=await import('./terrain.js');return t.eauA(x,z)<-.1}",r),r);await ev("()=>PH()");await p.screenshot(path=f'/tmp/pv_{n}_attend{K}.jpg',type='jpeg',quality=90)
            # ferrer pis ramener
            r=await ev("""()=>{const J=__j,T=J.truites;let n=0;for(let i=0;i<9000;i++){const e=T.etat();if(!e)return'rien';if(e.etape==='prise')return['prise',n,e.pris.c,+e.pris.kg.toFixed(2)];if(e.etape==='touche')J.touches.a=e.t>.2?1:0;else if(e.etape==='combat')J.touches.a=e.tension<.62&&e.course<=0||e.tension<.12?1:0;else if(e.etape==='pret'){J.touches.a=J.touches.a?0:1}else if(e.etape==='charge')J.touches.a=e.force<.6?1:0;else if(e.etape==='perdu'){n++;J.touches.a=0}else J.touches.a=0;J.avancer(1,.04)}return['jamais',n,T.etat().etape]}""");ok(n+' : un poisson de pris',r[0]=='prise',r);print(r);await ev("()=>{__j.touches.a=0;__j.avancer(26,.05);PH()}");await p.screenshot(path=f'/tmp/pv_{n}_prise{K}.jpg',type='jpeg',quality=90)
            await ev("()=>{document.getElementById('pecremet').click();__j.avancer(3,.05);document.getElementById('pecq').click();__j.avancer(3,.05)}");r=await ev("()=>[__j.truites.actif(),document.body.className,__j.chemin.permis(__j.persos.dehors.g.position.x,__j.persos.dehors.g.position.z)]");ok(n+' : on range pis on repart',not r[0] and 'peche' not in r[1] and r[2],r)
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

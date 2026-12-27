exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import json
# la marche seulement : toutes les places, chaque saison (sN), photos (img)
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'2');IMG='img' in sys.argv;QU=int(next((a[1:] for a in sys.argv if a[0]=='q'),'0'));HE=next((a[1:] for a in sys.argv if a[0]=='h'),'jour');CA=json.load(open('/home/claude/osm/plan.json'))['crise'];TOUT='tout' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8960+int(SA)+QU*4,prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','{HE}');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:{QU},n:{QU}}}))",larg=1280 if IMG else 640,haut=720 if IMG else 400);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:er.append(m.text[:600]) if m.type=='error' and '404' not in m.text and 'Failed to load' not in m.text and 'ERR_' not in m.text else None)
        async def photo(n):
            if not IMG:return
            await ev("()=>{let sc=__j.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;__j.montrer();__j.R.shadowMap.needsUpdate=true;__j.R.render(sc,__j.cam);__j.R.render(sc,__j.cam)}");await p.wait_for_timeout(350);await p.screenshot(path=f'/tmp/ul_ma_{n}_{SA}{HE[0]}{QU}.jpg',type='jpeg',quality=92)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05)}");L=CA['places'] if TOUT else [[q for q in CA['places'] if q['role']=='base'][1]]
        for o in L:
            await ev("o=>{window.__ok=0;__j.expe.partir(o).then(()=>window.__ok=1)}",o);await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000);await ev("()=>__j.avancer(6,.05)")
            r=await ev("""()=>{const X=__j.chemin.X,E=__j.expe.etat(),c=[0];for(let i=1;i<E.p.length;i++)c[i]=c[i-1]+Math.hypot(E.p[i][0]-E.p[i-1][0],E.p[i][1]-E.p[i-1][1]);let n=0,mal=0,ex=[],j=0;for(let s=0;s<E.L;s+=1){while(j<c.length-2&&c[j+1]<s)j++;const t=(s-c[j])/(c[j+1]-c[j]||1),x=E.p[j][0]+(E.p[j+1][0]-E.p[j][0])*t,z=E.p[j][1]+(E.p[j+1][1]-E.p[j][1])*t;n++;if(!__j.chemin.permis(X+x,z)){mal++;if(ex.length<9)ex.push([Math.round(s),Math.round(x),Math.round(z)])}}return[n,mal,E.n,E.roches,ex]}""");ok(o['role']+' '+o['pres'],r[1]<=6 and r[2]==len(o['haltes'])+1,r)
        E_=await ev("()=>__j.expe.etat().B.map(b=>[b.q.x,b.q.z])")
        if IMG:
            # le gué
            q=await ev("()=>{const E=__j.expe.etat();for(let i=0;i<E.p.length;i++){}return __j.expe.gueA?.()||null}")
            if q:await ev("([x,z,c])=>{__j.voyager(__j.chemin.X+x,z,c);__j.avancer(3,.05)}",q);await p.wait_for_timeout(2500);await ev("()=>__j.avancer(20,.05)");await photo('gue')
            for n,(x,z) in zip(['halte','camp'],E_):
                await ev("([x,z])=>{__j.voyager(__j.chemin.X+x+3.2,z+6.4,-2.7);__j.avancer(3,.05)}",[x,z]);await p.wait_for_timeout(2800);await ev("()=>{__j.avancer(24,.05);__j.expe.allumer();__j.avancer(8,.05)}");await photo(n)
        # marcher pour vrai avec les touches : avancer 20 secondes sur le tracé
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

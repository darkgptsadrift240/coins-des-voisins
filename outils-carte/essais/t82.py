exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64,math
# les p'tits coins : cimetière, camping, belvédères, observatoire, tours, barrage, chutes
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'2');IMG='img' in sys.argv;HE=next((a[1:] for a in sys.argv if a[0]=='h'),'jour')
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8993,prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_heure','{HE}');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:0,n:0}}))",larg=960 if IMG else 500,haut=540 if IMG else 300);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:er.append(m.text[:900]) if m.type=='error' and '404' not in m.text and 'Failed to load' not in m.text else None)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05)}");await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        async def aller(x,z):
            await ev("([x,z])=>{__j.voyager(__j.chemin.X+x,z,0);__j.avancer(4,.05)}",[x,z])
            for _ in range(7):await p.wait_for_timeout(600);await ev("()=>__j.avancer(12,.05)")
        async def photo(n,x,z,h,x2,z2,h2,fov=60):
            if not IMG:return
            d=await ev("""([a,b,h,e,f,h2,fov])=>{const J=__j,X=J.chemin.X,c=J.cam,D=(a,b)=>J.chemin.dy(X+a,b);let sc=J.persos.dehors.g.parent;while(sc.parent)sc=sc.parent;const o=c.position.clone(),r=c.quaternion.clone(),fo=c.fov;J.montrer();J.persos.dehors.g.visible=false;c.fov=fov;c.updateProjectionMatrix();c.position.set(X+a,h+D(a,b),b);c.lookAt(X+e,h2+D(e,f),f);c.updateMatrixWorld();J.R.shadowMap.needsUpdate=true;J.R.setPixelRatio(1);J.R.render(sc,c);J.R.render(sc,c);const u=J.R.domElement.toDataURL('image/jpeg',.94);c.position.copy(o);c.quaternion.copy(r);c.fov=fo;c.updateProjectionMatrix();J.persos.dehors.g.visible=true;return u}""",[x,z,h,x2,z2,h2,fov]);open(f'/tmp/ul_co_{n}_{SA}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        L=await ev("()=>__j.chemin.coins().liste()");C={}
        for q in L:C.setdefault(q['s'],[]).append(q)
        print({k:len(v) for k,v in C.items()},[q.get('H') for q in C.get('chute',[])],C['camping'][0].get('n'));ok('tous les coins sont là',all(k in C for k in('cimetiere','camping','belvedere','tour','observatoire','chute')),list(C))
        q=C['cimetiere'][0];await aller(q['x']-10,q['z']+8);await photo('cim',q['x']-26,q['z']+17,2.2,q['x'],q['z'],1.2,58)
        await aller(1868,-6470);await photo('camp1',1865,-6480,2.0,1872,-6530,1.2,64);await photo('camp2',1838,-6490,11,1905,-6530,0,62);await photo('camp3',1815,-6400,2.0,1838,-6446,1.8,60);await photo('pisc',1886,-6447,4,1896,-6432,0,62)
        r=await ev("()=>{const q=__j.chemin.place('camping'),o=__j.chemin.place('observatoire');return[q&&__j.chemin.permis(q.x,q.z),!!o]}");ok('on peut arriver au camping et à l’observatoire',r==[True,True],r)
        q=C['belvedere'][1];await aller(q['x'],q['z']);s,c=math.sin(q['t']),math.cos(q['t']);await photo('bel',q['x']-s*7+c*2,q['z']-c*7-s*2,2.6,q['x']+s*12,q['z']+c*12,1.0,64)
        q=C['observatoire'][0];await aller(q['x']+8,q['z']+10);await photo('obs',q['x']+8,q['z']+16,2.6,q['x'],q['z'],2.6,62)
        q=C['tour'][3 if len(C['tour'])>3 else 0];await aller(q['x']+10,q['z']+10);await photo('tour',q['x']+20,q['z']+22,2.5,q['x'],q['z'],16,75)
        for i in(0,3):
            q=C['chute'][i];await aller(q['x']+8,q['z']+8);s,c=math.sin(q['t']),math.cos(q['t']);await photo('chu%d'%i,q['x']+s*13+c*3,q['z']+c*13-s*3,2.4,q['x'],q['z'],.6,56)
        ok('aucune erreur',not er,er[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

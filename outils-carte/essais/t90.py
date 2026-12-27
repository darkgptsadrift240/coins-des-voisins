# la conduite : ça pousse, ça monte à la vraie pointe, ça tourne même vite, ça se replace, ça freine ; hiver et mouillé ; le drift facile marche encore
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
SA=next((a[1:] for a in sys.argv if a[0]=='s' and a[1:].isdigit()),'2')
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8851+int(SA),prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_meteo','beau');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:3,n:3}}))",larg=900,haut=500);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05);window.__ok=0;__j.allerRoute('route').then(()=>window.__ok=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__ok}",polling=300,timeout=240000)
        res={}
        for cle in('coupe','hayon','vus'):
            await ev("async c=>{const J=__j;if(J.char_.actif())J.char_.debarquer();if(window.G)G.position.set(-900,0,900);J.voyager(3,11.5,0);J.ajouter(c);window.G=J.items.dehors.at(-1);J.choisir(null);await new Promise(r=>setTimeout(r,2500));J.avancer(2,.05);J.char_.prendre(G);J.avancer(2,.05);await J.allerRoute('route','x');J.avancer(6,.05);window.P0=G.position.clone();window.C0=G.rotation.y;window.PAS=(n,dt,f)=>{const L=[];for(let i=0;i<n;i++){J.avancer(1,dt);const t=J.char_.tableau(),e=J.char_.effort();L.push([t.kmh,e.rot,e.lat,e.glisse?1:0,e.sous,t.rapport]);if(G.position.distanceTo(P0)>9){G.position.x=P0.x;G.position.z=P0.z;J.persos.dehors.g.position.set(P0.x,0,P0.z);if(f)G.rotation.y=C0}}return L}}",cle)
            r=await ev("""()=>{const J=__j,T=J.touches,o={};T.a=1;let L=PAS(260,1/30,1);o.t100=(L.findIndex(q=>q[0]>=100)+1)/30;L=PAS(420,1/30,1);o.max=L.at(-1)[0];o.rap=L.at(-1)[5];
             T.a=0;T.r=1;L=PAS(60,1/30,1);o.frein=(L.findIndex(q=>q[0]<=2)+1)/30;T.r=0;
             for(const k of[80,130,180]){T.a=1;for(let i=0;i<400;i++){const q=PAS(1,1/30,1)[0];if(q[0]>=Math.min(k,o.max-4))break}T.a=0;T.g=1;L=PAS(26,1/30,0);const q=L.at(-1);o['v'+k]=[q[0],q[1],q[2],q[1]*q[0]/6.2/14.8,L.some(z=>z[3])?1:0];T.g=0;L=PAS(26,1/30,0);o['f'+k]=[L.at(-1)[1],L.at(-1)[2],L.some(z=>z[3])?1:0];G.rotation.y=C0;T.r=1;PAS(40,1/30,1);T.r=0;PAS(10,1/30,1)}return o}""")
            res[cle]=r;print(cle,{k:([round(x,2) for x in v] if isinstance(v,list) else round(v,2)) for k,v in r.items()})
            ok(cle+' : 0-100 entre 1,5 et 7 s',1.5<r['t100']<7,r['t100']);ok(cle+' : la vraie pointe',(200 if cle!='vus' else 190)<r['max']<300,r['max']);ok(cle+' : ça freine',.2<r['frein']<2.5,r['frein'])
            m=.62 if SA=='0' else .72
            for k in(80,130,180):
                q=r['v'+str(k)];ok(f'{cle} : ça tourne à {k}',q[3]>m*(.9 if cle=='vus' else 1) and not q[4],q);q=r['f'+str(k)];ok(f'{cle} : ça se replace après {k}',abs(q[0])<.13 and abs(q[1])<.45 and not q[2],q)
        # le drift facile : frein à main + flèche
        r=await ev("""async()=>{const J=__j;J.char_.debarquer();G.position.set(-900,0,900);J.voyager(3,11.5,0);J.ajouter('coupe');G=J.items.dehors.at(-1);J.choisir(null);await new Promise(r=>setTimeout(r,2500));J.avancer(2,.05);J.char_.prendre(G);await J.allerRoute('route','x');J.avancer(6,.05);P0=G.position.clone();C0=G.rotation.y;const T=J.touches;T.a=1;PAS(70,1/30,1);T.frein=1;T.g=1;const L=PAS(30,1/30,0);T.frein=0;const M=PAS(30,1/30,0);T.g=0;T.a=0;const N=PAS(70,1/30,0);return[L.filter(q=>q[3]).length,M.filter(q=>q[3]).length,N.at(-1),Math.max(...L.map(q=>Math.abs(q[2])))]}""");ok('le drift part au frein à main',r[0]>10 and r[3]>2,r);ok('le drift finit en douceur',not r[2][3] and abs(r[2][2])<.4,r[2])
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

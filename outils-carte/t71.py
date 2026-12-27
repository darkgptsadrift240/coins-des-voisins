# les ponts, le vrai sol autour, les rues cousues, la carte allongée au sud
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8841,prep="localStorage.setItem('chezmoi_saison','0');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:4,n:4}));",larg=300,haut=200);ev=p.evaluate;E=[];p.on('pageerror',lambda e:E.append(str(e)[:300]));p.on('console',lambda m:E.append(m.text[:300]) if m.type=='error' and 'ERR_' not in m.text and '40' not in m.text else None)
        await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);await J.allerRoute('route')}")
        r=await ev("""async()=>{const J=__j,X=J.chemin.X,c=J.chemin;J.voyager(X-468.7,1607,0);await c.preparer(X-468.7,1612);J.avancer(6,.05);const f=c.fond(X-468.7,1611),d=c.fond(X-450,1611.3);
         J.ajouter('coupe');const g=J.items.dehors.at(-1);J.choisir(null);await new Promise(r=>setTimeout(r,2500));J.char_.prendre(g);J.voyager(X-468.7,1609.5,1.2);J.avancer(40,.03);const y=g.userData.int.position.y,F=c.fond(g.position.x,g.position.z);
         return{fondCote:f,fondPont:d,bordPont:c.permisAuto(X-452,1607.2),milieu:c.permisAuto(X-450,1611.4),y,F}}""");print(r)
        ok('le bord du pont est plus bas que la rue, le pont non',r['fondCote']<-.1 and r['fondPont']==0,r);ok('on tombe pas en bas du pont en char',not r['bordPont'] and r['milieu'],r);ok('le char est posé au vrai sol',abs(r['y']-r['F'])<.45,r)
        r=await ev("""()=>{const V=__j.chemin.voies(),B=new Map();let mal=0,n=0;for(const v of V)if(v.n&&v.pav){n++;}return[n,V.length,V.filter(v=>!Number.isFinite(v.lg0)&&v.n).length]}""");print(r);ok('les bouts de rue sont cousus',r[0]>60 and r[2]==0,r)
        r=await ev("""async()=>{const J=__j,X=J.chemin.X;J.voyager(X-60,4500,0);await J.chemin.preparer(X-60,4500);J.avancer(6,.05);return[J.chemin.permis(X+Math.round(J.persos.dehors.g.position.x-X),J.persos.dehors.g.position.z),J.chemin.nom?.(X-60,4500)]}""");print(r);ok('la carte continue au sud',bool(r[0]) or bool(r[1]),r)
        ok('aucune erreur',not E,E);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

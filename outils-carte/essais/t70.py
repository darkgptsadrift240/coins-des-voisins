# piste cyclable, coupes de roc, rue privée du Carrefour, île
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import os
async def main():
    async with async_playwright() as pw:
        E=[];b,p=await ouvrir(pw,int(os.environ.get('PORT','8985')),larg=800,haut=600);ev=p.evaluate;p.on('pageerror',lambda e:E.append(str(e)[:300]));p.on('console',lambda m:m.type=='error' and 'GPU' not in m.text and '404' not in m.text and E.append('C '+m.text[:300]))
        await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);await J.allerRoute('route')}")
        r=await ev("()=>{const c=__j.chemin,X=c.X;return[c.permis(X+249.4,-1060),c.permis(X+243,-1064),c.permisAuto(X+243,-1064,2),c.permisAuto(X+257,-1060,0)]}");ok('on marche sur la piste, le roc bloque',r==[True,False,False,True],r)
        r=await ev("async()=>{const J=__j,X=J.chemin.X,P=J.persos.dehors,p=P.g.position;J.voyager(X+248.6,-1040,0);await J.chemin.preparer(X+248.6,-1040);J.avancer(4,.05);const a=[p.x,p.z],c=Math.atan2(.02,-1);J.touches.a=1;for(let i=0;i<200;i++){P.cap=P.yaw=c;J.avancer(1,.05)}J.touches.a=0;J.montrer();return Math.hypot(p.x-a[0],p.z-a[1])}");ok('on se promène sur la piste',r>12,r)
        r=await ev("async()=>{const J=__j,X=J.chemin.X;J.voyager(X+66,-48,0);await J.chemin.preparer(X+66,-48);J.avancer(4,.05);J.montrer();const h=J.chemin.hauteur;return[J.chemin.nom(X+66,-47),h(X+128.8,-34.5)-h(X+124,-44)]}");ok('la p’tite rue privée du Carrefour existe, le bout tombe pas dans le vide',r[0]=='Rue du Carrefour' and abs(r[1])<2.5,r)
        ok('aucune erreur',not E,E);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

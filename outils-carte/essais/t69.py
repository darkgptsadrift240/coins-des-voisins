# parc Richelieu, ruisseaux, ponts, hors-piste, service à l'auto
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import os
async def main():
    async with async_playwright() as pw:
        E=[];b,p=await ouvrir(pw,int(os.environ.get('PORT','8987')),larg=800,haut=600);ev=p.evaluate;p.on('pageerror',lambda e:E.append(str(e)[:300]));p.on('console',lambda m:m.type=='error' and 'GPU' not in m.text and '404' not in m.text and E.append('C '+m.text[:300]))
        await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);await J.allerRoute('route')}")
        va="async([x,z,c])=>{const J=__j,X=J.chemin.X;J.char_.actif()&&J.char_.debarquer();J.voyager(X+x,z,c||0);await J.chemin.preparer(X+x,z);J.avancer(5,.05)}"
        # traverser la passerelle à pied
        await ev(va,[371,-2665.5,0]);r=await ev("()=>{const J=__j,X=J.chemin.X,P=J.persos.dehors,p=P.g.position,c=Math.atan2(17.5,20.8);let n=0;P.cap=P.yaw=c;J.touches.a=1;const L=[];for(let i=0;i<260;i++){P.cap=P.yaw=c;J.avancer(1,.05);if(i%40===0)L.push([+(p.x-X).toFixed(1),+p.z.toFixed(1)])}J.touches.a=0;return[Math.hypot(p.x-X-371,p.z+2665.5),L]}");ok('on traverse la passerelle à pied',r[0]>22,r)
        r=await ev("()=>{const c=__j.chemin,X=c.X;return[c.permis(X+350,-2560),c.permis(X+381,-2654),c.permis(X+365,-2608)]}");ok('le lac bloque, le pont et l’île non',r in([False,True,True],[True,True,True]) and r[0]==(await ev('()=>+(localStorage.getItem("chezmoi_saison")||0)===0')),r)
        # le vus sort de la rue
        r=await ev("()=>{const c=__j.chemin,X=c.X;let n=[0,0,0];for(let i=0;i<400;i++){const x=X-300+Math.random()*600,z=-900+Math.random()*500;for(const t of[0,1,2])n[t]+=c.permisAuto(x,z,t)?1:0}return n}");ok('hors-piste : bien plus de place en 4 roues motrices',r[2]>r[0]*2,r)
        await ev(va,[-60,-210,0]);r=await ev("""async()=>{const J=__j,X=J.chemin.X;J.ajouter('vus');const g=J.items.dehors.at(-1);J.choisir(null);await new Promise(r=>setTimeout(r,2500));J.avancer(3,.05);J.char_.prendre(g);const s=J.chemin.surLaRoute(X+440,-2690,0);J.voyager(X+440,-2690,0);J.char_.placer(X+432,-2672,2.2);await J.chemin.preparer(X+432,-2672);J.avancer(5,.05);const p=J.persos.dehors.g.position;const o=[p.x-X,p.z];J.touches.a=1;for(let i=0;i<120;i++)J.avancer(1,.05);J.touches.a=0;return[Math.hypot(p.x-X-o[0],p.z-o[1]),J.char_.actif(),p.x-X,p.z]}""");ok('le VUS roule dans le parc, hors de la rue',r[0]>8,r)
        # service à l'auto
        r=await ev("()=>{const J=__j,X=J.chemin.X,l=J.chemin.lots().find(l=>l.sorte==='casse'),s=Math.sin(l.t),c=Math.cos(l.t),u=l.w/2+3,v=-l.d*.1;return J.chemin.actionsChar(X+l.x+u*c+v*s,l.z-u*s+v*c).map(a=>a[0])}");ok('service à l’auto : les vieux boutons ont laissé la place au vrai (voir t87)',r==[] and await ev("()=>typeof __j.serv.actions==='function'"),r)
        r=await ev("()=>{const L=__j.chemin.lots().filter(l=>l.pompes).map(l=>[l.style,Math.round(l.x),Math.round(l.z),l.pompes.length]);return L}");ok('trois postes à gaz avec leurs pompes',len(r)==3 and all(q[3]>0 for q in r),r)
        ok('aucune erreur',not E,E);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

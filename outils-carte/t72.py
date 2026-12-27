# les cours à scrap, la concession, les arrêts
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import os
async def main():
    async with async_playwright() as pw:
        E=[];b,p=await ouvrir(pw,int(os.environ.get('PORT','8971')),prep="localStorage.setItem('chezmoi_saison','0');localStorage.setItem('chezmoi_qualite',JSON.stringify({m:3,n:3}));",larg=900,haut=600);ev=p.evaluate;p.on('pageerror',lambda e:E.append(str(e)[:300]));p.on('console',lambda m:E.append(m.text[:300]) if m.type in('error','warning') and 'ERR_' not in m.text and '404' not in m.text and 'GPU' not in m.text else None)
        await ev("async()=>{const J=__j;J.R.setAnimationLoop(null);await J.allerRoute('route');globalThis.aller=async(x,z,c=0,n=30)=>{const X=J.chemin.X;J.voyager(X+x,z,c);await J.chemin.preparer(X+x,z);for(let i=0;i<n;i++){J.avancer(1,.05);await new Promise(r=>setTimeout(r,25))}};globalThis.auto=(P)=>P.map(([x,z])=>J.chemin.permisAuto(J.chemin.X+x,z,0));globalThis.pied=(P)=>P.map(([x,z])=>J.chemin.permis(J.chemin.X+x,z))}")
        await ev("aller(-215,3930)")
        # de la rue à la cour en char, par la barrière
        L=[[-222+i*(-0.0)+ (i/14)*17, 3926-(i/14)*22] for i in range(15)];r=await ev("P=>auto(P)",L);ok('on rentre en char de la rue jusqu’à la barrière',sum(r)>=13,r)
        r=await ev("""()=>{const J=__j,X=J.chemin.X,s=Math.sin(.568),c=Math.cos(.568),W=(u,v)=>[u*c+v*s,-u*s+v*c],O=[];for(let u=-2286;u<-2200;u+=2.5)O.push(W(u,u<-2272?3179.3:3174.4));return[auto(O),pied(O)]}""");ok('la barrière est ouverte pis l’allée est libre en char',sum(r[0])>=len(r[0])-3,r[0]);ok('pis à pied',sum(r[1])>=len(r[1])-3,r[1])
        r=await ev("""()=>{const s=Math.sin(.568),c=Math.cos(.568),W=(u,v)=>[u*c+v*s,-u*s+v*c];const O=[];for(let u=-2264;u<-2200;u+=.5)O.push(W(u,3169.5));return pied(O).filter(v=>!v).length/O.length}""");ok('on passe pas au travers des carcasses',r>.3,r)
        # le loader fait ses tours
        r=await ev("""async()=>{const J=__j;let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;await aller(-205,3885,0,50);const L=S.getObjectByName('loader');if(!L)return'pas de loader';let pris=0,avant=false,dist=0,p=[L.position.x,L.position.z],max=0;J.voyager(J.chemin.X-232,3930,0);for(let i=0;i<7000;i++){J.avancer(1,.05);if(i%50===0)await new Promise(r=>setTimeout(r,1));let t=false;L.traverse(o=>{if(o.name==='carcasse')t=true});if(t!==avant){pris++;avant=t}const d=Math.hypot(L.position.x-p[0],L.position.z-p[1]);max=Math.max(max,d);dist+=d;p=[L.position.x,L.position.z]}return{pris,dist:Math.round(dist),max:+max.toFixed(2),nan:Number.isNaN(L.position.x)}}""");ok('le loader pogne pis dépose des chars',isinstance(r,dict) and r['pris']>=3 and r['max']<.5 and not r['nan'],r)
        # la grande porte verte
        r=await ev("""async()=>{const J=__j,X=J.chemin.X;await aller(-306,4225,0,20);let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;const O=[];for(let i=0;i<16;i++)O.push([-307+i*.55,4240+i*1.6]);const loin=auto(O);J.voyager(X-305.5,4243,0);for(let i=0;i<120;i++)J.avancer(1,.05);return[loin,auto(O),pied(O)]}""");ok('on rentre en char par la grande porte verte',sum(r[1])>=14,r)
        # la concession
        r=await ev("""async()=>{const J=__j,X=J.chemin.X,l=J.chemin.lots().find(l=>l.sorte==='concession');if(!l)return'pas de concession';const f=l.d/2+1.2,x=l.x+Math.sin(l.t)*f,z=l.z+Math.cos(l.t)*f;await aller(x,z,0,20);const A=J.chemin.actions(X+x,z).map(a=>a[0]);const a=J.chemin.actions(X+x,z).find(a=>/Essayer/.test(a[0]));if(!a)return[A];a[1]();for(let i=0;i<60;i++){J.avancer(1,.05);await new Promise(r=>setTimeout(r,40))}return[A,!!J.char_.actif(),J.char_.actif()&&J.char_.quel?.()]}""");ok('on essaye un char à la concession',isinstance(r,list) and len(r)>1 and r[1],r)
        await ev("()=>{const J=__j;J.char_.actif()&&J.char_.debarquer()}")
        # les arrêts : jamais sur la grande rue, un par bout de rue
        r=await ev("()=>{const s=__j.chemin.signaux();return[s.stops(),s.plaques().length,s.coins()]}");ok('moins d’arrêts, encore les noms de rues',r[0]<300 and r[1]>200,r)
        ok('aucune erreur',not E,E[:5]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

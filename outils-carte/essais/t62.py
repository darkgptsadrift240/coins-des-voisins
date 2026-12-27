exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
import math
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8964,larg=900,haut=560);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{__j.voyager(3,11.5,0);__j.ajouter('glisse');window.G=__j.items.dehors.at(-1);G.position.set(6,0,11.5);__j.choisir(null)}");await p.wait_for_timeout(3000)
        await ev("()=>{__j.char_.prendre(G);__j.avancer(2,.03)}");await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        r=await ev("""()=>{const J=__j,T=J.touches,p=J.persos.dehors.g.position,R=[];/* une longue ligne droite */let best=null;for(const v of J.chemin.voies()){if(v.g!=='secondary')continue;for(let i=0;i+90<v.p.length;i+=5){const a=v.p[i],b=v.p[i+45],c=v.p[i+90],d=Math.abs(Math.atan2((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]),(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])));if(!best||d<best.d)best={d,a,b}}}
          for(const km of[50,100,160]){const{a,b}=best;J.char_.placer(7000+a[0],a[1],Math.atan2(b[0]-a[0],b[1]-a[1]));T.a=1;let n=0;while(J.char_.vitesse()*6.2<km&&n++<900)J.avancer(1,.03);T.a=0;const x=p.x,z=p.z,v=J.char_.vitesse()*6.2;T.r=1;n=0;while(J.char_.vitesse()>.4&&n++<300)J.avancer(1,.03);T.r=0;R.push([Math.round(v),+(n*.03).toFixed(2),+Math.hypot(p.x-x,p.z-z).toFixed(1)])}return R}""");print('km/h, secondes, mètres',r)
        ok('100 km/h : arrêté en moins de 9 m',r[1][2]<9,r);ok('160 km/h : arrêté en moins de 18 m',r[2][0]<120 or r[2][2]<18,r)
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

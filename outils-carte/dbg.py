exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import math
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8994,larg=400,haut=300);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{__j.voyager(3,11.5,0);__j.ajouter('glisse');window.G=__j.items.dehors.at(-1);G.position.set(6,0,11.5);__j.choisir(null)}");await p.wait_for_timeout(3000)
        await ev("()=>{__j.char_.prendre(G);__j.avancer(2,.03)}");await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        l=await ev("()=>{const l=__j.chemin.lots().find(l=>l.style==='express');return{x:l.x,z:l.z,t:l.t,d:l.d,p:l.pompes,zp:l.zPompe}}");X=lambda u,v:(5000+l['x']+u*math.cos(l['t'])+v*math.sin(l['t']),l['z']-u*math.sin(l['t'])+v*math.cos(l['t']))
        f=l['d']/2;print(l,'pompe0 local',X(2.6,f+l['zp']))
        r=await ev("""([x,z,c])=>{const J=__j;J.char_.placer(x,z,c);J.touches.a=1;const L=[];for(let i=0;i<170&&!J.pompiers.etat;i++){J.avancer(1,.03);if(i>84&&i%4==0){const p=J.persos.dehors.g.position;L.push([+(p.x-5000).toFixed(1),+p.z.toFixed(1),+J.char_.vitesse().toFixed(1),J.pompiers.choc])}}J.touches.a=0;return L}""",[*X(26,f+l['zp']),l['t']-math.pi/2]);print('\n'.join(map(str,r)))
        await b.close()
asyncio.run(main())

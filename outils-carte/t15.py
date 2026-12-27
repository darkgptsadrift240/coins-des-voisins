exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8892,larg=1100,haut=640);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>__j.allerRive('x')");await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(20,.05)}")
        n=await ev("()=>__j.bord.fete.autos.length")
        for i in range(n):
            await ev("i=>{const a=__j.bord.fete.autos[i];const P=__j.persos.dehors;P.g.position.set(2400+a.x+Math.sin(a.cap)*0,0,a.z+1.9);__j.avancer(2,.05);__j.bord.fete.embarquer(a)}",i);await p.wait_for_function("()=>__j.char_.actif()",timeout=20000)
            r=await ev("()=>{const g=__j.char_.objet(),a=g.position.clone();__j.avancer(6,.05);__j.touches.a=1;__j.avancer(34,.05);__j.touches.a=0;const d=g.position.distanceTo(a);__j.touches.r=1;__j.avancer(14,.05);__j.touches.r=0;__j.avancer(4,.05);__j.char_.debarquer();__j.avancer(6,.05);const p=__j.persos.dehors.g.position,l=g.worldToLocal(p.clone());return[__j.char_.quel?.()||g.userData.cle,d,Math.abs(l.x),Math.abs(l.z),__j.bord.permis(p.x,p.z)]}")
            ok(f'char {i} : roule et on débarque à côté',r[1]>2.5 and (r[2]>.95 or r[3]>2) and r[4],r);await ev("()=>{const a=__j.persos.dehors.g.position.clone();__j.persos.dehors.cap=Math.random()*6;__j.touches.a=1;__j.avancer(20,.05);__j.touches.a=0;window.D_=__j.persos.dehors.g.position.distanceTo(a)}");await ev("()=>{__j.rendrePret();__j.avancer(4,.05)}")
        # ton propre char : il se place à l'expo, tu rembarques, tu repars
        await ev("()=>{__j.ajouter('panda');window.G=__j.items.dehors.at(-1);__j.choisir(null)}");await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000)
        await ev("()=>{G.position.set(2419,0,21);__j.persos.dehors.g.position.set(2417,0,21);__j.char_.prendre(G);__j.avancer(3,.05);__j.char_.debarquer();__j.avancer(20,.05)}");r=await ev("()=>{const p=__j.persos.dehors.g.position,l=G.worldToLocal(p.clone());return[!!__j.bord.fete.maPlace(),l.x,l.z,__j.bord.permis(p.x,p.z)]}");ok('le mien à l’expo, moi à côté',r[0] and r[3] and (abs(r[1])>.95 or abs(r[2])>2),r)
        r=await ev("()=>{const P=__j.persos.dehors.g.position;P.set(G.position.x,0,G.position.z+1.9);__j.avancer(2,.05);__j.char_.prendre(G);const a=G.position.clone();__j.avancer(6,.05);__j.touches.a=1;__j.avancer(34,.05);__j.touches.a=0;return[G.position.distanceTo(a),__j.bord.fete.maPlace()]}");ok('je repars avec',r[0]>2.5 and r[1] is None,r)
        ok('aucune erreur',not er,er[:3]);print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())

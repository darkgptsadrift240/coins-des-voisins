exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8898,larg=1100,haut=640);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        CH="""window.PE=o=>{let q=null,h=null;o.traverse(x=>{if(x.userData.pentures)q=x.userData.pentures;if(x.userData.habitacle)h=x.userData.habitacle});return{q,h}}"""
        await ev("()=>{"+CH+"}")
        for cle in('panda','glisse','rotor','turbo'):
            await ev("c=>{__j.ajouter(c);window.G=__j.items.dehors.at(-1);__j.choisir(null)}",cle);await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000);await ev("()=>{__j.R.setAnimationLoop(null);G.position.set(3.9,0,7.7);if(!__j.char_.actif()){}__j.voyager(6.6,8.2,0);__j.avancer(24,.05)}");await p.wait_for_timeout(500);await ev("()=>__j.avancer(24,.05)")
            ok(cle+' : les boutons',await ev("()=>!document.getElementById('bcapot').hidden&&!document.getElementById('bportes').hidden"))
            await ev("()=>{document.getElementById('bcapot').click();document.getElementById('bportes').click()}");await p.wait_for_timeout(900);await ev("()=>__j.avancer(60,.05)");r=await ev("()=>{const{q}=PE(G);return[q.angle[0],q.angle[1],q.capotOuvert,q.pivots.length]}");ok(cle+' : ouvert',r[0]>.95 and r[1]>.95 and r[2] and r[3]==2,r)
            # bosses, couleur, livrée après la coupe ; puis on embarque : tout se referme
            await ev("()=>{const u=G.userData.int.userData.usure;u.cogner(1,.2,.8);u.cogner(.1,1,.9);u.laver();__j.reglages[G.userData.cle]={...(__j.reglages[G.userData.cle]||{}),c:3,ca:1,in:1};G.userData.int.userData.habiller();__j.avancer(3,.05)}")
            await ev("()=>{__j.char_.prendre(G);__j.avancer(4,.05)}");await p.wait_for_timeout(750);r=await ev("()=>{__j.avancer(60,.05);const{q}=PE(G);__j.touches.a=1;__j.avancer(16,.05);__j.touches.a=0;__j.voirC(4);__j.avancer(6,.05);return[q.angle[0],q.angle[1],q.capotOuvert]}");ok(cle+' : refermé en partant',max(r[0],r[1])<.02 and not r[2],r);await p.wait_for_timeout(900);r=await ev("()=>{__j.avancer(4,.05);const{h}=PE(G);__j.voirC(0);return h&&h.niveau}");ok(cle+' : intérieur complet',r==1,r)
            await ev("()=>{__j.avancer(4,.05);__j.char_.debarquer();__j.avancer(4,.05);const i=__j.items.dehors.indexOf(G);G.removeFromParent();__j.items.dehors.splice(i,1)}")
        ok('aucune erreur',not er,er[:3]);print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())

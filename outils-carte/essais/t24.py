exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
QUI=[a for a in sys.argv[1:] if a in('ovale1','ovale2','montmagny','croix','mirabel')] or ['montmagny']
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8941);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:m.type in('warning','error') and 'GL' not in m.text and er.append(m.text[:300]))
        await ev("()=>{__j.ajouter('glisse');window.G=__j.items.dehors.at(-1);__j.choisir(null)}");await p.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000);await ev("()=>{__j.R.setAnimationLoop(null);G.position.set(3.9,0,7.7);__j.voyager(3.9,7.7,0);__j.char_.prendre(G)}")
        async def photo(n,js=None):
            import base64
            d=await ev("""(js)=>{const J=__j,c=J.cam;J.montrer();if(js){c.clearViewOffset();const q=new Function('J','c','P','X','T',js);c.fov=55;c.updateProjectionMatrix();q(J,c,J.pistes.vie.D,J.pistes.X(),J.pistes.T);J.R.render(J.persos.dehors.g.parent,c)}return J.R.domElement.toDataURL('image/jpeg',.85)}""",js)
            open(f'/tmp/pd_{n}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        for c in QUI:
            await ev("c=>__j.allerCircuit(c,'stand')",c);await ev("()=>__j.avancer(20,.04)")
            i=await ev("()=>{const D=__j.pistes.vie.D,T=__j.pistes.T;return{lac:T.lac,pad:[T.pad.pr,T.pad.libre,T.pad.j],gr:D.gradins.map(g=>[g.j,g.rg]),monde:D.monde}}");print(c,i,flush=True)
            await ev("()=>{__j.pistes.choisirMoment('nuit');__j.avancer(3,.04)}") if 'nuit' in sys.argv else None
            await photo(c+'_stand')
            await ev("()=>{document.querySelector('[data-ph=pied]').click()}");await p.wait_for_function("()=>__j.pistes.vie.gens.length>=8",timeout=40000);await ev("()=>__j.avancer(30,.04)")
            print('  boutons',await ev("()=>__j.pistes.vie.boutons()"),await ev("()=>{const p=__j.persos.dehors.g.position;return[p.x-__j.pistes.X(),p.z,__j.pistes.permis(p.x,p.z),__j.char_.actif()]}"))
            await photo(c+'_pied')
            await photo(c+'_pad',"const R=T.pad.R,a=R.m(-6,-34),b=R.m(14,0);c.position.set(X+a[0],13,a[1]);c.lookAt(X+b[0],0,b[1])")
            await photo(c+'_dj',"const R=T.pad.R,a=R.m(P.dj[0]-6,P.dj[1]-5),b=R.m(P.dj[0]+3,P.dj[1]);c.position.set(X+a[0],2.2,a[1]);c.lookAt(X+b[0],1.4,b[1])")
            await photo(c+'_gr',"const g=P.gradins[0],a=g.R.m(-20,-16),b=g.R.m(6,2);c.position.set(X+a[0],3.4,a[1]);c.lookAt(X+b[0],4.5,b[1])")
            await photo(c+'_gr2',"const g=P.gradins[0],a=g.R.m(-4,-5),b=g.R.m(6,2);c.position.set(X+a[0],2.4,a[1]);c.lookAt(X+b[0],4.5,b[1])")
            await photo(c+'_lac',"const L=T.lac;c.position.set(X+L.x+26,12,L.z+34);c.lookAt(X+L.x-3,-1,L.z-2)")
            await photo(c+'_ferme',"const E=P.enclos[0];c.position.set(X+E[0]+6,3,E[1]+8);c.lookAt(X+E[0]-1,-.4,E[1])")
        print('erreurs',er[:6]);await b.close()
asyncio.run(main())

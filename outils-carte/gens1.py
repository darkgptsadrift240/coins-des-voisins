exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8890,larg=1700,haut=900);ev=p.evaluate
        await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>__j.bord.gens.length>18",timeout=90000);await ev("()=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment('jour');__j.avancer(4,.05)}")
        await ev("""async()=>{const m=await import('/jeu-essai/foule.js');const N=['fs2','fflam','fjess','f1','f2','f3','f4','f5','f8','f12','f13','f17','fp','fchef','bucheron','m1','m2','m5','m8','m12','m16','m18','m20','jardin','chantier'];const G=__j.bord.groupe();window.TR=[];let i=0;for(const n of N){const I=await m.personne(n);I.racine.position.set(-12+(i%13)*1.0,0,-14-Math.floor(i/13)*2.2);I.racine.position.y=Math.floor(i/13)*2.1;I.racine.rotation.y=0;G.add(I.racine);I.jouer((n[0]==='f'?'f':'m')+'_idle_neutral_01');I.maj(.01);let t=0;I.racine.traverse(o=>{if(o.geometry)t+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3});TR.push([n,Math.round(t)]);i++}}""")
        await ev("()=>{const c=__j.cam;__j.montrer();c.clearViewOffset();const g=__j.bord.groupe();c.position.set(2400-6,2.0+g.position.y,-4.6);c.lookAt(2400-6,2.0+g.position.y,-14);c.fov=44;c.updateProjectionMatrix();__j.R.render(g.parent,c)}");await p.screenshot(path='/tmp/gens.jpg',type='jpeg',quality=88);print(await ev("()=>TR"));await b.close()
asyncio.run(main())

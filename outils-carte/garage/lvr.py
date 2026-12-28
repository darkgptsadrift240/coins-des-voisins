exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        tel=len(sys.argv)>1
        b,p=await chezmoi(pw,390 if tel else 1280,780 if tel else 720,tel=tel,prep="localStorage.setItem('chezmoi_circuit',JSON.stringify({tours:{croix:80,montmagny:90},permis:{'croix:arret':{m:3,t:14},'croix:courbe':{m:2,t:19}},drift:{croix:5200}}));");ev=p.evaluate
        print(await ev("()=>{const L=__j.livret;L.fait('course');L.fait('course');L.fait('podium');L.fait('roule',1800);L.fait('trail');L.fait('trail');L.fait('rallye');L.fait('rallye');L.fait('derby');L.verifier();return JSON.stringify(L.etat())}"))
        await ev("()=>{for(let i=0;i<4;i++)__j.avancer(1,.05);document.getElementById('blivret').click()}");await photo(p,'lvr0')
        await ev("()=>document.querySelector('#livret [data-chapitre=permis]').click()");await photo(p,'lvr1')
        print(await ev("()=>JSON.stringify(__j.livret.ecussons().map(c=>c.id))"))
        # un écusson sur un char
        await ev("()=>{document.querySelector('#livret').hidden=true;__j.voyager(3,11.5,0);__j.ajouter('camion');const g=__j.items.dehors.at(-1);g.position.set(4,0,14);g.rotation.y=.9;__j.choisir(null);window.G_=g}")
        await p.wait_for_function("()=>!G_.userData.int.getObjectByName('reserve')",timeout=30000)
        print(await ev("()=>{__j.livrees.changer('camion',[{f:'ec:bouette',o:'cote',x:-3,y:-6,t:14,r:0,e:100,c:'#ffffff',d:'#111111'},{f:'ec:bouette',o:'dessus',x:-31,y:0,t:18,r:90,e:100,c:'#ffffff',d:'#111111'}]);return __j.livrees.poser(G_.userData.int,'camion')}"))
        await ev("""()=>{__j.avancer(1,.02);__j.montrer();const c=__j.cam,g=G_.position;let s=__j.persos.dehors.g;while(s.parent)s=s.parent;c.position.set(g.x+2.4,2.1,g.z+1.6);c.lookAt(g.x,.6,g.z);c.fov=50;c.updateProjectionMatrix();c.updateMatrixWorld();__j.persos.dehors.g.visible=false;__j.R.render(s,c);__j.R.render(s,c);window.im_=__j.R.domElement.toDataURL('image/jpeg',.9)}""")
        import base64;open('/tmp/im/lvr2.jpg','wb').write(base64.b64decode((await ev("()=>im_")).split(',')[1]))
        print(erreurs()[:4]);await b.close()
jouer(main)

exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1280,720);ev=p.evaluate
        Q=(sys.argv+['turbo,camion,vus'])[1].split(',');KI=(sys.argv+['','0,1,2'])[2].split(',') if len(sys.argv)>2 else ['0','1','2']
        await ev("()=>{const G=__j.grand;window.f_=0;Promise.resolve(G.entrer?.()).then(()=>window.f_=1)}") if False else None
        for q,cle in enumerate(Q):
            await ev("c=>{__j.voyager(3,11.5+0,0);__j.ajouter(c);const g=__j.items.dehors.at(-1);g.position.set(4,0,14);g.rotation.y=.9;__j.choisir(null);window.G_=g}",cle)
            await p.wait_for_function("()=>!G_.userData.int.getObjectByName('reserve')",timeout=30000)
            r=await ev("""async([c,i])=>{const m=await import('./livree.js?v=2612280323');const L=__j.livrees;L.changer(c,m.KITS[i][1]('#c1121f'));const ok=L.poser(G_.userData.int,c);return[ok,L.liste(c).length]}""",[cle,int(KI[q%len(KI)])]);print(cle,r)
            for a,v in enumerate(([3.4,2.3,1.2],[-2.4,2.2,3.2])):
                await ev("""v=>{__j.avancer(1,.02);__j.montrer();const c=__j.cam,g=G_.position;let s=__j.persos.dehors.g;while(s.parent)s=s.parent;c.position.set(g.x+v[0],v[1],g.z+v[2]);c.lookAt(g.x,.6,g.z);c.fov=46;c.updateProjectionMatrix();c.updateMatrixWorld();__j.persos.dehors.g.visible=false;__j.R.render(s,c);__j.R.render(s,c);window.im_=__j.R.domElement.toDataURL('image/jpeg',.9)}""",v)
                import base64;open(f'/tmp/im/lv{q}{a}.jpg','wb').write(base64.b64decode((await ev("()=>im_")).split(',')[1]))
            await ev("()=>{const i=__j.items.dehors.indexOf(G_);__j.items.dehors.splice(i,1);G_.removeFromParent()}")
        print(erreurs()[:4]);await b.close()
jouer(main)

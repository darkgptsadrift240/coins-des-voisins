# photos des vrais intérieurs, vues de la vitrine → m/vit/*.jpg
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64,os
os.makedirs('/home/claude/drift/jeu-essai/m/vit',exist_ok=True)
VUE="""([pos,vis,W,H,fov])=>{const J=__j;let s=J.persos.dehors.g.parent;while(s.parent)s=s.parent;const T=window.TH,c=J.cam.clone(),R=J.R;c.fov=fov;c.aspect=W/H;c.near=.05;c.far=80;c.updateProjectionMatrix();c.position.set(...pos);c.lookAt(...vis);c.updateMatrixWorld();const v=J.persos.dehors.g.visible;J.persos.dehors.g.visible=false;const sz=[R.domElement.width,R.domElement.height],pr=R.getPixelRatio();R.setPixelRatio(1);R.setSize(W,H,false);R.render(s,c);const d=R.domElement.toDataURL('image/jpeg',.86);R.setPixelRatio(pr);R.setSize(sz[0]/pr,sz[1]/pr,false);J.persos.dehors.g.visible=v;return d}"""
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8976,larg=1280,haut=720);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{__j.R.setAnimationLoop(null)}");await ev("async()=>{await __j.allerRoute('route');__j.avancer(3,.05)}")
        L=await ev("()=>{const V={};for(const l of __j.chemin.lots()){const p=__j.chemin.portes?.()}return 1}") if 0 else None
        ids=await ev("()=>{const o={};for(const l of __j.chemin.lots()){if(['epicerie','pharmacie','resto','casse','sousmarin','magasin','quincaillerie','mairie','poste','salon','moto','caserne','station'].includes(l.sorte)&&!o[l.style])o[l.style]=[l.x+Math.sin(l.t)*(l.d/2+1.6)+Math.cos(l.t)*(l.pe||0),l.z+Math.cos(l.t)*(l.d/2+1.6)-Math.sin(l.t)*(l.pe||0),l.t]}return o}")
        for sty,(x,z,t) in ids.items():
            await ev("([x,z,t])=>{__j.voyager(7000+x,z,t+Math.PI);__j.avancer(3,.05)}",[x,z,t])
            a=await ev("()=>{const p=__j.persos.dehors.g.position;let q=null;for(let r=0;r<6&&!q;r+=.5)for(let i=0;i<8&&!q;i++){const X=p.x+Math.sin(i*.785)*r,Z=p.z+Math.cos(i*.785)*r;q=__j.chemin.actions(X,Z).find(a=>a[0].includes('Entrer'))}if(q){q[1]();return q[0]}return null}")
            if not a: print(sty,'pas de porte');continue
            try: await p.wait_for_function("()=>__j.salles.actif()||__j.depan?.actif?.()",timeout=30000)
            except Exception: print(sty,'entre pas',a);continue
            await p.wait_for_timeout(2500);await ev("()=>__j.avancer(12,.05)")
            g=await ev("()=>{if(__j.salles.actif()){const S=__j.salles.salle();return[S.id,S.d.W,S.d.D,S.d.HT||3.4,__j.salles.X0,S.Z0]}const D=__j.depan;return['depanneur',6,5,3,D.X0||0,D.Z0||0]}")
            i,W,D,H,X,Z=g;print(sty,g)
            d=await ev(VUE,[[X,1.62,Z+D-.12],[X,1.30,Z-D],1024,448,46]);open(f'/home/claude/drift/jeu-essai/m/vit/{sty}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
            await ev("()=>{const S=__j.salles.actif()&&__j.salles.salle();if(S){__j.persos.dehors.g.position.set(__j.salles.X0+S.px,0,S.Z0+S.d.D-.9);__j.avancer(2,.05);const p=__j.persos.dehors.g.position;const a=__j.salles.actions(p.x-7000,p.z).find(a=>a[0].includes('Sortir'));a&&a[1]()}}");await p.wait_for_timeout(700)
        await b.close()
asyncio.run(main())

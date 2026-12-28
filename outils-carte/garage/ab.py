exec(open('/home/claude/drift/L.py').read())
import base64
# les deux bâtisses à l’essai : de la rue, pis d’en haut
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1100,760,prep="localStorage.setItem('chezmoi_saison','2');");ev=p.evaluate
        p.on('console',lambda m:'ESSAI' in m.text and print(m.text))
        async def att(f,s=40):
            for _ in range(int(s/.3)):
                await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;(async()=>{await __j.allerRoute('route');window.f_=1})()}");await att("()=>window.f_")
        await ev("()=>__j.meteo.choisir('soleil')")
        x,z=634,-3124
        await ev("([x,z])=>{window.f_=0;(async()=>{__j.voyager_(7000+x,z,0);await __j.chemin.preparer(x,z);window.f_=1})()}",[x,z]);await att("()=>window.f_",25)
        await ev("async n=>{for(let i=0;i<n;i++){__j.avancer(6,.05);await new Promise(r=>setTimeout(r,8))}}",70)
        L=await ev("()=>{const M=[];const C=__j.chemin;const f=C.lots?.()||[];for(const l of f)if(Math.hypot(l.x-634,l.z+3110)<95&&l.vrai)M.push([l.sorte,l.style,+l.x.toFixed(1),+l.z.toFixed(1),+l.t.toFixed(2),+l.w.toFixed(1),+l.d.toFixed(1),l.prof]);return M}");print(L)
        vue="""async([x,z,h,cx,cz,ch,fov])=>{const P=__j.persos.dehors.g;P.visible=false;const cam=__j.cam.clone();cam.fov=fov;cam.aspect=1600/1000;cam.near=.3;cam.far=1200;cam.updateProjectionMatrix();let o=P;while(o.parent)o=o.parent;const y0=P.position.y;const Y=(a,b)=>__j.chemin.dy?__j.chemin.dy(7000+a,b):0;if(h>60)cam.up.set(0,0,-1);cam.position.set(7000+x,Y(x,z)+h,z);cam.lookAt(7000+cx,Y(cx,cz)+ch,cz+(h>60?-.01:0));cam.updateMatrixWorld();const R=__j.R;R.setRenderTarget(null);R.setSize(1600,1000,false);R.render(o,cam);return R.domElement.toDataURL('image/jpeg',.92)}"""
        V=json.loads(sys.argv[1]) if len(sys.argv)>1 else [[634,-3124,1.7,662,-3118,3,62],[634,-3095,95,634,-3095,0,55]]
        for i,v in enumerate(V):
            u=await ev(vue,v);open(f'/tmp/im/ab{i}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
        print(erreurs()[:4]);await b.close()
jouer(main)

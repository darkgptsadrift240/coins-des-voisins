# jour, soir, nuit : partout où ça compte, pis tout revient comme avant
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8854);ev=p.evaluate;err=[];p.on('pageerror',lambda e:(err.append(str(e)[:300]),print('ERR',str(e)[:400])))
        await ev("()=>{__j.R.setAnimationLoop(null);let s=__j.persos.dehors.g;while(s.parent)s=s.parent;window.S=s;window.L=()=>{let h=null;S.traverse(n=>{if(n.isHemisphereLight&&!h)h=n});const u=S.userData.soleil;return JSON.stringify([!!S.background,!!S.environment,S.fog.color.getHexString(),u.color.getHexString(),+u.intensity.toFixed(2),h.color.getHexString(),+h.intensity.toFixed(2)])};__j.avancer(5,.05)}")
        jour=await ev("L");await ev("()=>{__j.heure.choisir('nuit');__j.avancer(3,.05)}");nuit=await ev("L");ok('la nuit change le ciel et la lumière',nuit!=jour and nuit.startswith('[false,false'),nuit)
        await ev("()=>__j.allerRive('')");await p.wait_for_function("()=>__j.persos.dehors.g.position.x>2000&&__j.bord.pret()",timeout=60000);await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(10,.05)}");rive=await ev("L")
        await ev("()=>{__j.voyager(0,3,Math.PI);__j.avancer(6,.05)}");r=await ev("L");ok('de retour du bord de l’eau : encore la nuit, pareil',r==nuit,[r,nuit])
        await ev("()=>{__j.heure.choisir('jour');__j.avancer(3,.05)}");r=await ev("L");ok('le jour revient exactement comme avant',r==jour,[r,jour])
        await ev("()=>{__j.heure.choisir('nuit');__j.avancer(2,.05)}");await ev("()=>__j.allerGolf()");await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(6,.05)}");g=await ev("L");await ev("()=>{__j.heure.choisir('jour');__j.avancer(3,.05)}");ok('changer l’heure au golf ne dérange pas le golf',await ev("L")==g,g)
        await ev("()=>{__j.voyager(0,3,Math.PI);__j.avancer(6,.05)}");r=await ev("L");ok('pis chez nous c’est le jour',r==jour,[r,jour])
        await ev("()=>__j.allerRoute('route','')");await p.wait_for_function("()=>__j.chemin.pret()&&__j.persos.dehors.g.position.x>2900",timeout=60000);await ev("()=>{__j.R.setAnimationLoop(null);__j.heure.choisir('nuit');__j.avancer(6,.05)}")
        r=await ev("()=>{let v=0;S.traverse(o=>{if(o.isInstancedMesh&&o.visible&&o.material.blending===2&&o.count>40)v++});return v}");ok('les ronds de lumière sont là la nuit',r>=1,r)
        await ev("()=>{__j.heure.choisir('jour');__j.avancer(3,.05)}");r=await ev("()=>{let v=0;S.traverse(o=>{if(o.isInstancedMesh&&o.visible&&o.material.blending===2&&o.count>40)v++});return[v,L()]}");ok('pis plus le jour',r[0]==0 and r[1]==jour,r)
        await ev("()=>{document.getElementById('bheure').click()}");ok('le bouton du menu tourne',await ev("()=>/Soir/.test(document.getElementById('bheure').textContent)"),await ev("()=>document.getElementById('bheure').textContent"))
        ok('aucune erreur',not err,err[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

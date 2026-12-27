# photo de n'importe où : vue(p, pos, vise, fichier)
async def vue(p,pos,vis,f,q=88):
    await p.evaluate("""([pos,vis])=>{const J=__j,S=J.persos.dehors.g.parent;let s=S;while(s.parent)s=s.parent;const c=J.cam,o=c.position.clone(),r=c.quaternion.clone();c.position.set(...pos);c.lookAt(...vis);c.updateMatrixWorld();s.userData.soleil&&0;J.R.render(s,c);window.__im=J.R.domElement.toDataURL('image/jpeg',.88);c.position.copy(o);c.quaternion.copy(r)}""",[pos,vis])
    import base64;d=await p.evaluate("()=>window.__im");open(f,'wb').write(base64.b64decode(d.split(',')[1]))

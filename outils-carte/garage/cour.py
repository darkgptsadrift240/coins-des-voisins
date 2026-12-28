exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1000,600,prep="localStorage.setItem('chezmoi_saison','2');");ev=p.evaluate
        await ev("()=>{__j.allerCour()}");await p.wait_for_timeout(3000);await ev("()=>{for(let i=0;i<40;i++)__j.avancer(1,.05);__j.montrer()}")
        L=await ev("""()=>{let s=__j.persos.dehors.g;while(s.parent)s=s.parent;const L=[];s.traverse(q=>{let v=true,a=q;while(a){if(!a.visible)v=false;a=a.parent}if(!v||!q.isMesh)return;const g=q.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(q.matrixWorld);if(q.isInstancedMesh){q.computeBoundingBox?.();b.copy(q.boundingBox||b).applyMatrix4(q.matrixWorld)}if(b.max.x<-80||b.min.x>80)return;L.push([q.name||'',q.material.name||'',q.material.color?.getHexString(),(q.material.map?.source?.data?.src||'').slice(-22),q.count||0,g.attributes.position.count,[b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].map(v=>+v.toFixed(1)),q.parent?.name||''])});return L}""")
        for l in sorted(L,key=lambda a:-(a[6][3]-a[6][0])*(a[6][5]-a[6][2]))[:70]: print(l)
        print(len(L));await b.close()
jouer(main)

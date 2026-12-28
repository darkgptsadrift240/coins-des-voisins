exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,640,360,prep="localStorage.setItem('chezmoi_saison','2');");ev=p.evaluate
        await ev("()=>{for(let i=0;i<10;i++)__j.avancer(1,.05)}");await p.wait_for_timeout(1500)
        print(await ev("""()=>{let s=__j.persos.dehors.g;while(s.parent)s=s.parent;const L=[];s.traverse(q=>{let v=true,a=q;while(a){if(!a.visible)v=false;a=a.parent}if(!v||!q.isMesh)return;const g=q.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const r=g.boundingSphere.radius*Math.max(...q.matrixWorld.getMaxScaleOnAxis?[q.matrixWorld.getMaxScaleOnAxis()]:[1]);if(r>90||q.isInstancedMesh&&q.count>20)L.push([q.name,q.material.name,q.material.type,Math.round(r),q.count||0,q.material.color?.getHexString(),q.parent?.name,q.material.map?.source?.data?.src?.slice(-24)||''])});return L}"""))
        await b.close()
jouer(main)

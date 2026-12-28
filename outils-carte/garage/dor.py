exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,900,600);ev=p.evaluate
        for i in range(30): await ev("()=>{for(let i=0;i<5;i++)__j.avancer(1,.05)}");await p.wait_for_timeout(200)
        for x,z in((-612,6),(7000,20),(0,5),(1500,0),(2400,0),(12000,0)):
            await ev("([x,z])=>{const P=__j.persos.dehors.g.position;P.x=x;P.z=z;for(let i=0;i<50;i++)__j.avancer(1,.05)}",[x,z]);await p.wait_for_timeout(1500)
            await ev("()=>{for(let i=0;i<50;i++)__j.avancer(1,.05)}")
            print(x,await ev("""()=>{const D=__j.dortoir,o=[];if(!D)return'pas de dortoir';const mn=[1e9,-1e9];for(const g of D.lits){if(Math.abs(g.position.x)>60)continue;let a=1e9,b=-1e9;g.updateMatrixWorld(true);g.traverse(q=>{if(!q.isMesh)return;if(q.isInstancedMesh){const m=q.matrix.clone();for(let i=0;i<q.count;i+=Math.max(1,q.count>>5)){q.getMatrixAt(i,m);const x=m.elements[12]+q.matrixWorld.elements[12];if(m.elements[0]||m.elements[5]){a=Math.min(a,x);b=Math.max(b,x)}}return}q.geometry.boundingSphere||q.geometry.computeBoundingSphere();const x=q.geometry.boundingSphere.center.x+q.matrixWorld.elements[12];a=Math.min(a,x);b=Math.max(b,x)});if(b>a-1&&(a<-300||b>300))o.push([g.name||g.type,g.children.length,Math.round(a),Math.round(b)])}return JSON.stringify([D.lits.size,o])}"""))
        await b.close()
jouer(main)

# le dortoir pis les matrices figées : rien de mal placé, rien qui manque, à chaque place
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import os
V="""()=>{const J=__j;let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;S.updateMatrixWorld();const A=new Map();S.traverseVisible(o=>A.set(o,o.matrixWorld.elements.slice()));const T=S.matrixAutoUpdate;const L=[];S.traverse(o=>{});
 const f=o=>{if(o!==S){const p=o.parent.matrixWorld,m=o.matrixWorld.clone().multiplyMatrices(p,o.matrixAutoUpdate?(o.updateMatrix(),o.matrix):o.matrix);const a=A.get(o);if(a&&!o.isCamera){let d=0;for(let i=0;i<16;i++)d=Math.max(d,Math.abs(a[i]-m.elements[i]));if(d>.01)L.push([o.name||o.type,o.material?.name||'',o.parent.name||'',+d.toFixed(2),Math.round(m.elements[12]),Math.round(m.elements[14])])}o.matrixWorld.copy(m)}for(const c of o.children)f(c)};f(S);
 let n=0,v=0;S.traverse(()=>n++);S.traverseVisible(()=>v++);return{mal:L.length,ex:L.slice(0,8),objets:n,visibles:v,dodo:J.dortoir.lits.size,x:Math.round(J.persos.dehors.g.position.x)}}"""
async def main():
    async with async_playwright() as pw:
        E=[];b,p=await ouvrir(pw,int(os.environ.get('PORT','8994')),larg=700,haut=500);ev=p.evaluate;p.on('pageerror',lambda e:E.append(str(e)[:300]))
        await ev("()=>{__j.R.setAnimationLoop(null);for(let i=0;i<40;i++)__j.avancer(1,.05);__j.montrer()}");print('cour',await ev(V));await p.screenshot(path='/tmp/d_cour.jpg',type='jpeg')
        await ev("async()=>{const J=__j;await J.allerRoute('route');J.voyager(J.chemin.X-60,-210,0);await J.chemin.preparer(J.chemin.X-60,-210);for(let i=0;i<60;i++)J.avancer(1,.05);J.montrer()}");print('village',await ev(V));await p.screenshot(path='/tmp/d_vil.jpg',type='jpeg')
        await ev("async()=>{const J=__j,X=J.chemin.X;for(let i=0;i<14;i++){J.voyager(X-60+i*90,-210-i*180,0);await J.chemin.preparer(X-60+i*90,-210-i*180);J.avancer(8,.05)}J.montrer()}");print('loin',await ev(V))
        await ev("()=>{__j.voyager(3,11.5,0);__j.avancer(30,.05);__j.montrer()}");print('retour',await ev(V));await p.screenshot(path='/tmp/d_retour.jpg',type='jpeg')
        for x,z in((-800,60),(2400,0),(-800,60),(3,11.5)):
            await ev("([x,z])=>{__j.voyager(x,z,0);__j.avancer(30,.05);__j.montrer()}",[x,z]);print(x,await ev(V));await p.screenshot(path=f'/tmp/d_{abs(int(x))}.jpg',type='jpeg')
        print('ERR',E);await b.close()
asyncio.run(main())

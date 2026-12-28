exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        sa=(sys.argv+['3'])[1]
        b,p=await chezmoi(pw,1280,720,prep="localStorage.setItem('chezmoi_saison','"+sa+"');localStorage.removeItem('chezmoi_neige');");ev=p.evaluate
        await ev("()=>{for(let i=0;i<20;i++)__j.avancer(1,.05)}");await p.wait_for_timeout(1500)
        await ev("()=>document.getElementById('bneige').click()");await ev("()=>document.getElementById('npelle').click()");await p.wait_for_timeout(4000)
        await ev("()=>{for(let i=0;i<30;i++)__j.avancer(1,.05);__j.montrer()}")
        print(await ev("""()=>{const g=__j.neige.groupe,c=[];let q=g;while(q){c.push(q.type+':'+q.name+':'+q.visible+':'+q.children.length);q=q.parent}return JSON.stringify([c,g.children.map(o=>o.type+(o.count||'')),g.position.y,[0,5,20].map(i=>{const t=g.children[4],m=t.matrix.clone();t.getMatrixAt(i,m);return m.elements.map(v=>+v.toFixed(2))}),g.children[4].layers.mask,g.children[4].visible,g.children[4].material.visible,g.children[4].material.opacity,(()=>{let q=__j.persos.dehors.g;while(q.parent)q=q.parent;return q===g.parent})()])}"""))
        await ev("""()=>{const P=__j.persos.dehors;P.g.position.x=-611.5;P.g.position.z=-11;P.cap=2.4;for(let i=0;i<6;i++)__j.avancer(1,.05);__j.montrer()}""");await p.wait_for_timeout(300);await photo(p,'rb'+sa)
        await b.close()
jouer(main)

exec(open('/home/claude/drift/L.py').read())
import base64
async def main():
    async with async_playwright() as pw:
        sa=(sys.argv+['3'])[1]
        b,p=await chezmoi(pw,1280,720,prep="localStorage.setItem('chezmoi_saison','"+sa+"');localStorage.removeItem('chezmoi_neige');");ev=p.evaluate
        await ev("()=>{for(let i=0;i<20;i++)__j.avancer(1,.05)}");await p.wait_for_timeout(1500)
        await ev("()=>document.getElementById('bneige').click()");await ev("()=>document.getElementById('npelle').click()");await p.wait_for_timeout(4000)
        await ev("()=>{for(let i=0;i<30;i++)__j.avancer(1,.05)}")
        r=await ev("""()=>{__j.montrer();const g=__j.neige.groupe,s=g.parent,c=__j.cam;let n=0;s.traverse(o=>{if(o===g.children[4])n++});c.position.set(-617,7,-20);c.lookAt(-606,0,-13);c.far=900;c.updateProjectionMatrix();c.updateMatrixWorld();const out=[];for(const v of[0,1]){g.children[4].material.color.set(v?'#ff00ff':'#ffffff');__j.R.render(s,c);out.push(__j.R.domElement.toDataURL('image/jpeg',.9))}return[n,g.visible,g.parent===s,s.children.includes(g),...out]}""")
        print(r[:4])
        for i in(0,1):open(f'/tmp/im/rc{i}.jpg','wb').write(base64.b64decode(r[4+i].split(',')[1]))
        await b.close()
jouer(main)

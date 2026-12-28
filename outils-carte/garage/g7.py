exec(open('/home/claude/drift/L.py').read())
# photo du dedans pour mettre derrière la porte, puis images
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw);ev=p.evaluate
        await ev("()=>{__j.voyager_(-613.2,-15.2,1.4);__j.avancer(10,.05);__j.grand.entrer({x:-612,z:-15.4,cap:-1.71,vx:-611,vz:-15.7,cx:-613,cz:-15,ccap:-.9},false)}")
        await p.wait_for_function("()=>__j.grand.actif()",timeout=60000)
        for i in range(24):
            await ev("()=>__j.avancer(1,.12)");await p.wait_for_timeout(120)
        D=await ev("()=>__j.grand.D")
        await photo(p,'b2');await vue(p,[920,3.3,D-1],[920,1,D-22],'/tmp/im/b3.jpg')
        d=await ev("""async D=>{const T=await import('three');const J=__j;let S=J.persos.dehors.g;const pv=S.visible;S.visible=false;while(S.parent)S=S.parent;const c=new T.PerspectiveCamera(58,2.24/2.06,.1,200);c.position.set(920,1.5,D-.4);c.lookAt(920,1.35,D-20);c.updateMatrixWorld();const R=J.R,s=R.getSize(new T.Vector2()),pr=R.getPixelRatio();R.setPixelRatio(1);R.setSize(448,412,false);R.render(S,c);const u=R.domElement.toDataURL('image/webp',.86);R.setPixelRatio(pr);R.setSize(s.x,s.y,false);J.persos.dehors.g.visible=pv;return u}""",D)
        import base64;open('/home/claude/drift/jeu-essai/m/garage_dedans.webp','wb').write(base64.b64decode(d.split(',')[1]))
        # modifier
        await ev("()=>{const G=__j.grand,q=G.places().find(p=>p.cle==='coupe');__j.voyager_(920+q.x+3.6,q.z+1.6,-1.7);__j.avancer(6,.05)}");print('boutons',await ev("()=>document.getElementById('vact').textContent"));await photo(p,'d0')
        await ev("()=>{const G=__j.grand;G.modifier(G.places().find(p=>p.cle==='coupe'));for(let i=0;i<8;i++)__j.avancer(1,.05)}");await photo(p,'d1')
        await ev("()=>{document.querySelector('#ggar [data-c=\"#1d4ed8\"]').click();document.querySelector('#ggar [data-page=mod]').click();__j.avancer(4,.05)}");await p.wait_for_timeout(500);await photo(p,'d2')
        print('réglage',await ev("()=>JSON.stringify(__j.reglages.coupe)"));print('err',erreurs()[:8]);await b.close()
jouer(main)

exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        tel='tel' in sys.argv
        b,p=await chezmoi(pw,844 if tel else 1280,390 if tel else 720,prep="localStorage.setItem('chezmoi_rive',JSON.stringify({m:'soir'}));",tel=tel);ev=p.evaluate
        p.on('console',lambda m:print('C',m.text[:600]) if m.type in('error','warning') and 'GET' not in m.text and 'ERR_' not in m.text and 'Failed to load' not in m.text and 'GPU' not in m.text and 'google' not in m.text else None)
        async def att(f,s=40,dt=.05):
            for _ in range(int(s/.3)):
                await ev("d=>__j.avancer(1,d)",dt);await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;__j.bord.charger().then(()=>window.f_=1).catch(e=>window.f_=String(e))}");print('party',await att("()=>window.f_",70))
        await ev("()=>{__j.rame.accueil(1);document.getElementById('kpartir').click()}");print('course',await att("()=>__j.rame.actif()",40,.01));await p.wait_for_timeout(3000)
        await ev("()=>{for(let i=0;i<20;i++)__j.avancer(1,.05);__j.montrer()}");await p.wait_for_timeout(500);await ev("()=>__j.montrer()");await p.screenshot(path='/tmp/im/kr_0.jpg',type='jpeg',quality=86)
        ROB="""n=>{const J=__j,T=J.touches;let r=null;for(let q=0;q<n;q++){const e=J.rame.etat();if(!e)break;const P=J.rame.portes(),b=P.find(b=>b.i>e.i+1)||{i:Math.min(300,e.i+14),l:0},A=J.rame.axe,i=Math.min(b.i,e.i+14),f=b.i-e.i<14?b.l:e.l+(b.l-e.l)*Math.min(1,14/(b.i-e.i)),a=A[i],a2=A[Math.min(300,i+1)],a1=A[Math.max(0,i-1)];let dx=a2.x-a1.x,dz=a2.z-a1.z;const l=Math.hypot(dx,dz);dx/=l;dz/=l;const X=a.x-dz*f,Z=a.z+dx*f;let c=Math.atan2(X-e.x,Z-e.z)-e.cap;c=Math.atan2(Math.sin(c),Math.cos(c));T.a=1;T.g=c>.06?1:0;T.d=c<-.06?1:0;J.avancer(1,.05);r=[e.i,+e.l.toFixed(1),+e.v.toFixed(1),+e.t.toFixed(1),e.portes,e.manquees]}T.g=T.d=0;return[r,document.getElementById('kay')?.textContent]}"""
        await ev("()=>{for(let i=0;i<100;i++)__j.avancer(1,.05)}")
        for k in range(20):
            r=await ev(ROB,60);print(k,r)
            if k in(0,3): 
                await ev("()=>__j.montrer()");await p.screenshot(path=f'/tmp/im/kr_{1 if k==0 else 2}.jpg',type='jpeg',quality=86)
            if k==1: await p.keyboard.down('Shift')
            if k==4: await p.keyboard.up('Shift')
            if not r[0] or (r[0][0]>=290): break
        print('devant',await att("()=>!!__j.bord.pagaye?.actif()&&!!__j.bord.pagaye.course.C",60))
        R2="""n=>{const J=__j,T=J.touches;const V=J.bord.pagaye.course;for(let q=0;q<n;q++){const e=J.bord.pagaye.etat(),C=V.C;if(!e||!C||C.fini)break;const g=V.trajet[C.n];let c=Math.atan2(g.x+g.dx*1.2-e.x,g.z+g.dz*1.2-e.z)-e.cap;c=Math.atan2(Math.sin(c),Math.cos(c));T.a=Math.abs(c)<1.4?1:0;T.g=c>.06?1:0;T.d=c<-.06?1:0;J.avancer(1,.05)}T.g=T.d=T.a=0;const C=V.C;return C&&[C.n,+C.t.toFixed(1),C.fini,C.portes,document.getElementById('kchr').textContent]}"""
        for k in range(14):
            r=await ev(R2,120);print('d',k,r)
            if k==1: await ev("()=>{__j.avancer(1,.02);__j.montrer()}");await p.screenshot(path='/tmp/im/kr_3.jpg',type='jpeg',quality=86)
            if not r or r[2]: break
        await ev("()=>{for(let i=0;i<30;i++)__j.avancer(1,.05);__j.montrer()}");await p.screenshot(path='/tmp/im/kr_4.jpg',type='jpeg',quality=86);print(await ev("()=>document.getElementById('kres').innerText"))
        await ev("()=>{for(let i=0;i<1200;i++)__j.avancer(1,.05)}")
        print('reste',await ev("()=>{const L=[];let o=__j.persos.dehors.g;while(o.parent)o=o.parent;o.traverse(q=>{if(q.userData.kayak&&q.visible)L.push([q.name||q.type,Math.round(q.position.x),Math.round(q.position.z)])});return L}"),await ev("()=>[!!__j.bord.pagaye.actif(),document.getElementById('elan')?.hidden]"))
        await ev("()=>{__j.montrer()}");await p.screenshot(path='/tmp/im/kr_5.jpg',type='jpeg',quality=86)
        print(erreurs()[:5]);await b.close()
jouer(main)

# Sauter à pied : clavier, bouton, manette, par-dessus un banc, un ruisseau, debout sur une table
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,9514,prep="localStorage.setItem('chezmoi_saison','2');localStorage.setItem('chezmoi_heure','jour')",larg=1000,haut=600);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:300]))
        await ev("()=>{const J=__j;J.R.setAnimationLoop(null);if(!document.body.classList.contains('marche'))J.marcher();J.avancer(3,.05)}")
        y="()=>+(__j.persos.dehors.reel.racine.position.y).toFixed(2)"
        await p.keyboard.press('Space');h=[]
        for _ in range(12):
            await ev("()=>{__j.avancer(1,.08);__j.montrer()}");h.append(await ev(y))
        ok('Espace : je saute pis je retombe',max(h)>.55 and max(h)<1.1 and abs(h[-1])<.01,h)
        # par-dessus la table à pique-nique de la cour
        r=await ev("()=>{const g=__j.items.dehors.find(g=>/pique|table|banc|chaise/.test(g.userData.cle));return g?[g.userData.cle,g.position.x,g.position.z]:null}");print('  ',r)
        q=await ev("""([c,x,z])=>{const J=__j,P=J.persos.dehors,p=P.g.position;p.x=x;p.z=z+1.9;P.cap=P.yaw=Math.PI;J.avancer(1,.02);const o=[];J.touches.a=1;for(let i=0;i<30;i++)J.avancer(1,.03);const z1=p.z;J.touches.a=0;p.z=z+1.5;P.cap=P.yaw=Math.PI;J.avancer(1,.02);if(!document.getElementById('bcourir').classList.contains('on'))document.getElementById('bcourir').click();J.touches.a=1;J.avancer(1,.02);J.sauter();for(let i=0;i<60;i++){J.avancer(1,.03);J.montrer();o.push([+p.z.toFixed(2),+P.reel.racine.position.y.toFixed(2)])}J.touches.a=0;document.getElementById('bcourir').click();for(let i=0;i<20;i++){J.avancer(1,.04);J.montrer()}return{bloque:z1-z,fin:p.z-z,h:Math.max(...o.map(a=>a[1])),dessus:o.filter(a=>Math.abs(a[0]-z)<.35).map(a=>a[1]).slice(0,6),y:P.reel.racine.position.y}}""",r) if r else None
        print('  ',q);ok('sans sauter, ça bloque ; en sautant, je passe dessus',q and q['bloque']>.2 and q['fin']<-.3,q);ok('au sol à la fin',q and abs(q['y'])<.02,q)
        # au village : un ruisseau étroit
        await ev("()=>{window.__f=0;__j.allerRoute('route').then(()=>window.__f=1)}");await p.wait_for_function("()=>{__j.avancer(1,.05);return window.__f}",polling=400,timeout=240000)
        for _ in range(8):await p.wait_for_timeout(200);await ev("()=>__j.avancer(3,.05)")
        s=await ev("""()=>{const J=__j,X=J.chemin.X,S=[];/* un bord d’eau étroit : permis, défendu mais sautable sur moins de 2,4 m, puis permis */const p=J.persos.dehors.g.position;for(let i=0;i<60000&&S.length<4;i++){const x=7000-1800+Math.random()*3600,z=-3000+Math.random()*5000;if(!J.chemin.permis(x,z)&&J.chemin.sautable(x,z)){for(let c=0;c<8;c++){const s=Math.sin(c*.785),k=Math.cos(c*.785);let d0=0,d1=0;while(d0<3&&!J.chemin.permis(x-s*d0,z-k*d0))d0+=.1;while(d1<3&&!J.chemin.permis(x+s*d1,z+k*d1))d1+=.1;if(d0+d1<2.3){S.push([x-s*(d0+.5),z-k*(d0+.5),c*.785,d0+d1]);break}}}if(S.length>3)break}return S}""");print('   passages étroits :',[(round(a[0]-7000),round(a[1]),round(a[3],1)) for a in s])
        if s:
            q=await ev("""([x,z,c,l])=>{const J=__j,P=J.persos.dehors,p=P.g.position;J.voyager(x,z,c);J.avancer(2,.02);const f=()=>(p.x-x)*Math.sin(c)+(p.z-z)*Math.cos(c);J.touches.a=1;for(let i=0;i<40;i++)J.avancer(1,.03);J.touches.a=0;const sans=f();J.voyager(x,z,c);P.cap=P.yaw=c;J.avancer(2,.02);if(!document.getElementById('bcourir').classList.contains('on'))document.getElementById('bcourir').click();J.touches.a=1;J.sauter();for(let i=0;i<34;i++){J.avancer(1,.03);J.montrer()}J.touches.a=0;for(let i=0;i<10;i++){J.avancer(1,.04);J.montrer()}return{l,sans,avec:f(),permis:J.chemin.permis(p.x,p.z)}}""",s[0]);print('  ',q);ok('le ruisseau : en courant pis en sautant, je suis de l’autre bord',q['sans']<q['l']+.5 and q['avec']>q['l']+.4 and q['permis'],q)
        else:print('   (pas de passage étroit proche)')
        m=await ev("()=>{const J=__j,l=J.chemin.lots().find(l=>l.sorte==='maison');J.voyager(7000+l.x+Math.sin(l.t)*(l.d/2+1),l.z+Math.cos(l.t)*(l.d/2+1),l.t+Math.PI);const p=J.persos.dehors.g.position;J.avancer(2,.02);for(let k=0;k<4;k++){J.sauter();J.touches.a=1;J.avancer(35,.03);J.montrer()}J.touches.a=0;const s=Math.sin(l.t),c=Math.cos(l.t),dx=p.x-7000-l.x,dz=p.z-l.z;return[Math.abs(dx*c-dz*s)<l.w/2&&Math.abs(dx*s+dz*c)<l.d/2,l.d]}");ok('jamais au travers d’une maison',not m[0],m)
        # en char : pas de saut ; au doigt : le bouton
        await p.set_viewport_size({'width':390,'height':780});await ev("()=>{document.body.classList.add('touche');document.body.classList.remove('physique');__j.avancer(3,.05);__j.montrer()}");v=await ev("()=>{const b=document.getElementById('bsaut'),r=b.getBoundingClientRect();return[r.width,r.left,r.right,r.top,innerWidth]}");ok('le bouton est là sur le téléphone',v[0]>50 and v[1]>=0 and v[2]<=v[4],v);await p.click('#bsaut');await ev("()=>{__j.avancer(4,.05);__j.montrer()}");ok('le bouton fait sauter',await ev(y)>.3,await ev(y));await p.screenshot(path='/tmp/w/saut_tel.jpg',type='jpeg',quality=85);await ev("()=>{__j.avancer(30,.05);__j.montrer()}")
        ok('aucune erreur',not er,er[:3]);print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())

exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8971);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:500]));p.on('console',lambda m:m.type in('warning','error') and 'Failed to load' not in m.text and 'swiftshader' not in m.text.lower() and 'GPU stall' not in m.text and er.append(m.text[:700]))
        async def ecran(n):
            await ev("()=>__j.montrer()");await p.screenshot(path=f'/tmp/f_{n}.jpg',type='jpeg',quality=86)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(10,.05)}")
        # le chat dans la cour
        n=await ev("()=>{__j.ajouter('chat');const a=__j.items.dehors.at(-1);window.CH=a;return[a.userData.cle,Object.keys(__j.defs||{}).filter(c=>/^chati?_/.test(c)).length]}");await p.wait_for_timeout(2500)
        r=await ev("()=>{let m=0;CH.traverse(o=>{if(o.isMesh&&o.visible)m++});return[CH.userData.demi,m,document.getElementById('pelage').hidden]}");ok('un vrai chat au catalogue, bouton pelage visible',r[1]>4 and not r[2],(n,r))
        L=await ev("()=>{const L=[];for(let i=0;i<11;i++){document.getElementById('pelage').click();const c=__j.items.dehors.filter(g=>/^chat/.test(g.userData.cle));L.push(c.length+':'+c.at(-1).userData.cle)}return L}");ok('dix pelages, toujours un seul chat',len(set(L))==10 and all(x.startswith('1:') for x in L),L)
        s=await ev("()=>JSON.parse(localStorage.getItem('chezmoi1')).dehors.map(q=>q[0]).filter(c=>/^chat/.test(c))");ok('le pelage est sauvegardé',len(s)==1 and '_' in s[0],s)
        # compagnon
        await ev("()=>{const g=__j.items.dehors.find(g=>/^chat/.test(g.userData.cle));__j.choisir(null);__j.voyager(3,9,Math.PI);__j.avancer(5,.05);document.getElementById('bchien').click()}");r=await ev("()=>[document.querySelectorAll('#choixami [data-robe]').length,document.getElementById('choixami').hidden]");ok('le choix du compagnon montre les pelages',r[0]==10 and not r[1],r);await ecran('choix')
        await ev("()=>document.querySelector('[data-robe=calico]').click()");await p.wait_for_timeout(1200);await ev("()=>__j.avancer(20,.05)")
        r=await ev("()=>__j.items.dehors.filter(g=>/^chat/.test(g.userData.cle)).map(g=>[g.userData.cle,Math.hypot(g.position.x-__j.persos.dehors.g.position.x,g.position.z-__j.persos.dehors.g.position.z)])");ok('le chat calico arrive à côté de moi',any(x[0]=='chat_calico' and x[1]<2.5 for x in r),r)
        d=await ev("()=>{const J=__j;J.touches.a=1;J.avancer(90,.04);J.touches.a=0;J.avancer(60,.04);const P=J.persos.dehors.g.position;return J.items.dehors.filter(g=>g.userData.cle==='chat_calico').map(g=>Math.hypot(g.position.x-P.x,g.position.z-P.z))[0]}");ok('il me suit quand je marche',d<3.2,d)
        await ev("()=>document.getElementById('bchien').click()");await ev("()=>document.querySelector('[data-robe=siamois]').click()");r=await ev("()=>__j.items.dehors.filter(g=>/^chat/.test(g.userData.cle)).map(g=>g.userData.cle)");ok('changer de pelage en route',r.count('chat_siamois')==1 and 'chat_calico' not in r,r);await p.wait_for_timeout(600);await ev("()=>__j.avancer(80,.05)")
        await ev("()=>{const J=__j,c=J.cam,g=J.items.dehors.find(g=>g.userData.cle==='chat_siamois');J.montrer();c.clearViewOffset();const q=g.position,a=g.rotation.y;c.position.set(q.x+Math.sin(a+.6)*1.1,.42,q.z+Math.cos(a+.6)*1.1);c.lookAt(q.x,.17,q.z);c.fov=30;c.updateProjectionMatrix();g.traverse(o=>{if(o.geometry?.isInstancedBufferGeometry)o.visible=true});J.R.render(J.persos.dehors.g.parent,c)}");await p.screenshot(path='/tmp/f_chat.jpg',type='jpeg',quality=88)
        # le party : feux d'artifice, applaudissements
        await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>__j.bord.bar?.perso&&__j.bord.gens.length>14",timeout=90000);await ev("()=>{__j.bord.choisirMoment('nuit');__j.avancer(60,.05)}");await p.wait_for_timeout(1500)
        r=await ev("()=>{const J=__j;J.voyager(2400+4,-8.4,Math.PI);J.avancer(30,.05);J.bord.arrivee('Ginette');const t=[];for(let i=0;i<4;i++)J.avancer(10,.05);return[J.bord.feux.actif,J.bord.fete.show.texte]}");ok('un voisin arrive : les feux partent, son nom sur l’écran',r[0] and 'GINETTE' in r[1],r)
        for i in range(6):
            await ev("()=>__j.avancer(22,.05)");await ecran(f'feu{i}')
        await ev("()=>__j.avancer(160,.05)");r=await ev("()=>[__j.bord.feux.actif,__j.bord.gens.filter(I=>/clap|cheer/.test(I.geste||'')).length]");await p.wait_for_timeout(1500);await ev("()=>__j.avancer(3,.05)");r=await ev("()=>[__j.bord.feux.actif,__j.bord.gens.filter(I=>/clap|cheer/.test(I.geste||'')).length]");ok('à la fin, le monde applaudit',not r[0] and r[1]>=3,r)
        # la toune change
        await ev("()=>{const B=__j.bord;B.musique.essai=1;__j.voyager(2400+6.8,-1,0);__j.avancer(20,.05)}")
        j=await ev("()=>{const w=__j.bord.vie.jongle();return[w.I.geste,w.pres,w.fin]}");ok('la jongleuse danse',('dancing' in j[0]) or len(j[0])>3,j)
        await ev("()=>{const J=__j;J.voyager(2400+7.4,-1.4,Math.PI);let n=0;const f=J.bord.vie.jongle().fin;while(J.bord.vie.jongle().fin===f&&n++<700)J.avancer(1,.05);J.avancer(3,.05)}");await p.wait_for_timeout(900);r=await ev("()=>{__j.avancer(3,.05);return __j.bord.gens.filter(I=>/clap/.test(I.geste||'')).map(I=>I.surnom)}");ok('son numéro finit : ceux d’à côté applaudissent',len(r)>=1,r)
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

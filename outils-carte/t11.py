exec(open('/home/claude/drift/t.py').read().split("async def main")[0])

async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8886,larg=1280,haut=720);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:300]));n=[0]
        async def photo():
            await ev("()=>{__j.montrer()}");await p.screenshot(path=f'/home/claude/drift/fe{n[0]}.jpg',type='jpeg',quality=86);n[0]+=1
        async def va(x,z,c=0): await ev("([x,z,c])=>{const P=__j.persos.dehors;P.g.position.x=2400+x;P.g.position.z=z;P.cap=P.yaw=c;__j.avancer(4,.05)}",[x,z,c])
        async def clic(t): return await ev("t=>{const b=[...document.querySelectorAll('#ract button,#rbar button,#rshow button')].find(b=>b.textContent.includes(t));if(b)b.click();return !!b}",t)
        await ev("()=>__j.allerRive('Te v’là')");await ev("()=>{__j.R.setAnimationLoop(null);__j.bord.musique.essai=1;__j.bord.choisirMoment('nuit');__j.avancer(20,.05)}")
        ok('noms posés',await ev("()=>__j.bord.gens.every(I=>I.surnom&&I.etiq)"));await va(6.8,-6.6,0);await ev("()=>__j.avancer(30,.05)");await photo()
        await ev("()=>{__j.bord.fete.show.style='laser';__j.avancer(30,.05)}");await photo();ok('drop',await ev("()=>{__j.bord.fete.drop();__j.avancer(14,.05);return true}"));await photo()
        await va(8.6,-.9,.6);ok('jaser avec quelqu’un',await clic('Jaser avec'));await ev("()=>__j.avancer(20,.05)");ok('sa bulle, pis d’autres choix',await ev("()=>__j.bord.gens.some(I=>I.bulle)&&[...document.querySelectorAll('#ract button')].length>=3"));await photo()
        ok('danser ensemble',await clic('Viens danser'));await ev("()=>__j.avancer(20,.05)");await ev("()=>{const I=__j.bord.fete.ami;__j.bord.fete.actes.photo(I,{x:2408,z:0})}");await p.wait_for_timeout(1600);ok('photo prise',await ev("()=>{const i=document.querySelector('#rphoto img');return !!i&&i.src.length>9000}"));await p.screenshot(path='/home/claude/drift/fe_photo.jpg',type='jpeg',quality=86);await ev("()=>document.getElementById('rphoto').remove()")
        await ev("()=>{__j.bord.choisirMoment('soir');__j.bord.fete.show.style='disco'}");await va(19.4,25.5,3.1416);await ev("()=>__j.avancer(20,.05)");await photo()
        n0=await ev("()=>[__j.items.dehors.length,localStorage.getItem('chezmoi1')]");await va(17.8,11.6,-1.57);ok('gronder',await clic('Faire gronder'));await ev("()=>__j.avancer(20,.05)");ok('embarquer dans un char de l’expo',await clic('Embarquer'));await p.wait_for_function("()=>__j.char_.actif()",timeout=20000);r=await ev("()=>[__j.char_.quel(),__j.pret?.cle,__j.char_.objet().userData.pret]");ok('je suis dedans',r[0]==r[1] and r[2],r);await ev("()=>{__j.touches.a=1;__j.avancer(14,.05);__j.touches.a=0;__j.avancer(4,.05)}");await photo()
        s=await ev("()=>{const d=__j.sauver();return d.dehors.length}");ok('jamais dans ma sauvegarde',s==n0[0],(s,n0[0]))
        await ev("()=>__j.allerCircuit('ovale1','stand')");await ev("()=>__j.avancer(4,.05)");ok('l’essayer sur la piste',await ev("()=>__j.pistes.la()&&__j.char_.objet().userData.pret"))
        await ev("()=>__j.retourMaison()");await ev("()=>__j.avancer(4,.05)");r=await ev("()=>[__j.pret,__j.items.dehors.length,__j.char_.actif(),__j.bord.fete.autos.every(a=>a.obj)]");ok('rendu à l’expo en rentrant',r[0] is None and r[1]==n0[0] and not r[2] and r[3],r)
        # mixer avec le petit écran
        await ev("()=>__j.allerRive('x')");await va(6.6,7.3,3.14);ok('mixer',await clic('Mixer'));await p.wait_for_timeout(300);await ev("()=>{for(let i=0;i<4;i++)__j.montrer();__j.avancer(6,.05);__j.montrer();__j.montrer()}");r=await ev("()=>{const c=__j.R.domElement.getBoundingClientRect(),i=document.querySelector('#rmix iframe').getBoundingClientRect();return[c.width,c.height,c.top,i.top]}");ok('petit écran du party en haut, la console en bas',r[1]<240 and r[3]>=r[2]+r[1]-2,r);await ev("()=>{__j.cam;for(let k=0;k<3;k++)__j.avancer(1,.06)}");await p.wait_for_timeout(1500);await ev("()=>{for(let k=0;k<4;k++)__j.avancer(1,.06);dispatchEvent(new Event('x'));for(let q=0;q<60;q++)__j.montrer();}");await p.screenshot(path='/home/claude/drift/fe_mix.jpg',type='jpeg',quality=86)
        await ev("()=>document.getElementById('rmixf').click()");await ev("()=>__j.avancer(4,.05)");ok('retour au plein écran',await ev("()=>__j.R.domElement.getBoundingClientRect().height===innerHeight"));ok('aucune erreur',not er,er);print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())

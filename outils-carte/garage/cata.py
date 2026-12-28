exec(open('/home/claude/drift/L.py').read())
# télescopes de rêve, Hubble et James-Webb, l'ordi cliquable, les fiches
B=[]
def ok(n,c,i=''): B.append(bool(c));print(('  ok  ' if c else 'ÉCHEC ')+n+('' if c else ' → '+str(i)[:400]),flush=True)
async def main():
    async with async_playwright() as pw:
        tel=len(sys.argv)>1 and sys.argv[1]=='tel';P='t' if tel else 'o'
        b,p=await chezmoi(pw,390 if tel else 1280,844 if tel else 720,tel=tel);ev=p.evaluate;A="n=>{for(let i=0;i<n;i++)__j.avancer(1,.05)}"
        async def att(f,s=60):
            for _ in range(int(s/.4)):
                await ev(A,1);await p.wait_for_timeout(400)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;__j.obs.entrer({x:0,z:0,cap:0}).then(()=>window.f_=1)}");ok('entré',await att("()=>window.f_&&__j.obs.actif()",40));await ev(A,6)
        await ev("()=>{const O=__j.obs;const t0=Date.now();for(let h=0;h<24;h+=.5){O.heure(h);const d=new Date(t0+h*36e5).getHours();if(d>=19||d<5){const a=O.voir('M42');if(a&&a.alt>18)break}}O.ouvrir(1);O.viser('M42');O.tout()}")
        # l'ordi, touché pour vrai avec un doigt
        await ev("()=>{const X=__j.obs.X0,a=-1.9,R=4.1;const x=X+Math.sin(a)*(R-1.75),z=Math.cos(a)*(R-1.75);__j.voyager_(x,z,a)}");await ev(A,12);await photo(p,f'ct{P}0')
        L=await ev("()=>__j.obs.actions(__j.persos.dehors.g.position.x-__j.chemin.X,__j.persos.dehors.g.position.z).map(a=>a[0])");ok('le bouton de l’ordi',any('ordi' in l for l in L),L)
        r=await ev("""()=>{const J=__j;let ec=[];J.obs&&J.persos.dehors.g.parent.traverse(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.material.map?.image?.width===1024&&o.material.map.image.height===600)ec.push(o)});if(!ec.length)return null;const v=ec[0].getWorldPosition(ec[0].position.clone()).project(J.cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight,v.z]}""");print('   écran à',r)
        if r and 0<r[0]<(390 if tel else 1280):
            await (p.touchscreen.tap(r[0],r[1]) if tel else p.mouse.click(r[0],r[1]));await p.wait_for_timeout(1500)
        ok('toucher l’écran ouvre l’ordi',await ev("()=>!!document.querySelector('.cata')"),r)
        if not await ev("()=>!!document.querySelector('.cata')"): await ev("()=>__j.obs.ordi()");await p.wait_for_timeout(1200)
        t=await ev("()=>document.querySelector('.cata').innerText");ok('prix, sites, avis',all(x in t for x in('430','Voir chez','Mon avis','CDK1000','575')),t[:500]);await p.screenshot(path=f'/tmp/im/ct{P}1.jpg',type='jpeg',quality=86)
        ok('pas plus large que l’écran',await ev("()=>{const d=document.querySelector('.cata .dd');return d.scrollWidth<=d.clientWidth+1}"))
        li=await ev("()=>[...document.querySelectorAll('.cata a.b')].map(a=>[a.href,a.target,a.rel])");ok('les liens s’ouvrent à côté',len(li)>25 and all(l[0].startswith('https://') and l[1]=='_blank' and 'noopener' in l[2] for l in li),li[:3]);print('   liens :',len(li))
        await ev("()=>[...document.querySelectorAll('.cata button')].find(b=>/Le rêve/.test(b.textContent)).click()");n=await ev("()=>document.querySelectorAll('.cata .k').length");ok('filtre le rêve : 9 modèles',n==9,n);await p.screenshot(path=f'/tmp/im/ct{P}2.jpg',type='jpeg',quality=86)
        await ev("()=>[...document.querySelectorAll('.cata button')].find(b=>/géants/.test(b.textContent)).click()");await p.wait_for_timeout(300);n=await ev("()=>document.querySelectorAll('.cata .k').length");ok('7 géants et le dessin',n==7 and await ev("()=>document.querySelectorAll('.cata svg polygon').length>200"),n);await p.screenshot(path=f'/tmp/im/ct{P}3.jpg',type='jpeg',quality=86)
        await ev("()=>[...document.querySelectorAll('.cata button')].find(b=>/expliqué/.test(b.textContent)).click()");await p.wait_for_timeout(900);n=await ev("()=>document.querySelectorAll('.cata .fi button').length");ok('32 fiches rangées, chacune une fois',n==32,n);await p.screenshot(path=f'/tmp/im/ct{P}4.jpg',type='jpeg',quality=86)
        # essayer le plus gros
        await ev("()=>{[...document.querySelectorAll('.cata button')].find(b=>/Magasiner/.test(b.textContent)).click();[...document.querySelectorAll('.cata .k')].find(k=>/CDK1000/.test(k.innerText)).querySelectorAll('.bt button')[0].click()}");await ev(A,4);await p.wait_for_timeout(500);await ev(A,2)
        t=await ev("()=>document.getElementById('obso')?.innerText||''");ok('dans le CDK1000','PlaneWave CDK1000' in t and '×109' in t,t[:300]);await ev("()=>__j.obs.foyer(.5)");await ev(A,3);await p.screenshot(path=f'/tmp/im/ct{P}5.jpg',type='jpeg',quality=86)
        g=await ev("()=>__j.obs.gros");ok('le gros télescope est dans la coupole',g==1,g)
        # ça grossit, planète, tous les modèles sans erreur
        r=await ev("async()=>{const m=await import('/jeu-essai/modeles.js?v=2612280323');const L=[];for(const q of[...m.MODELES,...m.MONDE.filter(a=>a.vues)]){__j.obs.tele(q.id);__j.obs.regarder();__j.avancer(1,.05);const t=document.getElementById('obso').innerText;if(!t.includes(q.n))L.push(q.id);__j.obs.lacher()}return[m.MODELES.length,L]}");ok('les %d modèles s’essaient tous'%r[0],not r[1],r)
        for i,(q,c) in enumerate((('hubble','M42'),('webb','M42'),('webb','lune'),('s50','M42'))):
            await ev("([q,c])=>{const O=__j.obs;O.viser(c);O.tele(q);O.regarder();O.foyer(.5)}",[q,c]);await ev(A,2);await p.wait_for_timeout(1400);await ev(A,2);t=await ev("()=>document.getElementById('obso').innerText.replace(/\\n/g,' | ')");print('  ',q,c,':',t[:170]);await p.screenshot(path=f'/tmp/im/ct{P}{6+i}.jpg',type='jpeg',quality=86);await ev("()=>__j.obs.lacher()")
        await ev("()=>{__j.obs.viser('M42');__j.obs.tele('');__j.obs.regarder()}");await ev(A,1);await ev("()=>[...document.querySelectorAll('#obso button')].find(b=>/C’est quoi/.test(b.textContent)).click()");await p.wait_for_timeout(900);t=await ev("()=>document.querySelector('.fci')?.innerText||''");ok('la fiche dans l’oculaire','Orion' in t and 'NGC 1976' in t and 'En ce moment' in t,t[:200]);await p.screenshot(path=f'/tmp/im/ct{P}A.jpg',type='jpeg',quality=86);await ev("()=>{document.querySelector('.fci .x')?.click();__j.obs.lacher()}")
        await ev("()=>{__j.obs.tele('cdk1000');document.getElementById('obsp').hidden=true;const X=__j.obs.X0;__j.voyager_(X+1.7,2.6,-2.55)}");await ev(A,16);await photo(p,f'ct{P}B')
        d=await ev("()=>{const J=__j,X=J.obs.X0-J.chemin.X;return[J.obs.permis(X+1.0,0),J.obs.permis(X+2.2,1.4)]}");ok('on passe pas à travers',d==[False,True],d)
        await ev("()=>{__j.obs.tele('');__j.obs.panneau();__j.avancer(2,.05);__j.montrer()}");await p.wait_for_timeout(300);await p.screenshot(path=f'/tmp/im/ct{P}C.jpg',type='jpeg',quality=86)
        ok('aucune erreur',not erreurs(),erreurs()[:4]);print('%d / %d'%(sum(B),len(B)));await b.close()
jouer(main)

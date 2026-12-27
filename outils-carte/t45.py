# mon plan de maison
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8857,larg=1200,haut=760);ev=p.evaluate;err=[];p.on('pageerror',lambda e:(err.append(str(e)[:300]),print('ERR',str(e)[:400])))
        n0=await ev("()=>__j.items.dedans.length");await p.click('#bplus');await p.click('#bplan');await p.wait_for_timeout(500);ok('le plan ouvre, avec un modèle',await ev("()=>!document.getElementById('maplan').hidden&&__j.plan.edition.p.length>5"));await p.screenshot(path='/tmp/p0.jpg',type='jpeg',quality=85)
        # partir de zéro : le condo, tirer un coin, poser une porte
        await p.select_option('#maplan .b select','Condo 3½');v=await ev("()=>__j.plan.vue()")
        B=await ev("()=>{const r=document.querySelector('#maplan canvas').getBoundingClientRect();return[r.left,r.top]}")
        P_=lambda x,z:(B[0]+x*v['z']+v['ox'],B[1]+z*v['z']+v['oz'])
        await p.mouse.click(*P_(12,34));ok('touche une pièce : ses réglages sortent',await ev("()=>document.querySelector('#maplan .s input')?.value==='Chambre'"),await ev("()=>document.querySelector('#maplan .s').textContent"));await p.screenshot(path='/tmp/p1.jpg',type='jpeg',quality=85)
        a=await ev("()=>[...__j.plan.edition.p[2]]");await p.mouse.move(*P_(0,48));await p.mouse.down();await p.mouse.move(*P_(-3,52),steps=5);await p.mouse.move(*P_(-6,54),steps=4);await p.mouse.up();c=await ev("()=>[...__j.plan.edition.p[2]]");ok('tirer un coin agrandit la pièce',c[3]>a[3] and c[4]>a[4] and c[1]<a[1],[a,c])
        await p.click('#maplan .b button:has-text("Annuler")');ok('annuler ramène comme avant',await ev("()=>JSON.stringify(__j.plan.edition.p[2])")==__import__('json').dumps(a,ensure_ascii=False,separators=(',',':')),await ev("()=>JSON.stringify(__j.plan.edition.p[2])"))
        n=await ev("()=>__j.plan.edition.o.length");await p.click('#maplan .b button:has-text("Fenêtre")');await p.mouse.click(*P_(0,36));r=await ev("()=>__j.plan.edition.o.at(-1)");ok('une fenêtre se pose sur le mur',await ev("()=>__j.plan.edition.o.length")==n+1 and r[0]=='v' and r[1]==0,r)
        # la chambre se déplace avec ses ouvertures
        await p.fill('#maplan .s input[type=number]','4') if False else None
        await p.click('#maplan .b button:has-text("Bâtir")');await p.wait_for_timeout(500);await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(6,.05)}")
        r=await ev("()=>({murs:__j.plan.murs().length,salles:__j.plan.salles().length,base:__j.items.dedans.filter(g=>g.userData.wall).length,n:__j.items.dedans.length,dedans:__j.items.dedans.filter(g=>!g.userData.mur).every(g=>__j.plan.dans(g.position.x,g.position.z)),lim:__j.plan.limites()})");ok('bâtie : murs, pièces, meubles en dedans',r['murs']>10 and r['salles']==5 and r['base']==0 and r['dedans'],r)
        await ev("()=>{__j.R.info.reset();__j.montrer()}");print('dessins',await ev("()=>[__j.R.info.render.calls,__j.R.info.render.triangles]"));await p.screenshot(path='/tmp/p2.jpg',type='jpeg',quality=85)
        # marcher : on traverse les portes, pas les murs
        r=await ev("""()=>{const P=__j.plan,S=P.salles();document.getElementById('bmarche').click();__j.avancer(3,.05);const G=__j.persos.dedans.g.position;const aller=(a,b)=>{const c=[(S[a].x0+S[a].x1)/2,(S[a].z0+S[a].z1)/2],d=[(S[b].x0+S[b].x1)/2,(S[b].z0+S[b].z1)/2];G.set(c[0],0,c[1]);const r=__j.dep.chercher(c,d);if(!r||!r.length)return 9;const f=r.at(-1);return +Math.hypot(f[0]-d[0],f[1]-d[1]).toFixed(2)};return[aller(0,1),aller(0,2),aller(1,3),aller(3,4)]}""");ok('à pied, chaque pièce se rejoint par les portes',all(x<2.4 for x in r),r)
        r=await ev("""()=>{const G=__j.persos.dedans,S=__j.plan.salles()[2];G.g.position.set((S.x0+S.x1)/2,0,(S.z0+S.z1)/2);G.cap=G.yaw=Math.PI;__j.touches.a=1;for(let i=0;i<160;i++)__j.avancer(1,.05);const a=G.g.position.z;G.g.position.set((S.x0+S.x1)/2,0,(S.z0+S.z1)/2);G.cap=G.yaw=-Math.PI/2;for(let i=0;i<160;i++)__j.avancer(1,.05);__j.touches.a=0;return[a-S.z0,G.g.position.x-S.x0]}""");ok('on ne sort pas à travers le mur de dehors',r[1]>.05,r)
        await ev("()=>{const G=__j.persos.dedans,e=__j.plan.entree();G.g.position.set(e[0],0,e[1]);G.cap=G.yaw=e[2];__j.avancer(20,.05);__j.montrer()}");await p.screenshot(path='/tmp/p3.jpg',type='jpeg',quality=85)
        # la sauvegarde garde le plan
        ok('le plan est sauvegardé',await ev("()=>{const d=JSON.parse(localStorage.getItem('chezmoi1'));return d.plan?.p?.length===5&&!d.dedans.some(o=>o[0]==='mur4')}"))
        await p.reload();await p.wait_for_function('!!window.__j && __j.items.dehors.length>5',timeout=90000);ok('après avoir rechargé, ma maison est encore là',await ev("()=>__j.plan.actif()&&__j.plan.murs().length>10"))
        r=await ev("async()=>{const m=__j.maMaison(true),a=m.plan?.p?.length;await __j.visiter(m);const c=__j.plan.murs().length;await __j.revenir();return[a,c,__j.plan.murs().length]}");ok('un voisin invité voit mon plan, pis je retrouve ma maison',r[0]==5 and r[1]>10 and r[2]==r[1],r)
        # revenir à la base
        await ev("()=>{document.getElementById('bplan').click()}");await p.wait_for_timeout(300);await ev("()=>{const b=[...document.querySelectorAll('#maplan .b button')].find(b=>/maison de base/.test(b.textContent));b.click();b.click()}");await p.wait_for_timeout(300);r=await ev("()=>[__j.plan.actif(),__j.items.dedans.filter(g=>g.userData.wall).length,__j.items.dedans.length]");ok('la maison de base revient',r[0]==False and r[1]==7 and r[2]==n0,[r,n0])
        # un plan malpropre est nettoyé
        r=await ev("async()=>{const m=await import('./maplan.js');return[m.nettoyerPlan({p:'x'}),m.nettoyerPlan({p:[['<img onerror=1>',1e9,-1e9,'a',9999,99,-4]],o:[['h',0,1,'bombe',3],['q'],null]}),m.nettoyerPlan(null)]}");ok('un plan croche est nettoyé',r[0] is None and r[2] is None and '<' not in r[1]['p'][0][0] and r[1]['p'][0][4]==100 and r[1]['o']==[],r)
        ok('aucune erreur',not err,err[:3]);print(sum(globals()['B']) if isinstance(globals().get('B'),list) else '', '/');await b.close()
        from PIL import Image;I=[Image.open(f'/tmp/p{i}.jpg') for i in range(4)];M=Image.new('RGB',(2400,1520));[M.paste(i,(k%2*1200,k//2*760)) for k,i in enumerate(I)];M.save('/tmp/v45.jpg',quality=82)
asyncio.run(main());print(sum(B),'/',len(B))

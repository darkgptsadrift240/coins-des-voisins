# les piétons, le pardon, la cote bon citoyen
import sys
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        tel='tel' in sys.argv
        b,p=await ouvrir(pw,8891,larg=390 if tel else 1000,haut=780 if tel else 600);ev=p.evaluate;err=[];p.on('pageerror',lambda e:err.append(str(e)[:400]));p.on('console',lambda m:print('   ',m.text[:300]) if m.type=='warning' and 'passant' in m.text else None);T=[];n=[0]
        def ok(t,v,x=''):T.append(bool(v));print('ok' if v else 'ÉCHEC',t,'' if v else x,flush=True)
        async def photo():await ev("()=>__j.montrer()");await p.wait_for_timeout(120);n[0]+=1;await p.screenshot(path=f'/home/claude/drift/r{n[0]}.jpg',type='jpeg',quality=88)
        await ev("()=>{localStorage.removeItem('chezmoi_citoyen');__j.voyager(3,11.5,0);__j.ajouter('coupe');const g=__j.items.dehors.at(-1);g.position.set(6,0,11.5);g.rotation.y=Math.PI/2;__j.choisir(null)}");await p.wait_for_timeout(3500)
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>__j.chemin.pret()&&__j.persos.dehors.g.position.x>2900",timeout=60000)
        await ev("()=>{__j.R.setAnimationLoop(null)}")
        for i in range(40):
            await ev("()=>__j.avancer(6,.05)");await p.wait_for_timeout(150)
            if await ev("()=>__j.passants.monde.length")>=(3 if tel else 5):break
        r=await ev("()=>__j.passants.monde.map(o=>[o.e,o.v.n,+o.lat.toFixed(1),!!o.chien])");ok('du monde sur le bord des rues',len(r)>=(2 if tel else 4),r);print('  ',r)
        r=await ev("()=>{const a=__j.passants.monde.map(o=>[o.x,o.z]);__j.avancer(40,.05);return __j.passants.monde.map((o,i)=>Math.hypot(o.x-a[i][0],o.z-a[i][1]))}");ok('ils marchent',sum(1.2<q<4 for q in r)>=len(r)-1,r)
        # à pied : bonjour
        await ev("()=>{const o=__j.passants.monde[0],p=__j.persos.dehors.g.position;p.x=o.x+1.8;p.z=o.z+.4;__j.avancer(3,.05);__j.persos.dehors.cap=__j.persos.dehors.yaw=Math.atan2(o.x-p.x,o.z-p.z);__j.avancer(6,.05)}");ok('salut voisin',await ev("()=>!!__j.passants.monde[0].b"));await photo()
        # en char
        await ev("()=>{const g=__j.items.dehors.find(g=>g.userData.cle==='coupe');const p=__j.persos.dehors.g.position;g.position.set(p.x,0,p.z);__j.char_.prendre(g);__j.avancer(3,.05)}");ok('la cote s’affiche en char',await ev("()=>!document.getElementById('citoyen').hidden&&document.getElementById('citoyen').textContent.includes('80')"))
        # mise en scène : le char derrière quelqu'un, sur sa ligne
        scene="""([i,d,v,lat])=>{const J=__j,o=J.passants.monde[i],P=J.persos.dehors;J.passants.poser(i,{e:'marche',att:0,t:0,passe:true,u:Math.min(o.v.L-20,Math.max(20,o.u)),rx:0});const q=J.passants.point(o.v,o.u),nx=-q.dz*o.s,nz=q.dx*o.s,L=o.v.hw-.5,X=q.x+nx*L,Z=q.z+nz*L;J.char_.poser(J.chemin.X+X-q.dx*d+nx*lat,Z-q.dz*d+nz*lat,Math.atan2(q.dx,q.dz));J.passants.poser(i,{dir:1});return[o.x,o.z]}"""
        async def foncer(v,n):return await ev("""([v,n])=>{const J=__j,E=new Set();for(let i=0;i<n;i++){const s=J.passants.monde[0];J.char_.forcer?.(v);J.avancer(1,.03);E.add(s.e)}return[...E]}""",[v,n])
        await ev("()=>{const f=__j.char_;window.V_=0;f.forcer=v=>{V_=v}}")
        # vitesse : on pousse le char nous-mêmes
        await ev("""()=>{const J=__j;window.rouler=(v,n,i0)=>{const E=new Set(),P=J.persos.dehors;const o=J.passants.monde[i0];const w=J.char_.vitesse;for(let i=0;i<n;i++){const c=P.cap;J.char_.poser(P.g.position.x+Math.sin(c)*v*.03,P.g.position.z+Math.cos(c)*v*.03,c);window.VIT=v;J.avancer(1,.03);E.add(o.e)}window.VIT=null;return[...E]}}""")
        await ev(scene,[0,26,0,0]);r=await ev("()=>rouler(9,70,0)");ok('à 32 km/h, il se tasse',"tasse" in r and "vole" not in r,r);await photo()
        c=await ev("()=>__j.passants.cote")
        await ev("()=>__j.avancer(120,.05)");await ev(scene,[0,3.6,0,0]);r=await ev("()=>rouler(17,12,0)");await photo();r+=await ev("()=>rouler(0,110,0)");ok('trop vite, trop proche : il revole pis se relève','vole' in r and 'neige' in r,r);await photo();c2=await ev("()=>__j.passants.cote");ok('la cote baisse',c2<=c-8,[c,c2])
        ok('bouton pardon',await ev("()=>!document.getElementById('pardon').hidden"));await ev("()=>document.getElementById('pardon').click()");c3=await ev("()=>__j.passants.cote");ok('pardonné, la cote remonte',c3>=c2+6,[c2,c3]);await ev("()=>__j.avancer(120,.05)");ok('il est debout',await ev("()=>Math.abs(__j.passants.monde[0].p.obj.rotation.x)<.02&&['marche','attend'].includes(__j.passants.monde[0].e)"),await ev("()=>[__j.passants.monde[0].e,__j.passants.monde[0].rx]"))
        # traverser
        await ev(scene,[1,24,0,-1.6]);await ev("()=>{__j.passants.poser(1,{passe:false});for(const o of __j.passants.monde)if(['attend','traverse'].includes(o.e)&&o!==__j.passants.monde[1])o.e='marche'}");r=await ev("()=>rouler(6,45,1)");e=await ev("()=>__j.passants.monde[1].e");await photo();ok('il attend pour traverser',e in('attend','traverse'),[r,e]);r=await ev("()=>rouler(0,260,1)");c4=await ev("()=>__j.passants.cote");ok('on arrête : il traverse pis dit merci','traverse' in r and c4>c3,[r,c3,c4]);await photo()
        ok('la cote est gardée',await ev("()=>JSON.parse(localStorage.getItem('chezmoi_citoyen')).c===__j.passants.cote"))
        ok('partis de la route : plus personne',await ev("()=>{__j.char_.debarquer?.();__j.voyager(3,11.5,0);__j.avancer(6,.05);return __j.passants.monde.length===0&&document.getElementById('citoyen').hidden}"))
        ok('aucune erreur',not err,err[:3]);print(sum(T),'/',len(T))
        from PIL import Image
        L=[Image.open(f'/home/claude/drift/r{i+1}.jpg') for i in range(n[0])];w,h=L[0].size;c=n[0] if tel else 3;M=Image.new('RGB',(w*c,h*(-(-len(L)//c))));[M.paste(i,(j%c*w,j//c*h)) for j,i in enumerate(L)];k=min(1,2300/M.width);M.resize((int(M.width*k),int(M.height*k))).save('/tmp/r.jpg',quality=87);await b.close()
asyncio.run(main())

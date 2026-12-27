# le village : charge, patinoire, sentier, portes
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64,sys
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8875,larg=1280,haut=680);ev=p.evaluate;err=[];p.on('pageerror',lambda e:(err.append(str(e)[:300]),print('ERR',str(e)[:400])))
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>__j.chemin.pret()&&__j.persos.dehors.g.position.x>2900",timeout=60000);t0=await ev("async()=>0");await ev("()=>{__j.R.setAnimationLoop(null);window.C=__j.chemin;window.X0=C.X;window.G=__j.persos.dehors;window.va=(x,z,c)=>{G.g.position.set(X0+x,0,z);if(c!==undefined)G.cap=G.yaw=c;__j.avancer(6,.05)}}")
        ok('village chargé',await ev("()=>C.etat().det>5000"),await ev("()=>C.etat()"))
        ok('la patinoire a trouvé sa place',await ev("()=>!!C.patin()"));ok('le sentier aussi, 600 à 750 m',await ev("()=>{const l=C.sentier()?.longueur();return l>600&&l<750}"))
        # ---- le sentier au complet, à pied
        r=await ev("()=>{const S=C.sentier(),P=S.points();let b=0,o=[];for(const [x,z] of P){for(const e of [0])if(!C.permis(X0+x,z)){b++;o.push([Math.round(x),Math.round(z)])}}return[b,P.length,o.slice(0,5)]}");ok('on marche tout le sentier sans barrer',r[0]==0,r)
        r=await ev("()=>{const E=C.sentier().entree();let ok=true;for(let i=0;i<=14;i++){const u=i/14;if(!C.permis(X0+E.bx+(E.x-E.bx)*u,E.bz+(E.z-E.bz)*u))ok=false}return ok}");ok('de la rue au sentier, ça passe',r)
        r=await ev("()=>{const S=C.sentier().sculptures();for(const s of S){const P=C.sentier().points();let m=null;for(const q of P){const d=Math.hypot(q[0]-s.x,q[1]-s.z);if(!m||d<m[0])m=[d,q]}va(...m[1])}return C.sentier().trouve().size}");ok('les 5 sculptures se trouvent en marchant',r==5,r)
        r=await ev("()=>{const R=C.sentier().relais;const s=Math.sin(R.t),c=Math.cos(R.t);const x=R.x+1.4*c+.7*s,z=R.z-1.4*s+.7*c;va(x,z,R.t);__j.avancer(8,.05);return[C.permis(X0+x,z),[...document.querySelectorAll('#vact button')].map(b=>b.textContent)]}");ok('au relais : le chocolat chaud',r[0] and 'chocolat' in ''.join(r[1]),r)
        await ev("()=>document.querySelector('#vact button').click()")
        for i in range(3):
            await ev("()=>{__j.avancer(16,.05);__j.montrer()}");await p.screenshot(path=f'/tmp/c{i}.jpg',type='jpeg',quality=85)
        await ev("()=>__j.avancer(90,.05)")
        # ---- les portes
        r=await ev("()=>C.portes().map(q=>{va(q.x,q.z);__j.avancer(6,.05);return[C.permis(X0+q.x,q.z),document.querySelectorAll('#vact button').length]})");ok('chaque porte de commerce : on s’y rend, pis y a des boutons',all(a and n>0 for a,n in r),r)
        # ---- la patinoire
        await ev("()=>{const L=C.patin().L,q=C.patin().w(8.6,8.2);va(q[0],q[1],L.t+Math.PI)}")
        for _ in range(40):
            await p.wait_for_timeout(500);await ev("()=>__j.avancer(1,.03)")
            if await ev("()=>C.patin().J.length>=5"):break
        r=await ev("()=>{__j.avancer(6,.05);return[...document.querySelectorAll('#vact button')].map(b=>b.textContent)}");ok('bouton pour chausser les patins',any('patins' in t for t in r),r)
        r=await ev("()=>{const w=C.patin().w,t=(u,v)=>{const q=w(u,v);return C.permis(X0+q[0],q[1])};let porte=true;for(let v=8.5;v>5;v-=.1)if(!t(8.6,v))porte=false;let mur=false;for(let v=8.5;v>5;v-=.1)if(t(0,v)===false)mur=true;return[porte,mur]}");ok('la porte laisse passer, la bande arrête',r[0] and r[1],r)
        await p.screenshot(path='/tmp/h0.jpg',type='jpeg',quality=85)
        await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>/Chausser/.test(b.textContent)).click()");await ev("()=>__j.avancer(4,.03)")
        ok('je suis sur la glace',await ev("()=>C.patin().actif()&&document.body.classList.contains('hockey')&&!document.getElementById('hockey').hidden"))
        r=await ev("()=>{C.patin().M.ph='jeu';C.patin().M.t=0;C.patin().placer(-4,0);C.patin().moi.vu=C.patin().moi.vv=0;C.patin().R.p=C.patin().moi;for(const j of C.patin().J)j.rep=9;__j.persos.dehors.cap=__j.persos.dehors.yaw=Math.atan2(Math.cos(C.patin().L.t),-Math.sin(C.patin().L.t));const a=C.patin().etat().moi;__j.touches.a=1;__j.avancer(40,.03);const b=C.patin().etat().moi;__j.touches.a=0;__j.avancer(12,.03);const c=C.patin().etat().moi;return[b.u-a.u,Math.hypot(b.vu,b.vv),Math.hypot(c.u-b.u,c.v-b.v),a,b,C.patin().M.ph,C.patin().M.dot]}");ok('je pousse, je glisse, pis ça continue tout seul',r[0]>1.5 and r[1]>2 and r[2]>.4,r)
        await p.wait_for_timeout(100);await ev("()=>__j.montrer()");await p.screenshot(path='/tmp/h1.jpg',type='jpeg',quality=85)
        # partie longue : rien ne sort de la glace, des buts se comptent
        r=await ev("""()=>{const K=C.patin();let hors=0,nan=0,tenus={},buts=0,av=[0,0],som=0;const T=__j.touches;for(let i=0;i<6000;i++){const m=K.moi;if(!m)break;const R=K.R;/* un robot pour moi : va à la rondelle, pis au but */const bu=R.p===m?10.9:R.u,bv=R.p===m?0:R.v,w=Math.atan2(bu-m.u,bv-m.v);let e=w-m.capL;e=Math.atan2(Math.sin(e),Math.cos(e));T.g=e>.12?1:0;T.d=e<-.12?1:0;T.a=1;if(R.p===m&&m.u>4&&Math.abs(e)<.5&&i%9===0)K.lancer();__j.avancer(1,.033);
          if(Math.abs(R.u)>13.1||Math.abs(R.v)>7.1)hors++;for(const j of K.J){if(!Number.isFinite(j.u+j.v+j.cap))nan++;if(!(j.pun>0)&&(Math.abs(j.u)>13||Math.abs(j.v)>7))hors++}if(!Number.isFinite(R.u+R.v))nan++;tenus[R.p?.id||'-']=(tenus[R.p?.id||'-']||0)+1;const s=K.etat().pts,t=s[0]+s[1];if(t>som)buts+=t-som;som=t}T.a=T.g=T.d=0;return{hors,nan,tenus,buts,pts:K.etat().pts}}""");print(r)
        ok('200 s de hockey : personne sort, aucun nombre fou',r['hors']==0 and r['nan']==0,r);ok('des buts, mais pas trop',2<=r['buts']<=40,r);ok('tout le monde touche à la rondelle',len(r['tenus'])>=5,r['tenus'])
        for i in range(4):
            await ev("()=>{__j.avancer(17,.05);__j.montrer()}");await p.screenshot(path=f'/tmp/h{i+2}.jpg',type='jpeg',quality=85)
        await ev("()=>[...document.querySelectorAll('#vact button')].find(b=>/Ôter/.test(b.textContent)).click()");await ev("()=>__j.avancer(6,.05)")
        ok('les patins ôtés, je remarche',await ev("()=>!C.patin().actif()&&C.permis(G.g.position.x,G.g.position.z)&&document.getElementById('hockey').hidden"))
        # partir en plein match : tout se ferme
        await ev("()=>{C.patin().chausser();__j.avancer(3,.05);__j.voyager(0,3,Math.PI);__j.avancer(6,.05)}");ok('téléporté chez nous en plein match : les patins lâchent',await ev("()=>!C.patin().actif()&&Math.abs(G.g.position.x)<30"),await ev("()=>G.g.position.toArray()"))
        ok('les joueurs sont ramassés',await ev("()=>{__j.avancer(4,.05);return C.patin().J.length===0}"),await ev("()=>[C.patin().J.map(j=>j.id),G.g.position.x]"));ok('aucune erreur',not err,err[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

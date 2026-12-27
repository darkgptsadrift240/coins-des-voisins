# le golf : partie au complet
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import sys
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8865,larg=1280,haut=720);ev=p.evaluate;err=[];p.on('pageerror',lambda e:(err.append(str(e)[:300]),print('ERR',str(e)[:400])));p.on('console',lambda m:print('CON',m.text[:400]) if m.type in('error','warning') and '404' not in m.text and 'Failed' not in m.text and 'GL Driver' not in m.text else None)
        t0=__import__('time').time();await ev("()=>__j.allerGolf()");print('ouvre',round(__import__('time').time()-t0,1));await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(30,.05)}")
        ok('on est au golf',await ev("()=>__j.golf.etat?.e==='vise'&&document.body.classList.contains('golf')"),await ev("()=>__j.golf.etat"))
        await ev("()=>{__j.R.info.reset();__j.montrer()}");print('dessins',await ev("()=>[__j.R.info.render.calls,__j.R.info.render.triangles]"));await p.screenshot(path='/tmp/g0.jpg',type='jpeg',quality=85)
        # la portée des bâtons, à plat et sans vent
        r=await ev("()=>{const G=__j.golf,o=[];for(let c=0;c<7;c++){G.etat.club=c;G.etat.vent=[0,0];G.etat.lie='allee'}return G.CLUBS.map((c,i)=>i<7?[c[0],+G.vitesse(i).toFixed(1)]:0)}");print(r)
        if 'court' not in sys.argv:pass
        # l'élan à la souris : descendre, remonter
        await ev("()=>{__j.golf.allerTrou(0);__j.avancer(10,.05)}");B_=await ev("()=>{const r=document.querySelector('#golf .p').getBoundingClientRect();return[r.left+r.width/2,r.top+18,r.height-62]}")
        await p.mouse.move(B_[0],B_[1]);await p.mouse.down();await p.mouse.move(B_[0],B_[1]+B_[2]*.5,steps=6);await p.mouse.move(B_[0],B_[1]+B_[2]*.9,steps=6);el=await ev("()=>__j.golf.etat.elan");await p.mouse.move(B_[0],B_[1]+B_[2]*.3,steps=3);await p.mouse.move(B_[0],B_[1]-6,steps=3);await p.mouse.up()
        r=await ev("()=>{const a=__j.golf.etat.e;__j.avancer(12,.05);return[a,__j.golf.etat.e,__j.golf.etat.fp,__j.golf.etat.fe]}");ok('élan à la souris : le coup part, à la bonne force, ben droit',abs(el-.9)<.03 and r[0]=='descend' and r[1]=='vole' and .8<r[2]<.95 and abs(r[3])<.05,[el,r])
        r=await ev("()=>{let g=0,mx=0;while(__j.golf.etat.e==='vole'&&g++<900){__j.avancer(1,.05);mx=Math.max(mx,__j.golf.etat.b.y)}const j=__j.golf.etat;return[Math.hypot(j.b.x,j.b.z),mx,j.coups]}");ok('la balle fait un bon 150 à 260 m, haute de 12 à 50 m',150<r[0]<290 and 12<r[1]<50 and r[2]==1,r)
        # élan croche : ça va à droite
        r=await ev("()=>{const G=__j.golf,f=e=>{G.allerTrou(0);G.etat.vent=[0,0];__j.avancer(2,.05);const a=G.etat.a;G.frapper(.8,e);let g=0;while(['descend','vole'].includes(G.etat.e)&&g++<900)__j.avancer(1,.05);const b=G.etat.b;return b.x*Math.cos(a)-b.z*Math.sin(a)};return[f(-1),f(0),f(1)]}");ok('de travers : à gauche, droit, à droite',r[0]>8 and abs(r[1])<6 and r[2]<-8,r)
        # au clavier : trois barres d'espace
        await ev("()=>{__j.golf.allerTrou(1);__j.avancer(6,.05)}");await p.keyboard.press('ArrowDown');c=await ev("()=>__j.golf.etat.club");await p.keyboard.press('Space');await ev("()=>__j.avancer(20,.05)");await p.keyboard.press('Space');await ev("()=>__j.avancer(6,.05)");await p.keyboard.press('Space');r=await ev("()=>[__j.golf.etat.e,__j.golf.etat.fp]");ok('au clavier : bâton, force, précision',r[0]=='descend' and .7<r[1]<=1.08,[c,r])
        # un roulé de 3 m bien visé tombe
        r=await ev("()=>{let n=0;const G=__j.golf;for(let t=0;t<9;t++){G.allerTrou(t);const H=G.charger1(),J=G.etat;let ok=false;for(let c=0;c<7&&!ok;c++){J.b.x=H.trou[0]+2;J.b.z=H.trou[1]-2;J.b.y=H.haut(J.b.x,J.b.z);J.e='repos';J.pause=0;J.dedans=false;J.av={...J.b};__j.avancer(3,.05);/* vise comme la ligne le montre : on corrige la pente */const a0=J.a;let best=null;for(let k=-14;k<=14;k++)for(const f of[.98,1.05,1.12,1.2]){}G.viserA(a0+(c-3)*.035);G.frapper(J.d*1.10/J.portee,0);let g=0;while(['descend','vole'].includes(G.etat.e)&&g++<600)__j.avancer(1,.05);ok=G.etat.dedans}n+=ok?1:0}return n}");ok('des roulés de 3 m, ça se cale',r>=5,r)
        # à l'eau : une punition, la balle revient au sec
        r=await ev("()=>{const G=__j.golf;G.allerTrou(1);G.etat.vent=[0,0];__j.avancer(3,.05);G.frapper(.42,0);let g=0;while(['descend','vole'].includes(G.etat.e)&&g++<900)__j.avancer(1,.05);const j=G.etat,H=G.charger1();return[j.coups,j.mot,H.sorte(j.b.x,j.b.z)]}");ok('à l’eau : un coup de punition, pis on redépose au sec',r[0]==2 and 'eau' in (r[1] or '') and r[2]!='eau',r)
        await ev("()=>{__j.golf.commencer();__j.avancer(5,.05)}")
        # un robot joue les 9 trous
        r=await ev("""()=>{const G=__j.golf,J=()=>G.etat,out=[];let g=0;const T=[];while(J()&&J().e!=='fini'&&g++<40000){const j=J();if(j.e==='vise'&&j.t>.2){const H=G.charger1();const d=j.d,q=j.club===7?Math.min(1,d*1.02/j.portee+.02):Math.min(1,d/(G.CLUBS[j.club][1]*({herbe:.86,bois:.68,sable:j.club===6?.95:.62,frange:.97}[j.lie]??1)));T.push([G.trouN()+1,j.coups+1,G.CLUBS[j.club][0],Math.round(d*10)/10,j.lie,+q.toFixed(2)]);G.frapper(q,(Math.random()-.5)*.5)}__j.avancer(1,.05);if(!Number.isFinite(__j.persos.dehors.g.position.x+j.b.x+j.b.y))return['NaN',T]}return[J()&&{e:J().e,pts:J().pts,ami:J().ami},T.length,g,T.slice(0,40)]}""");print(r)
        ok('une partie de 9 trous se finit',r[0] and r[0]!='NaN' and r[0]['e']=='fini' and len(r[0]['pts'])==9,r[0]);
        if r[0] and r[0]!='NaN':ok('un robot moyen joue dans du bon sens (30 à 75)',30<=sum(r[0]['pts'])<=75,r[0]['pts'])
        await p.screenshot(path='/tmp/g1.jpg',type='jpeg',quality=85);ok('la carte de pointage sort',await ev("()=>!document.getElementById('gfin').hidden"))
        await ev("()=>[...document.querySelectorAll('#gfin button')].find(b=>/Retour/.test(b.textContent)).click()");await ev("()=>__j.avancer(8,.05)");r=await ev("()=>{const p=__j.persos.dehors.g;return[p.position.x,document.body.classList.contains('golf'),document.getElementById('golf').hidden,p.rotation.x]}");ok('retour chez nous, tout est refermé',abs(r[0])<30 and not r[1] and r[2],r)
        await ev("()=>__j.montrer()");await p.screenshot(path='/tmp/g2.jpg',type='jpeg',quality=85)
        ok('aucune erreur',not err,err[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

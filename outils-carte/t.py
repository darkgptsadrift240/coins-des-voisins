import sys,asyncio
sys.path.insert(0,'/home/claude/g3d/fb')
import functools,http.server,threading
def servir(port):
    H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=__import__('os').environ.get('JEU','/home/claude/drift'));H.log_message=lambda *a:None
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',port),H).serve_forever,daemon=True).start()
import base; base.servir=servir
from base import *
B=[]
def ok(n,c,i=''): B.append(bool(c));print(('  ok  ' if c else 'ÉCHEC ')+n+('' if c else ' → '+str(i)[:300]),flush=True)
IMG='img' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8861 if not IMG else 8862);ev=p.evaluate
        # conduite normale : pareille à avant (référence = formule d'origine)
        await ev("()=>{__j.voyager(3,11.5,0);__j.ajouter('coupe');const g=__j.items.dehors.at(-1);g.position.set(6,0,11.5);g.rotation.y=Math.PI/2;__j.choisir(null)}");await p.wait_for_timeout(5000)
        await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02)}")
        x=await ev("()=>{const T=__j.touches,r=[];T.a=1;let v=0,x=__j.persos.dehors.g.position.x;for(let i=0;i<60;i++){__j.avancer(1,.02);v=Math.min(99,v+4.5*1.24*1.24*.02);x+=v*.02;/* la coupe : a 1.24 (au carré) */r.push(Math.abs(__j.persos.dehors.g.position.x-x))}T.a=0;return Math.max(...r)}");ok('conduite normale inchangée',x<.02,x)
        ok('aucun point sans drift',(await ev("()=>__j.lac.etat()"))['pts']==0)
        await ev("()=>{document.getElementById('blac').click()}");await p.wait_for_function("()=>__j.lac.enDefi()",timeout=40000);e=await ev("()=>[__j.persos.dehors.g.position.x,__j.char_.quel()]");ok('le bouton amène sur le lac, en auto',e[0]>1200 and e[1]=='coupe',e)
        # un robot qui suit la piste en drift
        await ev("""()=>{const J=__j,T=J.touches,ax=J.lac.axe;let i0=8;window.robot=(n,dt,cb)=>{let maxb=0,hors=0,nan=0,tot=0;for(let q=0;q<n;q++){const p=J.persos.dehors.g.position;let bi=0,bd=1e9;for(let i=0;i<ax.length;i++){const d=(ax[i].x+1600-p.x)**2+(ax[i].z-p.z)**2;if(d<bd){bd=d;bi=i}}
          const c=ax[(bi+13)%ax.length],w=Math.atan2(c.x+1600-p.x,c.z-p.z);let e=w-J.persos.dehors.cap;e=Math.atan2(Math.sin(e),Math.cos(e));const v=J.char_.vitesse();T.a=1;T.g=e>.05?1:0;T.d=e<-.05?1:0;T.frein=Math.abs(e)>.2&&v>6?1:0;J.avancer(1,dt);
          const z=window.dernier=J.lac.etat();if(!Number.isFinite(p.x+p.z+J.persos.dehors.cap))nan++;if(bd>8.3**2)hors++;if(window.B)maxb=Math.max(maxb,window.B)}T.a=T.g=T.d=T.frein=0;return{hors,nan,...J.lac.etat(),bi:0,v:J.char_.vitesse()}}}""")
        if IMG:
            await ev("()=>{document.body.classList.add('x')}")
            for i in range(66):
                await ev("()=>robot(9,1/30)");
                if (await ev('()=>window.dernier.pts'))>120 and i%4==0: open(f'/home/claude/drift/i{(i//4)%6}.jpg','wb').write(await image(p))
            await p.screenshot(path='/home/claude/drift/hud.jpg',type='jpeg')
        else:
            t=await ev("()=>{const L=[];for(let k=0;k<20;k++){L.push(robot(60,1/30))}return L}");print([ (round(q['pts']),round(q['defi']['total']) if q['defi'] else None,round(q['v'],1)) for q in t])
            ok('jamais de valeur cassée',all(q['nan']==0 for q in t));ok('jamais hors de la piste',all(q['hors']==0 for q in t),[q['hors'] for q in t]);ok('le drift donne des points',max((q['defi'] or {}).get('total',0) for q in t)>100,t[-1])
            await ev("()=>{for(let i=0;i<80;i++)robot(30,1/30)}");e=await ev("()=>[__j.lac.enDefi(),!document.getElementById('dfin').hidden,document.getElementById('dfin').textContent,localStorage.getItem('chezmoi_drift')]");ok('le défi de 90 s finit avec un bilan et un record',not e[0] and e[1] and e[3],e);print(e)
            for dt in(1/15,1/60,1/120):
                r=await ev("dt=>{const T=__j.touches;__j.lac.arreter();__j.voyager(1600+__j.lac.axe[8].x,__j.lac.axe[8].z,__j.persos.dehors.cap);let x=0;const w=Math.atan2(__j.lac.axe[12].x-__j.lac.axe[8].x,__j.lac.axe[12].z-__j.lac.axe[8].z);__j.char_.placer(1600+__j.lac.axe[8].x,__j.lac.axe[8].z,w);T.a=1;for(let t=0;t<1.7;t+=dt)__j.avancer(1,dt);T.g=1;T.frein=1;let m=0;for(let t=0;t<.6;t+=dt)__j.avancer(1,dt);T.frein=0;for(let t=0;t<.5;t+=dt)__j.avancer(1,dt);const p=__j.persos.dehors.g.position;T.a=T.g=0;return [p.x-1600,p.z,__j.persos.dehors.cap]}",dt);print('dt',round(dt,3),[round(q,2) for q in r])
            await ev("()=>{__j.lac.arreter();document.getElementById('dfin').hidden=true;document.getElementById('brue').click();__j.avancer(3,.05)}");e=await ev("()=>[__j.persos.dehors.g.position.x,__j.char_.actif()]");ok('retour chez soi avec l’auto',abs(e[0])<20 and e[1],e)
            await ev("()=>{__j.char_.debarquer();__j.voyager(1600,-46,0);const g=__j.items.dehors.find(o=>o.userData.cle==='coupe');g.position.set(1600,0,-46);__j.retourMaison();__j.avancer(2,.05)}");e=await ev("()=>__j.items.dehors.find(o=>o.userData.cle==='coupe').position.x");ok('l’auto laissée sur le lac revient dans la cour',e<20,e)
        if not IMG:
            e=await ev("()=>[__j.bourse.solde(),JSON.parse(localStorage.getItem('chezmoi_drift')).defi]");ok('les points du drift vont dans la bourse',e[0]>=e[1]>0,e)
            await ev("()=>{__j.bourse.gagner(9000);__j.monG.ouvrir('coupe')}");await ev("()=>document.querySelector('[data-piece=t]').click()");e=await ev("()=>[__j.bourse.solde(),__j.bourse.niveau('coupe','t'),document.querySelector('[data-piece=t]').textContent,document.getElementById('gbourse').textContent]");ok('acheter un turbo',e[1]==1,e);print('   ',e)
            await p.screenshot(path='/home/claude/drift/garage.jpg',type='jpeg')
            await ev("()=>{for(let i=0;i<9;i++)document.querySelector('[data-piece=t]').click()}");e=await ev("()=>[__j.bourse.solde(),__j.bourse.niveau('coupe','t')]");ok('jamais en bas de zéro, jamais plus que le maximum',e[0]>=0 and e[1]==2,e)
            c=await ev("()=>__j.copie.faire()");await ev("()=>{localStorage.removeItem('chezmoi_bourse');__j.bourse.relire()}");z=await ev("()=>__j.bourse.solde()");await ev("c=>__j.copie.reprendre(c)",c);e2=await ev("()=>[__j.bourse.solde(),__j.bourse.niveau('coupe','t')]");ok('la copie de sauvegarde garde les points et les pièces',z==0 and e2==e,[z,e2])
            await ev("()=>localStorage.setItem('chezmoi_bourse','{\"a\":-5e99,\"p\":{\"x\":3,\"coupe\":{\"t\":99}}}')");await ev("()=>__j.bourse.relire()");e=await ev("()=>[__j.bourse.solde(),__j.bourse.niveau('coupe','t')]");ok('des données brisées ne cassent rien',e==[0,2],e)
        if not IMG:
            await ev("()=>{localStorage.removeItem('chezmoi_bourse');__j.bourse.relire();delete __j.reglages.glisse;__j.monG.ouvrir('glisse')}");await p.wait_for_timeout(2500)
            C="k=>document.querySelector(`[data-kit=${k}]`).click()"
            await ev(C,'ai');e=await ev("()=>[__j.reglages.glisse?.ai||0,__j.bourse.solde()]");ok('sans points : la pièce reste au magasin',e==[0,0],e)
            await ev("()=>__j.bourse.gagner(1000)");await ev(C,'ai');e=await ev("()=>[__j.reglages.glisse.ai,__j.bourse.solde()]");ok('avec des points : aileron acheté et posé',e==[1,600],e)
            await ev(C,'c2');e=await ev("()=>[__j.reglages.glisse.c2,__j.bourse.solde()]");ok('la couleur est gratuite',e==[1,600],e)
            await ev(C,'ai');await ev(C,'ai');e=await ev("()=>[__j.reglages.glisse.ai||0,__j.bourse.solde()]");ok('plus assez de points : on revient à ce qu’on a',e[1]==200 and e[0] in(0,2),e)
            for q in range(3): await ev(C,'ai')
            e=await ev("()=>__j.bourse.solde()");ok('une pièce achetée se remet gratis',e==200,e)
            await p.screenshot(path='/home/claude/drift/garage.jpg',type='jpeg')
            await ev("()=>{__j.bourse.gagner(9000);__j.reglages.glisse.mg=8;__j.monG.ouvrir('glisse')}")
            for q in range(4): await ev(C,'mg');await p.wait_for_timeout(500)
            e=await ev("()=>[__j.reglages.glisse.mg,__j.bourse.aPiece('glisse','mg',12)]");await ev("()=>__j.bourse.relire()");e.append(await ev("()=>__j.bourse.aPiece('glisse','mg',12)"));ok('les mags du pack s’achètent et restent achetés',e==[12,True,True],e)
            d=await ev("()=>{const s=__j.sauver();return JSON.stringify(s.veh)}");ok('le char est gardé dans la sauvegarde','glisse' in d,d)
        print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())

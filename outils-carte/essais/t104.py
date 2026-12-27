# le départ guidé (jamais joué) pis le rapport d'accroc en un clic
import sys,asyncio,json
sys.path.insert(0,'/home/claude/g3d/fb')
import functools,http.server,threading
def servir(port):
    H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='/home/claude/drift');H.log_message=lambda *a:None
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',port),H).serve_forever,daemon=True).start()
import base; base.servir=servir
from base import *
B=[]
def ok(n,c,i=''): B.append(bool(c));print(('  ok  ' if c else 'ÉCHEC ')+n+('' if c else ' → '+str(i)[:400]),flush=True)
TEL='tel' in sys.argv
async def main():
    async with async_playwright() as pw:
        prep="localStorage.setItem('chezmoi_depart','rue');"+("document.addEventListener('DOMContentLoaded',()=>document.body.classList.add('touche'));" if TEL else '')
        b,p=await ouvrir(pw,8951 if TEL else 8950,prep,*((390,780) if TEL else (1100,620)))
        for _ in range(60):
            await p.evaluate("()=>__j.avancer(2,.05)")
            if await p.evaluate("()=>__j.persos.dehors.g.position.x<-300"):break
            await p.wait_for_timeout(800)
        print(await p.evaluate("()=>({p:__j.persos.dehors.g.position.toArray().map(v=>+v.toFixed(1)),autos:__j.items.dehors.filter(g=>g.userData.int?.userData?.habiller).map(g=>g.userData.cle)})"))
        T=lambda:p.evaluate("()=>[__j.guideDepart.etape(),document.getElementById('gdep').hidden,document.getElementById('gdep').textContent]")
        ok('ça part pas tout seul chez quelqu’un qui a déjà joué',(await T())[1],await T())
        await p.evaluate("()=>{__j.guideDepart.commencer();__j.avancer(3,.1)}");t=await T();ok('étape 1 : marcher',t[0]==0 and 'Marche' in t[2],t);await p.screenshot(path=f'/tmp/w/gd_{"t" if TEL else "o"}0.jpg',type='jpeg',quality=88)
        await p.evaluate("()=>{const P=__j.persos.dehors;__j.touches.a=1;__j.avancer(60,.05);__j.touches.a=0;__j.avancer(20,.05)}");t=await T();ok('étape 2 : regarder',t[0]==1,t)
        await p.mouse.move(500 if not TEL else 200,300);await p.mouse.down()
        for i in range(12):await p.mouse.move((500 if not TEL else 200)+i*22-(120 if TEL else 0),300);await p.evaluate("()=>__j.avancer(1,.05)")
        await p.mouse.up();await p.evaluate("()=>__j.avancer(20,.05)");t=await T();ok('étape 3 ou la suite (pas de char proche : on saute)',t[0]==2 and 'prêter' in t[2],t);await p.screenshot(path=f'/tmp/w/gd_{"t" if TEL else "o"}1b.jpg',type='jpeg',quality=88);await p.click('#gdaide');await p.wait_for_timeout(4000);await p.evaluate('()=>__j.avancer(20,.05)');t=await T();ok('un char prêté arrive tout près',await p.evaluate("()=>__j.items.dehors.some(g=>g.userData.pret)") and 'Embarque' in t[2],t);await p.evaluate("()=>{const g=__j.items.dehors.find(g=>g.userData.pret),q=__j.persos.dehors.g.position;q.x=g.position.x+1.6;q.z=g.position.z;__j.avancer(10,.05)}");await p.screenshot(path=f'/tmp/w/gd_{"t" if TEL else "o"}1c.jpg',type='jpeg',quality=88);await p.evaluate("()=>{__j.char_.prendre(__j.items.dehors.find(g=>g.userData.pret));__j.avancer(20,.05)}");t=await T();ok('étape 4 : rouler',t[0]==3,t);await p.evaluate("()=>{for(let i=0;i<6;i++){__j.touches[i%2?'r':'a']=1;__j.avancer(50,.05);__j.touches.a=__j.touches.r=0}__j.avancer(20,.05)}");t=await T();ok('étape 5 : le menu',t[0]==4,t)
        # avec un char juste à côté
        await p.evaluate("()=>{__j.guideDepart.passer();const J=__j,q=J.persos.dehors.g.position;J.ajouter('carrosse_c12');J.avancer(4,.05)}")if False else None
        await p.screenshot(path=f'/tmp/w/gd_{"t" if TEL else "o"}1.jpg',type='jpeg',quality=88)
        await p.evaluate("()=>{__j.guideDepart.passer();__j.avancer(2,.05)}");ok('« Passer » ferme tout, pis c’est retenu',(await T())[1] and await p.evaluate("()=>localStorage.getItem('chezmoi_guide_vu')==='1'"))
        # l'accroc
        await p.evaluate("()=>{window.rmSignaler={vider:async()=>{window.envoye=JSON.parse(localStorage.getItem('rm_bogues_attente'));localStorage.setItem('rm_bogues_attente','[]')}};setTimeout(()=>{const x=null;x.boum},0)}");await p.wait_for_timeout(300)
        ok('une vraie erreur : la carte se montre',await p.evaluate("()=>!!__j.accroc.carte&&!__j.accroc.carte.hidden"));await p.screenshot(path=f'/tmp/w/gd_{"t" if TEL else "o"}2.jpg',type='jpeg',quality=88)
        await p.click('#accoui');await p.wait_for_timeout(200);r=await p.evaluate("()=>window.envoye");ok('envoyé en un clic, sans nom ni compte',r and r[0]['payload']['nom']=='' and r[0]['payload']['uid']=='' and 'boum' in r[0]['payload']['txt'],r);print(json.dumps(r,ensure_ascii=False)[:500])
        ok('le réseau qui coupe : pas de carte',not await p.evaluate("()=>__j.accroc.noter('Failed to fetch','')"));ok('une seule carte par partie',not await p.evaluate("()=>__j.accroc.noter('autre erreur','')"))
        await p.wait_for_timeout(2700);await p.evaluate("()=>{const c=__j.R.getContext().getExtension('WEBGL_lose_context');c.loseContext()}");await p.wait_for_timeout(4200);ok('carte graphique perdue : on propose de rouvrir',await p.evaluate("()=>!__j.accroc.carte.hidden&&!!document.getElementById('accre')"))
        print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import math
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8962,larg=1000,haut=620);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{__j.voyager(3,11.5,0);__j.ajouter('glisse');window.G=__j.items.dehors.at(-1);G.position.set(6,0,11.5);__j.choisir(null)}");await p.wait_for_timeout(3000)
        await ev("()=>{__j.char_.prendre(G);__j.avancer(2,.03)}");await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        n=await ev("()=>__j.guide.places().map(p=>p.i+' '+p.n)");print(n);ok('la liste des places',len(n)>=15,n)
        await ev("()=>{document.getElementById('bplaces').click();__j.avancer(2,.05)}");await p.wait_for_timeout(300);await ev("()=>__j.avancer(1,.05)")
        await p.screenshot(path='/tmp/g0.jpg',type='jpeg',quality=82)
        await p.fill('#plan .places input','gaz');await p.wait_for_timeout(150);r=await ev("()=>[...document.querySelectorAll('#plan .places button')].map(b=>b.textContent)");ok('« gaz » trouve les trois stations',len(r)==3,r)
        await p.fill('#plan .places input','subway');r=await ev("()=>[...document.querySelectorAll('#plan .places button')].map(b=>b.textContent)");ok('« subway » trouve les sous-marins',len(r)==1,r)
        await p.fill('#plan .places input','');await p.click('[data-gps="Gaz Express"]');await p.wait_for_timeout(500);r=await ev("()=>document.getElementById('gpsc').innerText");ok('distance pis temps','km' in r or ' m ' in r,r)
        await ev("()=>__j.avancer(1,.05)");await p.screenshot(path='/tmp/g1.jpg',type='jpeg',quality=82)
        # un point sur la carte
        bx=await p.query_selector('#plan canvas');q=await bx.bounding_box();await p.mouse.click(q['x']+q['width']*.6,q['y']+q['height']*.62);await p.wait_for_timeout(300);r=await ev("()=>document.getElementById('gpsc').innerText");ok('taper la carte pique un point ou une place','Y aller' in r,r)
        await p.click('[data-gps="Gaz Express"]');t0=await ev("()=>performance.now()");await p.click('#gpsgo');await p.wait_for_timeout(300);ok('le GPS part',await ev("()=>__j.guide.actif()"));ok('la carte se ferme',await ev("()=>document.getElementById('plan').hidden"))
        print('calcul',await ev("()=>{const m=performance.now();const a=__j.circ.trajet(0,-1900,900,-3000);return[performance.now()-m,a.length]}"),'ms')
        await ev("()=>{__j.avancer(3,.05);__j.montrer()}");await p.screenshot(path='/tmp/g2.jpg',type='jpeg',quality=82)
        # un robot suit le tracé jusqu'au bout
        r=await ev("""()=>{const J=__j,T=J.touches,p=J.persos.dehors.g.position;let n=0,mots=new Set(),loin=0,bloq=0;while(J.guide.actif()&&n<9000){const R=J.guide.route();if(!R)break;let bi=0,bd=1e9;for(let i=0;i<R.length;i++){const d=(R[i][0]+7000-p.x)**2+(R[i][1]-p.z)**2;if(d<bd){bd=d;bi=i}}loin=Math.max(loin,Math.sqrt(bd));const c=R[Math.min(R.length-1,bi+3)],w=Math.atan2(c[0]+7000-p.x,c[1]-p.z);let e=w-J.persos.dehors.cap;e=Math.atan2(Math.sin(e),Math.cos(e));const v=J.char_.vitesse();T.a=v<(Math.abs(e)>.4?4.5:11)?1:0;T.r=v>(Math.abs(e)>.4?6:14)?1:0;T.g=e>.06?1:0;T.d=e<-.06?1:0;J.avancer(1,.05);n++;if(Math.abs(v)<.4)bloq++;if(n%10===0)mots.add(document.querySelector('#gpsb span').textContent.replace(/[0-9]+ m/,'# m').replace(/[0-9,]+ km/,'# km'))}T.a=T.r=T.g=T.d=0;return[n,J.guide.actif(),[...mots],loin,bloq,document.getElementById('dit')?.textContent]}""");print(r);ok('il mène jusqu’au bout',not r[1],r);ok('il annonce les virages',any('gauche' in t or 'droite' in t for t in r[2]),r)
        await ev("()=>__j.montrer()");await p.screenshot(path='/tmp/g3.jpg',type='jpeg',quality=82)
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

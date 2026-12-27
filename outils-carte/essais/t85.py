import asyncio,sys,json,base64,os,subprocess,time
from playwright.async_api import async_playwright
# l'appli du téléphone : /guide/, avec et sans réseau, clé gardée, GPS
RAC='/tmp/site85';subprocess.run(['rm','-rf',RAC]);os.makedirs(RAC);
for n in('jeu-essai','guide'):subprocess.run(['cp','-a','/home/claude/drift/'+n,RAC+'/'])
for n in('icone-192.png','icone-512.png','icone-180.png'):subprocess.run(['cp','/home/claude/coins-des-voisins/'+n,RAC+'/'])
PORT=8941;srv=subprocess.Popen(['python3','-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=RAC,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
CLE=base64.b64encode(open('/home/claude/nature/cle.bin','rb').read()).decode();J=open('/home/claude/osm/admin.json').read();B=[]
def ok(n,c,d=''):B.append(bool(c));print('  ok ' if c else 'ÉCHEC',n,'' if c else '→ '+str(d)[:700])
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch();c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,geolocation={'latitude':46.99,'longitude':-71.19},permissions=['geolocation']);p=await c.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)[:300]))
        RENOUV=[]
        async def faux(r):
            H={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
            if r.request.method=='OPTIONS':return await r.fulfill(status=200,headers=H)
            if '/auth/v1/token' in r.request.url:RENOUV.append(1);return await r.fulfill(status=200,content_type='application/json',headers=H,body=json.dumps({'access_token':'neuf','refresh_token':'r2','expires_in':3600}))
            if r.request.headers.get('authorization')!='Bearer neuf':return await r.fulfill(status=401,content_type='application/json',headers=H,body='{"message":"JWT expired"}')
            await r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'},body='[{"payload":'+json.dumps({'regle':1,'cle':CLE})+'}]')
        await c.route('https://essai.supabase.co/**',faux)
        async def wiki(r):await r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps({'query':{'pages':{'1':{'title':'Essai','extract':'Texte d’essai.','fullurl':'https://fr.wikipedia.org/wiki/Essai'}}}}))
        await c.route('https://fr.wikipedia.org/**',wiki)
        U=f'http://127.0.0.1:{PORT}/guide/';await p.goto(U);await p.wait_for_selector('.gd .es');ok('un visiteur ouvre le guide sur son téléphone',await p.evaluate("()=>document.querySelectorAll('.gd .on[role=tablist] button').length")==4);await p.screenshot(path='/tmp/ul_te_nature.png')
        ok('rien dépasse de l’écran',await p.evaluate("()=>document.documentElement.scrollWidth<=390"))
        await p.evaluate("()=>{localStorage.setItem('rm_coin_voisins_state_v1',JSON.stringify({users:[{id:'u-fred',name:'Essai',status:'approved'}],currentUserId:'u-fred',config:{supabaseUrl:'https://essai.supabase.co',supabaseKey:'k'}}));localStorage.setItem('rm_session_v1',JSON.stringify({a:'vieux',r:'r1',exp:Date.now()-7e6}))}")
        await p.reload();await p.wait_for_selector('.gd .es');ok('l’administrateur a ses onglets',await p.evaluate("()=>document.querySelectorAll('.gd .on[role=tablist] button').length")==7)
        # garder sur l'appareil
        await p.evaluate("async()=>{await navigator.serviceWorker.ready;[...document.querySelectorAll('header .bt')].find(b=>/Garder|Gardé/.test(b.textContent)).click()}");await p.wait_for_function("()=>/Prêt|Coupé/.test(document.querySelector('header').textContent)",timeout=180000);t=await p.evaluate("()=>document.querySelector('header').textContent");ok('tout est gardé sur l’appareil','Prêt' in t,t);ok('une vieille session se renouvelle toute seule',len(RENOUV)==1 and await p.evaluate("()=>!!localStorage.getItem('guide_cle')"),RENOUV)
        await p.reload();await p.wait_for_selector('.gd .es');await p.wait_for_timeout(800)
        # couper le réseau pour vrai : serveur arrêté et mode hors ligne
        srv.terminate();await c.set_offline(True);await c.unroute('https://essai.supabase.co/**');await c.unroute('https://fr.wikipedia.org/**');await p.reload();await p.wait_for_selector('.gd .es',timeout=20000);ok('ça ouvre sans réseau',True)
        await p.evaluate("()=>__g.ouvrir('crise')");await p.wait_for_selector('.gd .li .es',timeout=20000);await p.wait_for_timeout(1200);ok('« si tout lâche » sans réseau',await p.evaluate("()=>document.querySelectorAll('.gd .li .es').length")==13);await p.screenshot(path='/tmp/ul_te_crise.png')
        await p.evaluate("()=>document.querySelectorAll('.gd .li .es')[4].click()");await p.wait_for_selector('.gd .fp');await p.wait_for_timeout(500);await p.screenshot(path='/tmp/ul_te_fiche.png');r=await p.evaluate("()=>[...document.querySelectorAll('.fp h3')].map(h=>h.textContent)");ok('la fiche au complet sans réseau',len(r)>=7,r);ok('pas de bouton de jeu sur le téléphone',not await p.evaluate("()=>/dans le jeu|déposer/.test(document.querySelector('.fp').textContent)"))
        await p.evaluate("()=>{document.querySelector('.fp').scrollTop=1500}");await p.wait_for_timeout(200);await p.screenshot(path='/tmp/ul_te_fiche2.png')
        await p.evaluate("()=>__g.ouvrir('carte')");await p.wait_for_selector('.gd .ca canvas');await p.wait_for_timeout(1500);await p.evaluate("()=>document.querySelector('.gd .z button').click()");await p.wait_for_timeout(1500);await p.screenshot(path='/tmp/ul_te_carte.png')
        bx=await p.evaluate("()=>{const r=document.querySelector('.gd .ca').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}");await p.touchscreen.tap(bx[0]-40,bx[1]-60);await p.wait_for_selector('.gd .fp',timeout=5000);ok('toucher la carte marche au doigt, avec le GPS',True)
        r=await p.evaluate("""async s=>{const g=await import('../jeu-essai/guide.js'),i=new Image;i.src=s;await i.decode();const o=await g.analyser('../jeu-essai/','oiseaux',i);return o.slice(0,2).map(x=>[x.latin,+x.p.toFixed(2)])}""",'data:image/jpeg;base64,'+base64.b64encode(open('/tmp/oiseau.jpg','rb').read()).decode());ok('la photo est analysée sans réseau',r[0][1]>.3,r)
        r=await p.evaluate("()=>{__g.ouvrir('nature')}");await p.wait_for_selector('.gd .es');await p.click('.gd .es');await p.wait_for_timeout(700);ok('Wikipédia gardé, lu sans réseau','Texte d’essai' in await p.evaluate("()=>document.querySelector('.gd main').textContent"))
        # sans compte : la clé s'efface
        await p.evaluate("()=>{const e=JSON.parse(localStorage.getItem('rm_coin_voisins_state_v1'));e.currentUserId='u-autre';e.users.push({id:'u-autre',name:'x',status:'approved'});localStorage.setItem('rm_coin_voisins_state_v1',JSON.stringify(e))}");await p.reload();await p.wait_for_selector('.gd .es');await p.evaluate("()=>__g.ouvrir('crise')");await p.wait_for_timeout(1500);r=await p.evaluate("()=>[document.querySelector('.gd main').textContent.slice(0,60),localStorage.getItem('guide_cle')]");ok('un autre compte voit rien, et la clé est effacée','🔒' in r[0] and r[1] is None,r)
        ok('aucune erreur',not er,er[:3]);print(sum(B),'/',len(B));await b.close()
try:asyncio.run(main())
finally:srv.terminate()

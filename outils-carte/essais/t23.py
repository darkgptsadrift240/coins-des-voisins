import sys,asyncio
sys.path.insert(0,'/home/claude/g3d/fb')
import functools,http.server,threading
def servir(port):
    H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='/home/claude/drift');H.log_message=lambda *a:None
    threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',port),H).serve_forever,daemon=True).start()
import base; base.servir=servir
from base import *
B=[]
def ok(n,c,i=''): B.append(bool(c));print(('  ok  ' if c else 'ÉCHEC ')+n+('' if c else ' → '+str(i)[:300]),flush=True)
IMG='img' in sys.argv

import json
import asyncio,json,sys

URL='https://essai.supabase.co'
membres=[{'id':'u-a','name':'Alice','status':'approved','realm':'coin'},{'id':'u-b','name':'Bruno','status':'approved'},{'id':'u-x','name':'Ami','status':'approved','realm':'amis'}]
distants=[];salon={};rangees={};compte={'msg':0};REF=[0]
def diff(joins,leaves):
    for c in list(salon.values()):
        c['ws'].send(json.dumps({'topic':'realtime:chezmoi-voisins','event':'presence_diff','payload':{'joins':joins,'leaves':leaves},'ref':None}))
def brancher(ws):
    moi={'ws':ws,'key':None,'meta':None}
    def recu(txt):
        m=json.loads(txt);ev=m['event']
        if ev=='phx_join':
            moi['key']=m['payload']['config']['presence']['key'];salon[moi['key']]=moi
            ws.send(json.dumps({'topic':m['topic'],'event':'phx_reply','payload':{'status':'ok','response':{}},'ref':m['ref']}))
            ws.send(json.dumps({'topic':m['topic'],'event':'presence_state','payload':{k:{'metas':[c['meta']]} for k,c in salon.items() if c['meta']},'ref':None}))
        elif ev=='phx_leave': ferme()
        elif ev=='presence':
            REF[0]+=1;vieux=moi['meta'];moi['meta']={**m['payload']['payload'],'phx_ref':str(REF[0])}
            diff({moi['key']:{'metas':[moi['meta']]}},{moi['key']:{'metas':[vieux]}} if vieux else {})
        elif ev=='broadcast':
            compte['msg']+=1
            for k,c in list(salon.items()):
                if c is not moi: c['ws'].send(json.dumps({'topic':m['topic'],'event':'broadcast','payload':m['payload'],'ref':None}))
    def ferme(*a):
        if salon.get(moi['key']) is moi:
            del salon[moi['key']]
            if moi['meta']: diff({}, {moi['key']:{'metas':[moi['meta']]}})
    ws.on_message(recu)
async def rest(route):
    r=route.request
    h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
    if r.method=='OPTIONS': return await route.fulfill(status=200,headers=h)
    if r.method=='POST':
        for x in json.loads(r.post_data): rangees[x['id']]=x['payload']
        return await route.fulfill(status=201,headers=h,body='')
    if 'id=eq.riviere' in r.url: return await route.fulfill(headers=h,content_type='application/json',body=json.dumps([{'payload':{'users':distants or membres}}]))
    await route.fulfill(headers=h,content_type='application/json',body=json.dumps([{'id':k,'payload':v} for k,v in rangees.items()]))
async def joueur(b,uid,errs):
    c=await b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True,permissions=['microphone'])
    etat={'currentUserId':uid,'users':membres,'config':{'supabaseUrl':URL,'supabaseKey':'sb_publishable_essai'}}
    if uid: await c.add_init_script("localStorage.setItem('rm_coin_voisins_state_v1',%s)"%json.dumps(json.dumps(etat)))
    await c.route('**/cdn.jsdelivr.net/**',cdn);await c.route(URL+'/rest/**',rest);await c.route_web_socket('wss://essai.supabase.co/**',brancher)
    pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(uid+': '+str(e)));pg.on('console',lambda m:errs.append(f'{uid}: {m.type} {m.text}') if m.type in('error','warning') and 'GPU' not in m.text and 'WebGL' not in m.text else None)
    await pg.goto('http://127.0.0.1:8903/jeu-essai/index.html');await pg.wait_for_function('!!window.__j && !!__j.voisinage && __j.items.dehors.length>5',timeout=120000,polling=500)
    await pg.evaluate('()=>__j.avancer(2,.05)')
    return pg

R3='/home/claude/g3d/chez/'
async def cdn(r):
    u=r.request.url;await r.fulfill(path=R3+('three.module.js' if u.endswith('three.module.js') else 'jsm/'+u.split('/jsm/')[1]),content_type='text/javascript')
async def main():
    async with async_playwright() as pw:
        servir(8903);b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);er=[]
        A=await joueur(b,'u-a',er);B_=await joueur(b,'u-b',er);T=lambda p,n=10:p.evaluate("n=>{__j.R.setAnimationLoop(null);__j.avancer(n,.05)}",n)
        async def laisse(ms=1500):
            for _ in range(int(ms/250)):
                await T(A,4);await T(B_,4);await A.wait_for_timeout(120)
        for p in(A,B_):
            await p.evaluate("()=>{document.getElementById('bvoisins').click();document.getElementById('vmontrer')?.click();document.getElementById('vxfermer').click()}")
        await laisse(3000);ok('les deux se voient',await A.evaluate("()=>__j.voisinage.etat().gens.length")==1 and await B_.evaluate("()=>__j.voisinage.etat().gens.length")==1)
        for p in(A,B_): await p.evaluate("()=>__j.allerRive('x')")
        ev=A.evaluate
        async def photo(p,n): await p.evaluate("()=>__j.montrer()");await p.screenshot(path=f'/home/claude/drift/li{n}.jpg',type='jpeg',quality=88)
        # par le cellulaire : une livraison
        ok('pas de « Caller un char » permanent',await ev("()=>![...document.querySelectorAll('.bprom button,#ract button')].some(b=>/Caller/.test(b.textContent))"))
        await ev("()=>{__j.ajouter('panda');window.G=__j.items.dehors.at(-1);__j.choisir(null);G.position.set(3.9,0,7.7)}")
        for p in(A,B_): await p.evaluate("()=>__j.allerRive('x')")
        await laisse(1500);await A.evaluate("()=>{const p=__j.persos.dehors.g.position;p.x=2400+17.5;p.z=22;G.position.set(2419,0,20);G.rotation.y=0;__j.avancer(4,.05)}")
        await A.click('#btel');await T(A,40);await photo(A,0);ok('les services dans le téléphone',await ev("()=>!!document.getElementById('telchar')&&!!document.getElementById('tellift')"))
        await A.click('#tellift');await A.wait_for_timeout(700);await T(A,30);r=await ev("()=>[...document.querySelectorAll('#lift button')].map(b=>b.textContent)");ok('bénévoles, voisin en ligne, monde du party',any('bénévoles' in q for q in r) and any('Bruno' in q for q in r) and len(r)>=4,r);await photo(A,1)
        # 1) un bénévole
        await ev("()=>document.querySelector('#lift [data-q=b]').click()");ok('y s’en vient',await ev("()=>__j.lift.etat()?.e==='vient'"));await T(A,20);await photo(A,2);r=await ev("()=>{for(let i=0;i<400&&__j.lift.etat()?.e!=='la';i++)__j.avancer(1,.05);return __j.lift.etat()?.e}");ok('y est là',r=='la',r);await photo(A,3)
        await A.click('#liftemb');await T(A,30);ok('à bord',await ev("()=>__j.lift.actif&&!__j.persos.dehors.g.visible"));await photo(A,4);await T(A,60);await A.wait_for_timeout(1100);await T(A,14);await photo(A,5);r=await ev("()=>{const p=__j.persos.dehors.g.position;return[p.x,p.z,G.position.x,G.position.z,__j.lift.etat()?.e]}");ok('rendu chez nous, mon char aussi',abs(r[0])<10 and abs(r[1])<14 and abs(r[2]-3.9)<.1,r);await T(A,140);ok('le chauffeur repart',await ev("()=>!__j.lift.enCours&&!document.body.classList.contains('passager')"));r=await ev("()=>{const p=__j.persos.dehors.g.position,z=p.z,x=p.x;__j.touches.a=1;__j.avancer(20,.05);__j.touches.a=0;return Math.hypot(p.x-x,p.z-z)}");ok('je marche après',r>.5,r)
        # 2) un vrai voisin
        await A.evaluate("()=>__j.allerRive('x')");await A.evaluate("()=>{const p=__j.persos.dehors.g.position;p.x=2400+17.5;p.z=22;__j.avancer(4,.05)}");await B_.evaluate("()=>{__j.retourMaison();__j.ajouter('glisse');__j.choisir(null)}");await laisse(1500)
        await A.evaluate("()=>{__j.lift.ouvrir();document.querySelector('#lift [data-q=v]').click()}");await laisse(700);ok('ça sonne chez Bruno',await B_.evaluate("()=>!!document.getElementById('liftoui')&&!document.getElementById('lift').hidden"));await photo(B_,6);await B_.evaluate("()=>document.getElementById('liftoui').click()");await B_.wait_for_timeout(2500);await laisse(2500)
        r=await B_.evaluate("()=>[__j.char_.actif(),__j.persos.dehors.g.position.x,__j.persos.dehors.g.position.z]");ok('Bruno est au party dans son char',r[0] and r[1]>2300,r);r=await ev("()=>[!document.getElementById('lbar').hidden,document.getElementById('lbar').textContent,__j.voisinage.etat().gens[0]]");ok('Alice peut embarquer',r[0] and 'Bruno' in r[1],r);await photo(A,7);await ev("()=>document.getElementById('liftemb').click()");await laisse(900);ok('Bruno le sait',await B_.evaluate("()=>!!document.getElementById('liftfin')"));x0=await ev("()=>{const p=__j.persos.dehors.g.position;return[p.x,p.z]}")
        await B_.evaluate("()=>{__j.touches.a=1}");await laisse(1800);await B_.evaluate("()=>{__j.touches.a=0}");await laisse(700);x1=await ev("()=>{const p=__j.persos.dehors.g.position;return[p.x,p.z,__j.lift.actif]}");y1=await B_.evaluate("()=>{const p=__j.char_.objet().position;return[p.x,p.z]}");ok('Alice roule avec Bruno',x1[2] and abs(x1[0]-y1[0])<3 and abs(x1[1]-y1[1])<3,(x0,x1,y1));await photo(A,8)
        # il change de coin : elle suit
        await B_.evaluate("()=>__j.allerRue('x')");await laisse(5000);await A.wait_for_timeout(1500);await laisse(3500);x1=await ev("()=>__j.persos.dehors.g.position.x");ok('elle le suit jusque dans la rue',x1<-400,x1);await photo(A,9)
        await B_.evaluate("()=>document.getElementById('liftfin').click()");await laisse(1500);await A.wait_for_timeout(1000);await T(A,20);r=await ev("()=>{const p=__j.persos.dehors.g.position;return[p.x,p.z,__j.lift.enCours,document.body.classList.contains('passager')]}");ok('rendue chez elle',abs(r[0])<10 and not r[2] and not r[3],r)
        e=[x for x in er if 'ERR_' not in x and '404' not in x];ok('aucune erreur',not e,e[:4]);print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())

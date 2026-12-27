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
    await pg.goto('http://127.0.0.1:8902/jeu-essai/index.html');await pg.wait_for_function('!!window.__j && !!__j.voisinage && __j.items.dehors.length>5',timeout=120000,polling=500)
    await pg.evaluate('()=>__j.avancer(2,.05)')
    return pg

R3='/home/claude/g3d/chez/'
async def cdn(r):
    u=r.request.url;await r.fulfill(path=R3+('three.module.js' if u.endswith('three.module.js') else 'jsm/'+u.split('/jsm/')[1]),content_type='text/javascript')
async def main():
    async with async_playwright() as pw:
        servir(8902);b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);er=[]
        A=await joueur(b,'u-a',er);B_=await joueur(b,'u-b',er);T=lambda p,n=10:p.evaluate("n=>{__j.R.setAnimationLoop(null);__j.avancer(n,.05)}",n)
        async def laisse(ms=1500):
            for _ in range(int(ms/250)):
                await T(A,4);await T(B_,4);await A.wait_for_timeout(120)
        for p in(A,B_):
            await p.evaluate("()=>{document.getElementById('bvoisins').click();document.getElementById('vmontrer')?.click();document.getElementById('vxfermer').click()}")
        await laisse(3000);ok('les deux se voient',await A.evaluate("()=>__j.voisinage.etat().gens.length")==1 and await B_.evaluate("()=>__j.voisinage.etat().gens.length")==1)
        for p in(A,B_): await p.evaluate("()=>__j.allerRive('x')")
        for p in(A,B_): await p.route('**/clip-leger_3.mp4',lambda r:r.fulfill(path='/tmp/clip_test.webm',content_type='video/webm'))
        await laisse(1500)
        # les deux partent voir le show : chacun sa place
        for p in(A,B_): await p.evaluate("()=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment('soir');__j.bord.pagaye.partir({tache:'show'})}");await laisse(400)
        for _ in range(34): await T(A,16);await T(B_,16);await A.wait_for_timeout(260)
        a,c=[await p.evaluate("()=>{const e=__j.bord.pagaye.etat();return[e.x,e.z,e.arr]}") for p in(A,B_)];d=((a[0]-c[0])**2+(a[1]-c[1])**2)**.5;ok('chacun sa place devant la scène',a[2] and c[2] and d>2.2,(a,c))
        r=await B_.evaluate("()=>{const v=__j.voisinage;const S=__j.persos.dehors.g.parent;const g=v.etat().gens[0];return[g,__j.bord.pagaye.etat().x]}");ok('Bruno voit Alice en kayak',r[0]['perso'] and r[0]['vu'],r)
        await laisse(1200);await B_.evaluate("()=>{const e=__j.voisinage.etat().gens[0].pos,m=__j.bord.pagaye.etat(),c=__j.cam;__j.montrer();c.clearViewOffset();const g=__j.bord.groupe().position.y;c.position.set((e[0]+2400+m.x)/2-3.5,g+1.4,(e[1]+m.z)/2-5.5);c.lookAt((e[0]+2400+m.x)/2+.5,g+.3,(e[1]+m.z)/2+1);c.fov=50;c.updateProjectionMatrix();__j.R.render(__j.persos.dehors.g.parent,c)}");await B_.screenshot(path='/home/claude/drift/deux.jpg',type='jpeg',quality=90)
        # se rentrer dedans : on glisse, on passe pas au travers
        # une toilette occupée par l’autre
        await A.evaluate("()=>{__j.bord.pagaye.sortirDe(true);const p=__j.persos.dehors.g.position;p.x=2400+13.98;p.z=21.15;__j.avancer(6,.05);[...document.querySelectorAll('#ract button')].find(b=>/toilette/.test(b.textContent)).click();__j.avancer(60,.05)}");await laisse(900);await B_.evaluate("()=>{__j.bord.pagaye.sortirDe(true);__j.avancer(3,.05)}");r=await B_.evaluate("()=>__j.bord.festival.etat.libre");ok('la toilette d’Alice est occupée chez Bruno',r==1,r)
        r=await B_.evaluate("()=>{let k=0;__j.persos.dehors.g.parent.traverse(o=>{if(o.name==='x')k++});return __j.voisinage.etat().gens.length}");ok('toujours deux',r==1,r)
        e=[x for x in er if 'ERR_' not in x and '404' not in x];ok('aucune erreur',not e,e[:4]);print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())

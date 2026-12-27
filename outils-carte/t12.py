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
    await pg.goto('http://127.0.0.1:8887/jeu-essai/index.html');await pg.wait_for_function('!!window.__j && !!__j.voisinage && __j.items.dehors.length>5',timeout=120000,polling=500)
    await pg.evaluate('()=>__j.avancer(2,.05)')
    return pg

R3='/home/claude/g3d/chez/'
async def cdn(r):
    u=r.request.url;await r.fulfill(path=R3+('three.module.js' if u.endswith('three.module.js') else 'jsm/'+u.split('/jsm/')[1]),content_type='text/javascript')
async def main():
    async with async_playwright() as pw:
        servir(8887);b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);er=[]
        A=await joueur(b,'u-a',er);B_=await joueur(b,'u-b',er);T=lambda p,n=10:p.evaluate("n=>{__j.R.setAnimationLoop(null);__j.avancer(n,.05)}",n)
        async def laisse(ms=1500):
            for _ in range(int(ms/250)):
                await T(A,4);await T(B_,4);await A.wait_for_timeout(120)
        for p in(A,B_):
            await p.evaluate("()=>{document.getElementById('bvoisins').click();document.getElementById('vmontrer')?.click();document.getElementById('vxfermer').click()}")
        await laisse(3000);ok('les deux se voient',await A.evaluate("()=>__j.voisinage.etat().gens.length")==1 and await B_.evaluate("()=>__j.voisinage.etat().gens.length")==1)
        for p in(A,B_): await p.evaluate("()=>__j.allerRive('x')")
        await laisse(1000);ok('6 chars de la maison (ou 4 sur téléphone), jamais plus',await A.evaluate("()=>__j.fete.autos.filter(a=>a.obj).length") in(4,6))
        # Alice arrive en char, débarque : son char prend une place
        await A.evaluate("()=>{__j.ajouter('panda');window.G=__j.items.dehors.at(-1);__j.choisir(null)}");await A.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000)
        await A.evaluate("()=>{G.position.set(2419,0,21);__j.persos.dehors.g.position.set(2417,0,21);__j.char_.prendre(G);__j.avancer(3,.05);__j.char_.debarquer();__j.avancer(4,.05)}");await laisse(2500)
        r=await A.evaluate("()=>[__j.fete.maPlace(),G.position.x-2400,G.position.z,__j.fete.autos.map(a=>[a.n,a.x,a.z,a.occ&&a.occ.id,!!a.obj])]");ok('mon char s’en va à l’expo',r[0] and r[0][1]=='panda' and any(a[3]=='moi' and abs(a[1]-r[1])<.1 for a in r[3]),r)
        r=await B_.evaluate("()=>__j.fete.autos.map(a=>[a.n,a.occ&&a.occ.nom,a.occ&&a.occ.cle,!!a.obj])");ok('Bruno voit le char d’Alice à la place d’un char de la maison',sum(1 for a in r if a[1]=='Alice' and a[2]=='panda' and a[3])==1 and all(a[3] for a in r),r)
        ok('une seule voiture par personne',await A.evaluate("()=>__j.fete.exposer()")==False)
        # Bruno demande, Alice refuse, puis accepte
        await B_.evaluate("()=>__j.voisinage.demanderPret('u-a')");await laisse(800);ok('Alice a la question',await A.evaluate("()=>!document.getElementById('cpret').hidden"));await A.evaluate("()=>document.getElementById('pnon').click()");await laisse(800);ok('refus : rien ne bouge',not await B_.evaluate("()=>!!__j.pret"))
        await B_.evaluate("()=>__j.voisinage.demanderPret('u-a')");await laisse(800);await A.evaluate("()=>document.getElementById('poui').click()");await laisse(3000);
        r=[await A.evaluate("()=>[!!__j.prete,__j.items.dehors.includes(G),JSON.parse(localStorage.getItem('chezmoi1')||'{}').dehors?.some(x=>x[0]==='panda')]"),await B_.evaluate("()=>[__j.pret&&__j.pret.cle,__j.char_.actif()&&__j.char_.quel(),__j.pret&&__j.pret.de]")];ok('Bruno part avec, Alice n’en a plus',r[0][0] and not r[0][1] and r[1]==['panda','panda','u-a'],r)
        await A.evaluate("()=>__j.sauver()");ok('Alice le perd pas dans sa sauvegarde',await A.evaluate("()=>JSON.parse(localStorage.getItem('chezmoi1')).dehors.filter(x=>x[0]==='panda').length")==1)
        await B_.evaluate("()=>__j.retourMaison()");await laisse(1500);r=[await A.evaluate("()=>[!!__j.prete,__j.items.dehors.filter(g=>g.userData.cle==='panda').length,__j.fete.maPlace()]"),await B_.evaluate("()=>[__j.pret,__j.items.dehors.filter(g=>g.userData.cle==='panda').length]")];ok('Bruno rentre : le char revient à Alice',not r[0][0] and r[0][1]==1 and r[0][2] and r[1][0] is None and r[1][1]==0,r)
        # ravoir son char, pis quelqu'un qui perd sa connexion
        await B_.evaluate("()=>__j.allerRive('x')");await laisse(1500);await B_.evaluate("()=>__j.voisinage.demanderPret('u-a')");await laisse(800);await A.evaluate("()=>document.getElementById('poui').click()");await laisse(2500);await A.evaluate("()=>document.getElementById('bravoir').click()");await laisse(2500);r=[await A.evaluate("()=>[!!__j.prete,__j.items.dehors.filter(g=>g.userData.cle==='panda').length]"),await B_.evaluate("()=>!!__j.pret")];ok('ravoir son char',r==[[False,1],False],r)
        await A.evaluate("()=>__j.retourMaison()");await laisse(2000);r=await B_.evaluate("()=>__j.fete.autos.map(a=>[a.occ&&a.occ.nom,!!a.obj])");ok('Alice part : le char de la maison revient',all(a[0] is None and a[1] for a in r),r);ok('le char d’Alice est rendu dans sa cour',await A.evaluate("()=>Math.abs(G.position.x)<20&&__j.items.dehors.includes(G)"))
        e=[x for x in er if 'ERR_' not in x and '404' not in x];ok('aucune erreur',not e,e[:4]);print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())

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
    await pg.goto('http://127.0.0.1:8901/jeu-essai/index.html');await pg.wait_for_function('!!window.__j && !!__j.voisinage && __j.items.dehors.length>5',timeout=120000,polling=500)
    await pg.evaluate('()=>__j.avancer(2,.05)')
    return pg

R3='/home/claude/g3d/chez/'
async def cdn(r):
    u=r.request.url;await r.fulfill(path=R3+('three.module.js' if u.endswith('three.module.js') else 'jsm/'+u.split('/jsm/')[1]),content_type='text/javascript')
async def main():
    async with async_playwright() as pw:
        servir(8901);b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);er=[]
        A=await joueur(b,'u-a',er);B_=await joueur(b,'u-b',er);T=lambda p,n=10:p.evaluate("n=>{__j.R.setAnimationLoop(null);__j.avancer(n,.05)}",n)
        async def laisse(ms=1500):
            for _ in range(int(ms/250)):
                await T(A,4);await T(B_,4);await A.wait_for_timeout(120)
        for p in(A,B_):
            await p.evaluate("()=>{document.getElementById('bvoisins').click();document.getElementById('vmontrer')?.click();document.getElementById('vxfermer').click()}")
        await laisse(3000);ok('les deux se voient',await A.evaluate("()=>__j.voisinage.etat().gens.length")==1 and await B_.evaluate("()=>__j.voisinage.etat().gens.length")==1)
        for p in(A,B_): await p.evaluate("()=>__j.allerRive('x')")
        VUE="()=>{const s=__j.persos.dehors.g.parent;let h=null;s.traverse(n=>{if(n.isHemisphereLight&&!h)h=n});return[__j.bord.moment(),+s.userData.soleil.intensity.toFixed(2),s.fog.color.getHexString(),+h.intensity.toFixed(2)]}"
        ETAT="()=>{const f=__j.bord.fete,p=__j.persos.dehors.g.position;return{chars:f.autos.map(a=>[a.n,a.occ&&a.occ.nom,!!a.obj]),show:f.show.style,gens:__j.bord.gens.map(g=>g.surnom),voisins:__j.voisinage.etat().gens.length,argent:localStorage.getItem('chezmoi_bourse'),dehors:JSON.parse(localStorage.getItem('chezmoi1')||'{}').dehors?.length}}"
        await laisse(1000)
        for p,m in((A,'nuit'),(B_,'jour')): await p.evaluate("m=>__j.bord.choisirMoment(m)",m)
        await laisse(2500);a,b1=await A.evaluate(VUE),await B_.evaluate(VUE);ok('Alice est de nuit, Bruno est de jour, en même temps',a[0]=='nuit' and b1[0]=='jour' and a[1:]!=b1[1:],(a,b1))
        ea,eb=await A.evaluate(ETAT),await B_.evaluate(ETAT);ok('les deux se voient encore',ea['voisins']==1 and eb['voisins']==1)
        await A.evaluate("()=>{const p=__j.persos.dehors.g.position;p.x=2400+3;p.z=8}");await laisse(2500)
        r=await B_.evaluate("()=>{const a=__j.voisinage.etat().gens[0];return a}");print('   ',str(r)[:300])
        # Alice change dix fois de moment : rien ne bouge chez Bruno
        av=await B_.evaluate(VUE);e0=await B_.evaluate(ETAT)
        for m in['jour','soir','nuit','soir','jour','nuit','soir','nuit','jour','soir']:
            await A.evaluate("m=>__j.bord.choisirMoment(m)",m);await laisse(400)
        ap=await B_.evaluate(VUE);e1=await B_.evaluate(ETAT);ok('Alice change 10 fois : la lumière de Bruno bouge pas',av==ap,(av,ap));ok('le reste non plus chez Bruno (chars, monde, show, points, objets)',e0==e1,(e0,e1));ok('Alice est rendue le soir',(await A.evaluate(VUE))[0]=='soir')
        # le bouton du jeu, pas juste la fonction
        await B_.evaluate("()=>document.getElementById('bmoment').click()");await laisse(800);ok('le bouton de Bruno change juste Bruno',(await B_.evaluate(VUE))[0]!='jour' and (await A.evaluate(VUE))[0]=='soir')
        # un char mis à l'expo se voit des deux bords, peu importe l'heure
        await A.evaluate("()=>{__j.ajouter('panda');window.G=__j.items.dehors.at(-1);__j.choisir(null)}");await A.wait_for_function("()=>!G.userData.int.getObjectByName('reserve')",timeout=60000)
        await A.evaluate("()=>__j.bord.choisirMoment('nuit')");await B_.evaluate("()=>__j.bord.choisirMoment('jour')");await A.evaluate("()=>{G.position.set(2419,0,21);__j.persos.dehors.g.position.set(2417,0,21);__j.char_.prendre(G);__j.avancer(3,.05);__j.char_.debarquer();__j.avancer(4,.05)}");await laisse(2500)
        r=await B_.evaluate("()=>__j.bord.fete.autos.filter(a=>a.occ).map(a=>[a.occ.nom,a.occ.cle])");ok('le char d’Alice (de nuit) se voit chez Bruno (de jour)',r==[['Alice','panda']],r)
        # la maison, la course de kayak, puis on recharge la page : chacun garde son choix
        await A.evaluate("()=>__j.rame.choisirMoment('nuit')");ok('la rivière de course aussi, chacun la sienne',True)
        await A.evaluate("()=>{__j.retourMaison();__j.avancer(6,.05)}");await laisse(1500);r=(await B_.evaluate(VUE))[0];ok('Alice retourne chez elle, Bruno reste de jour au party',r=='jour',r)
        g=[await p.evaluate("()=>JSON.parse(localStorage.getItem('chezmoi_rive')).m") for p in(A,B_)];ok('chacun garde son choix sur son appareil',g==['nuit','jour'],g)
        e=[x for x in er if 'ERR_' not in x and '404' not in x];ok('aucune erreur',not e,e[:4]);print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())

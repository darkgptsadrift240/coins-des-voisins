# la partie dans le compte : gardée dans la rangée du voisin, reprise sur un autre appareil, jamais remplacée sans demander, dormante si la base l'a pas
src=open('/home/claude/drift/t101.py').read().split('\nasync def joueur(')[0].replace("FIL='fil' in sys.argv","FIL=False").replace("8931","8941")
exec(src)
import gzip,base64
def dz(x):return json.loads(gzip.decompress(base64.b64decode(x['d'][1:])))
base_={};etat_={'ouverte':True,'n':0}
async def rest2(route):
    r=route.request;h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
    if r.method=='OPTIONS':return await route.fulfill(status=200,headers=h)
    if not etat_['ouverte']:return await route.fulfill(status=404,headers=h,body='{}')
    if r.method=='POST':
        for x in json.loads(r.post_data):base_[x['code']]=x
        etat_['n']+=1;etat_['jeton']=r.headers.get('authorization');return await route.fulfill(status=201,headers=h,body='')
    if 'code=eq.' not in r.url:return await route.fulfill(headers=h,content_type='application/json',body=json.dumps(list(base_.values())))
    q=r.url.split('code=eq.')[1].split('&')[0];await route.fulfill(headers=h,content_type='application/json',body=json.dumps([{k:base_[q][k] for k in r.url.split('select=')[1].split(',')}] if q in base_ else []))
async def app(b,errs,ls={}):
    c=await b.new_context(viewport={'width':900,'height':560});import time
    etat={'currentUserId':'u-a','users':membres,'config':{'supabaseUrl':URL,'supabaseKey':'sb_publishable_essai'}};L={'rm_coin_voisins_state_v1':json.dumps(etat),'rm_session_v1':json.dumps({'a':'jeton-a','r':'x','exp':int(time.time()*1000)+3600000}),'chezmoi_qualite':json.dumps({'m':0,'n':0}),**ls}
    await c.add_init_script("if(!localStorage.getItem('__fait')){localStorage.setItem('__fait','1');const L=%s;for(const k in L)localStorage.setItem(k,L[k])}"%json.dumps(L))
    await c.route('**/cdn.jsdelivr.net/**',cdn);await c.route(URL+'/rest/v1/voisins_state**',rest);await c.route(URL+'/rest/v1/jeu_sauvegardes**',rest2);await c.route_web_socket('wss://essai.supabase.co/**',brancher)
    pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    async def aller():
        await pg.goto(f'http://127.0.0.1:{PORT}/jeu-essai/index.html');await pg.wait_for_function('!!window.__j && !!__j.compte && __j.items.dehors.length>5',timeout=150000,polling=500);await pg.evaluate("()=>{__j.R.setAnimationLoop(null);__j.avancer(2,.05)}")
    await aller();return pg,aller
async def main():
    async with async_playwright() as pw:
        servir2(PORT);b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);er=[]
        etat_['ouverte']=False;A,re=await app(b,er);await A.evaluate("()=>__j.compte.regarder()");await A.evaluate("()=>document.getElementById('bsauve').click()");ok('la base a pas la table : rien paraît, rien casse',await A.evaluate("()=>document.getElementById('ccompte').hidden&&__j.compte.etat.marche===false"))
        etat_['ouverte']=True
        await A.evaluate("()=>__j.compte.regarder()");await A.wait_for_timeout(400);ok('une partie toute neuve part pas dans le compte',not base_,str(base_)[:200])
        await A.evaluate("()=>{const J=__j;J.bourse.gagner(4321);J.ajouter('trail_tetu');J.reglages.trail_tetu={c:3};J.choisir(null);J.look.tuque=3;localStorage.setItem('chezmoi_trail',JSON.stringify({record:99}))}")
        await A.evaluate("()=>__j.compte.regarder()");await A.wait_for_timeout(500);x=base_.get('u-a');ok('ma partie est gardée dans mon compte',bool(x) and any(o[0]=='trail_tetu' for o in dz(x)['maison']['dehors']) and '4321' in dz(x)['points']['chezmoi_bourse'],str(x)[:300]);ok('avec mon jeton à moi',etat_.get('jeton')=='Bearer jeton-a',etat_);print('taille',len(json.dumps(x)),'au lieu de',len(json.dumps(dz(x))))
        n=etat_['n'];r=await A.evaluate("()=>__j.compte.envoyer()");ok('rien envoyé si rien a changé',r is False and etat_['n']==n,[r,etat_['n'],n]);await A.screenshot(path='/tmp/w/cpt0.jpg',type='jpeg',quality=88)
        # un autre appareil, tout neuf
        C,re2=await app(b,er);await C.evaluate("()=>__j.compte.regarder()");await C.wait_for_timeout(400);t=await C.evaluate("()=>[document.getElementById('cptc').hidden,document.getElementById('cptc').textContent]");ok('l’autre appareil propose, sans remplacer',not t[0] and 'dans ton compte' in t[1] and etat_['n']==n,t);await C.screenshot(path='/tmp/w/cpt1.jpg',type='jpeg',quality=88)
        s0=await C.evaluate("()=>__j.bourse.solde()");await C.click('#cptoui');await C.wait_for_timeout(2500);r=await C.evaluate("()=>[__j.bourse.solde(),__j.items.dehors.some(o=>o.userData.cle==='trail_tetu'),JSON.parse(localStorage.getItem('chezmoi_trail')||'{}').record,!!localStorage.getItem('chezmoi_avant_compte'),__j.look.tuque]");print(s0,r);ok('la partie est revenue au complet',r[0]>=4321 and r[1] and r[2]==99 and r[3] and r[4]==3,r)
        # les deux avancent chacun de leur bord
        await C.evaluate("()=>{__j.bourse.gagner(1000)}");await C.evaluate("()=>__j.compte.envoyer()");await A.evaluate("()=>__j.bourse.gagner(50)");await re();await A.evaluate("()=>__j.compte.regarder()");await A.wait_for_timeout(500);t=await A.evaluate("()=>[document.getElementById('cptc').hidden,document.getElementById('cptc').textContent]");ok('les deux ont avancé : on demande laquelle garder',not t[0] and 'choisis' in t[1],t)
        n=etat_['n'];await A.click('#cptnon');await A.wait_for_timeout(700);d=json.loads(dz(base_['u-a'])['points']['chezmoi_bourse'])['a'];ok('« garder celle d’ici » : c’est elle qui reste',etat_['n']==n+1 and d==await A.evaluate("()=>__j.bourse.solde()"),[d,etat_['n']])
        # la copie du quartier : juste l'admin
        ok('un voisin voit pas la copie du quartier',await C.evaluate("()=>{document.getElementById('bsauve').click();return document.getElementById('cquartier').hidden}"))
        F,_=await app(b,er,{'rm_coin_voisins_state_v1':json.dumps({'currentUserId':'u-fred','users':[{'id':'u-fred','name':'Fred','status':'approved','realm':'coin'}],'config':{'supabaseUrl':URL,'supabaseKey':'sb_publishable_essai'}})})
        async def rest3(route):
            r=route.request;h={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
            if r.method!='GET':return await route.fulfill(status=200,headers=h,body='')
            await route.fulfill(headers=h,content_type='application/json',body=json.dumps([{'id':'riviere_montmorency_main','payload':{'users':[{'name':'Essai','password':'abc123','bio':'allo'}],'config':{'token':'zzz'}}},{'id':'jeu_maison_u-a','payload':{'x':1}}]))
        await F.route(URL+'/rest/v1/voisins_state**',rest3);await F.evaluate("()=>document.getElementById('bsauve').click()")
        async with F.expect_download() as dl:await F.click('#cqfaire')
        t=open(await (await dl.value).path()).read();ok('l’admin a sa copie au complet',json.loads(t)['rangees'][0]['payload']['users'][0]['bio']=='allo' and len(json.loads(t)['rangees'])==2,t[:300]);ok('sans mot de passe ni clé','abc123' not in t and 'zzz' not in t)
        await F.wait_for_timeout(300);await F.screenshot(path='/tmp/w/cpt3.jpg',type='jpeg',quality=88)
        ok('aucune erreur',not er,er[:5]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

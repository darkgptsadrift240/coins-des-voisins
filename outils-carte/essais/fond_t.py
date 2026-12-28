# Le fond d'écran : hors du paquet, une seule prise par appareil, jamais écrasé par un voisin qui l'a pas encore reçu
src=open('/home/claude/garde/e2e3.py').read().split('async def main():')[0].replace('8981','8982')
exec(src)
import random
def image(n,g):
    random.seed(g);import base64;return 'data:image/jpeg;base64,'+base64.b64encode(bytes(random.randrange(256) for _ in range(n))).decode()
async def main():
    demarrer(); servir(8982)
    async with async_playwright() as pw:
        br=await pw.chromium.launch();cf,fred=await nouveau(br,'fred',1100,800);await inscrire(fred,'Fred','Chalet-neige-482');sql("update membres set statut='approuve', role='admin', code='u-fred' where nom='Fred'")
        A=image(99800,1);D=image(99000,2)
        # comme aujourd'hui en ligne : l'image au complet dans les deux rangées
        await connecter(fred,'fred','Chalet-neige-482');await fred.wait_for_timeout(1500)
        poids=lambda i:int(un(f"select octet_length(payload::text) from voisins_state where id='{i}'") or 0);ref=lambda i:un(f"select left(payload->>'wallpaperUrl',30) from voisins_state where id='{i}'")
        pousser=lambda p:p.evaluate("()=>pushStateToActiveBackend()");tirer=lambda p:p.evaluate("()=>pullStateFromActiveBackend(false)")
        await fred.evaluate("w=>{state.fondVoulu='';state.wallpaperUrl=w;state.wallpaperUpdatedAt=Date.now();saveState()}",A);await fred.wait_for_timeout(3500)
        ok('le paquet porte juste l’empreinte',ref('riviere_montmorency_main').startswith('fond:') and poids('riviere_montmorency_main')<60000,[ref('riviere_montmorency_main'),poids('riviere_montmorency_main')]);ok('l’image est dans la rangée des membres',un("select (payload->>'wallpaperUrl')=%s from voisins_state where id='amis_partage'"%lit(A))=='t',ref('amis_partage'))
        # après un envoi, on retélécharge pas son propre paquet
        POIDS.clear();await fred.evaluate("()=>{state.updatedAt=Date.now();saveState()}");await fred.wait_for_timeout(2500);await tirer(fred);await fred.wait_for_timeout(600);ok('son propre envoi se retélécharge plus',POIDS.get('fred',0)<3000,POIDS)
        ca,alice=await nouveau(br,'alice');await inscrire(alice,'Alice','Sapin-vert-9134');sql("update membres set statut='approuve' where nom='Alice'");await connecter(alice,'Alice','Sapin-vert-9134');await alice.wait_for_timeout(3000)
        ok('Alice a le vrai fond',await alice.evaluate("w=>state.wallpaperUrl===w&&!state.fondVoulu&&document.getElementById('wallpaper-layer').style.backgroundImage.includes(w.slice(0,60))",A))
        POIDS.clear()
        for k in range(3):
            await fred.evaluate("k=>{state.posts.unshift({id:'p'+k,userId:'u-fred',authorId:'u-fred',type:'news',title:'t'+k,body:'t'+k,createdAt:Date.now(),updatedAt:Date.now(),comments:[]});saveState()}",k);await fred.wait_for_timeout(1800);await tirer(alice);await alice.wait_for_timeout(700)
        ok('trois nouvelles : Alice reprend jamais l’image',0<POIDS.get('alice',0)<150000,POIDS);print('   reçu par Alice pour 3 nouvelles :',POIDS.get('alice'),'octets (avant : au moins',3*len(A),')')
        await alice.reload(wait_until='domcontentloaded');await alice.wait_for_timeout(5000);POIDS.clear();await tirer(alice);await alice.wait_for_timeout(1200);ok('après avoir rechargé, le fond est encore là sans le reprendre',await alice.evaluate("w=>state.wallpaperUrl===w",A) and POIDS.get('alice',0)<60000,POIDS)
        # Fred change d'image pendant qu'Alice écrit
        await ca.route('**/rest/v1/voisins_state?id=eq.amis_partage*',lambda r:r.abort())
        await fred.evaluate("w=>{state.fondVoulu='';state.wallpaperUrl=w;state.wallpaperUpdatedAt=Date.now();saveState()}",D);await fred.wait_for_timeout(3500);R=ref('riviere_montmorency_main')
        await tirer(alice);await alice.wait_for_timeout(900);await alice.evaluate("()=>{state.posts.unshift({id:'pa',userId:state.currentUserId,authorId:state.currentUserId,type:'news',title:'a',body:'a',createdAt:Date.now(),updatedAt:Date.now(),comments:[]});saveState()}");await alice.wait_for_timeout(2500)
        ok('Alice a pas encore la neuve : son envoi garde la bonne empreinte',ref('riviere_montmorency_main')==R and un("select count(*) from jsonb_array_elements((select payload->'posts' from voisins_state where id='riviere_montmorency_main')) x where x->>'id'='pa'")=='1',[R,ref('riviere_montmorency_main')])
        await ca.unroute('**/rest/v1/voisins_state?id=eq.amis_partage*');await alice.evaluate("()=>{fondDernier=0;lastRemoteUpdatedAt=''}");await tirer(alice);await alice.wait_for_timeout(2500);ok('la neuve arrive au prochain passage',await alice.evaluate("w=>state.wallpaperUrl===w",D))
        await tirer(fred);await fred.wait_for_timeout(1200);ok('Fred garde la sienne',await fred.evaluate("w=>state.wallpaperUrl===w",D))
        # enlever le fond, pis une adresse ordinaire
        await fred.evaluate("()=>{state.fondVoulu='';state.wallpaperUrl='';state.wallpaperUpdatedAt=Date.now();saveState()}");await fred.wait_for_timeout(3000);await tirer(alice);await alice.wait_for_timeout(900);ok('fond enlevé : enlevé partout',await alice.evaluate("()=>state.wallpaperUrl===''"))
        # la base d'aujourd'hui (image au complet dans le paquet) : la nouvelle version la lit pareil, pis l'allège au premier envoi
        sql("update voisins_state set payload=jsonb_set(jsonb_set(payload,'{wallpaperUrl}',to_jsonb(%s::text)),'{wallpaperUpdatedAt}',to_jsonb(%d)),updated_at=now()"%(lit(A),2000000000000));await tirer(alice);await alice.wait_for_timeout(1200);ok('vieux format encore lu',await alice.evaluate("w=>state.wallpaperUrl===w",A));await alice.evaluate("()=>saveState()");await alice.wait_for_timeout(2500);ok('allégé tout seul au premier envoi',ref('riviere_montmorency_main').startswith('fond:'),ref('riviere_montmorency_main'))
        cn,neuf=await nouveau(br,'neuf');await connecter(neuf,'Alice','Sapin-vert-9134');await neuf.wait_for_timeout(3000);ok('un appareil neuf prend le fond',await neuf.evaluate("w=>state.wallpaperUrl===w",A))
        ok('aucune erreur JavaScript',not ERR,ERR[:4]);print('BILAN %d/%d'%(sum(BILAN),len(BILAN)));await br.close()
    arreter()
asyncio.run(main())

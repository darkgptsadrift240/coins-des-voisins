# portes, capots, moteurs, intérieurs : tous les chars, dans le vrai jeu
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8881,larg=900,haut=560);ev=p.evaluate;err=[];p.on('pageerror',lambda e:err.append(str(e)[:300]));T=[]
        def ok(t,v,x=''):T.append(bool(v));print('ok' if v else 'ÉCHEC',t,'' if v else x,flush=True)
        K=['auto','berline','compacte','hayon','coupe','familiale','vus','toutterrain','fourgonnette','camion','gratte','remorqueuse','glisse','panda','rotor','turbo']
        r=await ev("""async K=>{const s=__j.persos.dehors.g.parent,R={};__j.R.setAnimationLoop(null);for(const c of K){const v=__j.creerVehicule(c,null);v.obj.position.set(0,0,40);s.add(v.obj);let pe=null,H=null;for(let i=0;i<40&&!pe;i++){await new Promise(r=>setTimeout(r,150));v.obj.traverse(o=>{pe=pe||o.userData.pentures;H=H||o.userData.habitacle})}if(!pe){R[c]='pas de portes';v.ote();continue}await H?.voir(0);pe.portes(1);await pe.capot(1);for(let i=0;i<50;i++)pe.maj(.05);const a=[pe.angle.map(x=>+x.toFixed(2)).join(),pe.capotOuvert,!!H?.vu];pe.portes(0);pe.capot(0);for(let i=0;i<60;i++)pe.maj(.05);R[c]=[...a,pe.angle.map(x=>+x.toFixed(2)).join()];v.ote()}return R}""",K)
        for c in K:ok(c,r[c][:4]==['1,1',True,True,'0,0'],r[c])
        await ev("()=>{__j.voyager(3,11.5,0);__j.ajouter('camion');const g=__j.items.dehors.at(-1);g.position.set(6,0,11.5);g.rotation.y=Math.PI/2;__j.choisir(null)}");await p.wait_for_timeout(2500);await ev("()=>{const P=__j.persos.dehors;P.g.position.set(5.2,0,13.4);P.cap=P.yaw=2.6;__j.avancer(20,.05)}")
        r=await ev("()=>['bcapot','bportes'].map(i=>!document.getElementById(i).hidden)");ok('boutons capot et portes près du camion',all(r),r);await ev("()=>{document.getElementById('bcapot').click();document.getElementById('bportes').click()}");await p.wait_for_timeout(800);await ev("()=>{__j.avancer(50,.05);__j.montrer()}");await p.screenshot(path='/tmp/c40.jpg',type='jpeg',quality=88)
        r=await ev("()=>{const g=__j.items.dehors.find(g=>g.userData.cle==='camion');__j.char_.prendre(g);__j.avancer(30,.05);return __j.char_.quel()}");ok('embarquer quand même',r=='camion',r)
        ok('aucune erreur',not err,err[:3]);print(sum(T),'/',len(T));await b.close()
asyncio.run(main())

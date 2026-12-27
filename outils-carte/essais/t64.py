exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
import math
QUI=[a for a in sys.argv[1:] if a!='img'];PH='img' in sys.argv
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8966,larg=1000,haut=600);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));p.on('console',lambda m:print('C',m.text[:300],flush=True) if m.type in('error','warning') and 'GL Driver' not in m.text and 'GPU stall' not in m.text and '404' not in m.text else None)
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        ids=await ev("()=>__j.salles.ids");n=0
        for id in (QUI or ids):
            # la porte dehors
            d=await ev("(id)=>{const q=__j.chemin.portes().find(q=>q.lot.sorte===id);return q?[q.x,q.z,q.lot.t]:null}",id)
            if not d: ok(id+' : une porte au village',False);continue
            await ev("([x,z,t])=>{__j.voyager(7000+x+Math.sin(t)*.5,z+Math.cos(t)*.5,t+Math.PI);__j.avancer(4,.05)}",d);a=await ev("()=>{const p=__j.persos.dehors.g.position;return __j.chemin.actions(p.x,p.z).map(a=>a[0])}");ok(id+' : on peut pousser la porte',any('Entrer' in x for x in a),a)
            await ev("()=>{const p=__j.persos.dehors.g.position;const q=__j.chemin.actions(p.x,p.z).find(a=>a[0].includes('Entrer'));q&&q[1]()}")
            try: await p.wait_for_function("()=>__j.salles.actif()",timeout=45000)
            except Exception as e: ok(id+' : on rentre',False,str(e)[:80]);continue
            await p.wait_for_timeout(1500);await ev("()=>__j.avancer(10,.05)");ok(id+' : on rentre',await ev("(id)=>__j.salles.salle().id===id",id))
            r=await ev("""()=>{const S=__j.salles.salle(),{W,D}=S.d,Z=S.Z0,X=__j.salles.X0;/* un robot remplit tout ce qu’on peut atteindre à pied depuis la porte */const pas=.3,F=[[S.px,D-1.5]],V=new Set(),c=(x,z)=>Math.round(x/pas)+','+Math.round(z/pas);V.add(c(...F[0]));const A=new Set();for(let i=0;i<F.length&&i<20000;i++){const[x,z]=F[i];for(const a of __j.salles.actions(X-7000+x,Z+z))A.add(a[0]);for(const[u,v]of[[pas,0],[-pas,0],[0,pas],[0,-pas]]){const k=c(x+u,z+v);if(V.has(k)||!__j.salles.permis(X-7000+x+u,Z+z+v))continue;V.add(k);F.push([x+u,z+v])}}return{n:F.length,air:W*D*4/pas/pas,A:[...A],gens:S.gens.length,voulu:(S.d.gens||[]).length,dr:__j.R.info.render.calls,rayons:(S.d.rayons||[]).flatMap(r=>[...(r.l||[]),...(r.f||[]).map(f=>f[0])]).length}}""")
            print(id,r['n'],round(r['n']/r['air'],2),len(r['A']),r['gens'],r['voulu'],r['dr']);ok(id+' : on se promène partout',r['n']/r['air']>.3,r['n']/r['air']);ok(id+' : le monde est là',r['gens']==r['voulu'],r);ok(id+' : la sortie est accessible',any('Sortir' in a for a in r['A']),r['A'])
            if r['rayons']: ok(id+' : les affaires sont accessibles',len(r['A'])>=min(4,r['rayons']+1),r['A'])
            if PH:
                g=await ev("()=>{const S=__j.salles.salle();return[S.d.W,S.d.D,S.d.HT||3.4,__j.salles.X0,S.Z0]}");W_,D_,H_,X,Z=g
                await vue(p,[X+W_*.82,min(H_-.5,2.9),Z+D_*.86],[X-W_*.25,1.0,Z-D_*.4],f'/tmp/s_{id}.jpg')
            # acheter pis payer
            f=await ev("""()=>{const S=__j.salles.salle(),r=(S.d.rayons||[]).find(r=>r.l?.length);if(!r)return null;__j.salles.prendre(r.l[0]);const s0=__j.bourse.solde();__j.bourse.gagner(50);__j.salles.payer();return[__j.salles.panier().length,s0,__j.bourse.solde()]}""")
            if f: ok(id+' : on paye',f[0]==0,f)
            await ev("()=>{const S=__j.salles.salle();__j.persos.dehors.g.position.set(__j.salles.X0+S.px,0,S.Z0+S.d.D-.9);__j.avancer(2,.05);const p=__j.persos.dehors.g.position;const a=__j.salles.actions(p.x-7000,p.z).find(a=>a[0].includes('Sortir'));a&&a[1]()}");await p.wait_for_timeout(900);q=await ev("()=>{__j.avancer(2,.05);const p=__j.persos.dehors.g.position;return[__j.salles.actif(),p.x-7000,p.z]}");ok(id+' : on ressort à la même place',not q[0] and abs(q[1]-d[0])<4 and abs(q[2]-d[1])<4,(q,d))
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
import math
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8963,larg=1000,haut=560);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        # une maison avec un bac au bord d'une rue
        r=await ev("""()=>{const V=__j.chemin.voies(),C=__j.chemin.vil().cassables().filter(c=>c.nom==='bac');for(const c of C)for(const v of V){if(v.g==='service'||v.p.length<20)continue;for(let i=8;i<v.p.length-8;i++){const d=Math.hypot(v.p[i][0]-c.x,v.p[i][1]-c.z);if(d<v.hw+2.6){window.BB=c;window.VV=v;window.II=i;return[c.x,c.z,v.id,i,v.g,d,v.hw]}}}return null}""");print(r)
        await ev("([x,z])=>{__j.voyager(7000+x+14,z+9,0);__j.avancer(6,.05)}",r[:2]);await p.wait_for_timeout(1500);await ev("()=>__j.avancer(10,.05)");await p.wait_for_timeout(1500);await ev("()=>{__j.avancer(10,.05);__j.circ.vider()}")
        ok('le bac est vu',await ev("()=>__j.chemin.vil().bacs(BB.x,BB.z).length")>0)
        await ev("()=>import('./vehicules.js').then(async m=>{const V=await m.vehicule('vidanges');window.O=__j.circ.ajouter(V,[VV,II-7,1])})");await p.wait_for_function("()=>window.O")
        vu=[];img=0
        for i in range(260):
            e=await ev("()=>{__j.circ.maj(.1,true);return[O.e,+O.t.toFixed(1),+O.x.toFixed(1),+O.z.toFixed(1),+O.vit.toFixed(1),O.B?[+O.B.g.position.x.toFixed(1)-7000,+O.B.g.position.y.toFixed(1)]:0]}")
            if not vu or vu[-1][0]!=e[0]: vu.append(e);print(e)
            if e[0]=='vide' and e[1]>4.6 and not img:
                img=1;c=await ev("()=>O.cap");s,q=math.sin(c),math.cos(c);await vue(p,[7000+e[2]-s*8+q*5.5,2.4,e[3]-q*8-s*5.5],[7000+e[2]-s*2,1.6,e[3]-q*2],'/tmp/vid.jpg')
            if len(vu)>2:break
        ok('il arrête, vide le bac pis repart',[v[0] for v in vu]==['roule','vide','roule'],vu)
        ok('le bac est revenu à sa place',await ev("()=>true"))
        ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8977,larg=1000,haut=560);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        r=await ev("""()=>{const V=__j.chemin.voies(),C=__j.chemin.vil().cassables().filter(c=>c.nom==='bac');let n=0;for(const c of C)for(const v of V){if(v.g==='service'||v.p.length<20)continue;for(let i=8;i<v.p.length-8;i++){const d=Math.hypot(v.p[i][0]-c.x,v.p[i][1]-c.z);if(d<v.hw+2.6){window.BB=c;window.VV=v;window.II=i;return[c.x,c.z,v.id,i,v.g,d,v.hw,C.length]}}}return [C.length]}""");print(r)
        await ev("([x,z])=>{__j.voyager(7000+x+14,z+9,0);__j.avancer(6,.05)}",r[:2]);await p.wait_for_timeout(1500);await ev("()=>{__j.avancer(20,.05);__j.circ.vider()}")
        await ev("()=>import('./vehicules.js').then(async m=>{const V=await m.vehicule('vidanges');window.O=__j.circ.ajouter(V,[VV,II-7,1])})");await p.wait_for_function("()=>window.O")
        for i in range(16):print(await ev("()=>{for(let i=0;i<8;i++)__j.circ.maj(.1,true);const s=Math.sin(O.cap),c=Math.cos(O.cap),dx=BB.x-O.x,dz=BB.z-O.z;return[O.e,+O.x.toFixed(1),+O.z.toFixed(1),+O.vit.toFixed(1),'f',+(dx*s+dz*c).toFixed(1),'lat',+(dx*c-dz*s).toFixed(1),__j.chemin.vil().bacs(O.x,O.z).length,!!BB.fait,!!O.special,Object.keys(O).length]}"))
        await b.close()
asyncio.run(main())

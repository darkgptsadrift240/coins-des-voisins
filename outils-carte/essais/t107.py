# personne voit l'hélico : deux joueurs, l'admin vole, l'autre regarde
src=open('/home/claude/drift/t101.py').read().split('\nasync def main')[0].replace("8931","8951").replace("FIL='fil' in sys.argv","FIL=False")
exec(src)
async def main():
    async with async_playwright() as pw:
        servir2(PORT);b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);er=[]
        A=await joueur(b,'u-a',er,['quad',None]);C=await joueur(b,'u-b',er,['quad',None])
        await A.evaluate("()=>{__j.bourse.quiEstPatron(()=>true);__j.char_.debarquer();__j.avancer(2,.05);window.__f=0;__j.allerRoute('route').then(()=>window.__f=1)}");await A.wait_for_function("()=>{__j.avancer(1,.05);return window.__f}",polling=300,timeout=240000)
        for _ in range(14):await A.wait_for_timeout(300);await A.evaluate("()=>__j.avancer(3,.05)");await C.evaluate("()=>__j.avancer(1,.05)")
        V="()=>{const g=__j.voisinage.etat().gens[0];return g&&{pos:g.pos,vu:g.vu,auto:g.auto}}"
        av=await C.evaluate(V);p0=await A.evaluate("()=>{const p=__j.persos.dehors.g.position;return[p.x,p.z]}");ok('avant : l’autre sait où je suis à pied',av and av['pos'] and abs(av['pos'][0]-p0[0])<3,[av,p0])
        await A.evaluate("()=>{__j.heli.appeler();__j.avancer(2,.05)}");n0=compte['msg'];h=await A.evaluate("()=>{const p=__j.heli.etat();return[p.x,p.z]}")
        await A.evaluate("()=>{const H=__j.heli;H.mettre({h:120,rpm:1});__j.touches.a=1}")
        for _ in range(16):await A.wait_for_timeout(300);await A.evaluate("()=>__j.avancer(8,.05)");await C.evaluate("()=>__j.avancer(1,.05)")
        v=await A.evaluate("()=>{const p=__j.heli.etat();return[__j.heli.actif(),p.x,p.z]}");ap=await C.evaluate(V);loin=((v[1]-h[0])**2+(v[2]-h[1])**2)**.5
        ok('je vole pour vrai',v[0] and loin>60,[v,loin]);ok('l’autre a rien reçu de nouveau : ni position ni hélico',ap['pos']==[0,0],[ap,p0,v]);ok('il me voit pas (il me pense rentré chez nous)',not ap['vu'],ap)
        ok('pas d’hélico dans son jeu',await C.evaluate("()=>{let s=__j.persos.dehors.g.parent;while(s.parent)s=s.parent;let n=0;s.traverse(o=>{if(o.name==='helico')n++});return n===0&&!__j.heli.groupe}"));print('messages pendant le vol :',compte['msg']-n0)
        await A.evaluate("()=>{const H=__j.heli;__j.touches.a=0;const c=H.trouver(__j.persos.dehors.g.position.x,__j.persos.dehors.g.position.z,300);H.mettre({x:c[0],z:c[1],h:.02,vx:0,vz:0,vy:-.2});__j.avancer(6,.05);H.sortir();__j.avancer(4,.05)}")
        for _ in range(8):await A.wait_for_timeout(400);await A.evaluate("()=>__j.avancer(2,.05)");await C.evaluate("()=>__j.avancer(1,.05)")
        q=await A.evaluate("()=>{const p=__j.persos.dehors.g.position;return[p.x,p.z,__j.heli.actif()]}");r=await C.evaluate(V);ok('débarqué : je réapparais à pied',not q[2] and abs(r['pos'][0]-q[0])<3,[q,r]);ok('aucune erreur',not er,er[:4]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

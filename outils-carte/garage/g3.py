exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8904,larg=1100,haut=640,prep="localStorage.setItem('chezmoi_depart','rue')");ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await p.wait_for_function("()=>__j.persos.dehors.g.position.x<-400",timeout=120000,polling=500);await p.wait_for_timeout(2500)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(10,.05);__j.montrer()}")
        g=await ev("""()=>{const L=[];for(let z=-20;z<5;z+=.5){let s='';for(let x=-10;x<14;x+=.5){s+=__j.rue.permis(-600+x,z)?(__j.rue.permisAuto(-600+x,z)?'.':'p'):(__j.rue.permisAuto(-600+x,z)?'a':'#')}L.push(z.toFixed(1).padStart(6)+' '+s)}return L}""");print('x de -10 à +14\n'+'\n'.join(g))
        r=await ev("""async()=>{const T=await import('three');const J=__j;let S=J.persos.dehors.g;while(S.parent)S=S.parent;S.updateMatrixWorld(true);const o=[];const rc=new T.Raycaster();const G=J.rue.groupe;
          for(const x of [4,4.5,5,5.5,6,6.5,7,7.5,8,8.5])for(const y of [.6,1.6,2.4,3]){rc.set(new T.Vector3(-600+x,y,6),new T.Vector3(0,0,-1));const h=rc.intersectObject(G,true)[0];o.push([x,y,h?+h.point.z.toFixed(2):null])}
          const t=[];for(const z of [-1.5,-3,-8,-12])for(let x=3;x<9.6;x+=.5){rc.set(new T.Vector3(-600+x,12,z),new T.Vector3(0,-1,0));const h=rc.intersectObject(G,true)[0];t.push([z,x,h?+h.point.y.toFixed(2):null])}
          return[o,t,J.rue.hauteur(-594,0),J.rue.sol(),G.position.y]}""")
        for q in r[0]:print(q,end=' ')
        print();
        for q in r[1]:print(q,end=' ')
        print('\n',r[2:]);
        await vue(p,[-594.2,1.7,8],[-594.2,1.5,-3],'/tmp/im/a0.jpg');await vue(p,[-598,2.2,4],[-594,1.3,-3],'/tmp/im/a1.jpg');await b.close()
asyncio.run(main())

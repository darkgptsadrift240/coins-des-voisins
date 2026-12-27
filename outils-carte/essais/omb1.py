exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8992,larg=900,haut=720);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:400]));p.on('console',lambda m:m.type in('error','warning') and 'GPU' not in m.text and 'GL Driver' not in m.text and print('C',m.text[:900]))
        await ev("()=>{__j.R.setAnimationLoop(null)}");await ev("async()=>{await __j.allerRoute('route');__j.avancer(6,.05);__j.montrer()}")
        print(await ev("""()=>{const J=__j,L=J.ombres.L,s=L.shadow;const R=J.R;const o={map:!!s.map,rad:s.radius,pos:L.position.toArray(),need:s.needsUpdate,cast:L.castShadow,parent:!!L.parent};
         if(s.map){const n=256,b=new Uint8Array(n*n*4);let c=0;for(let k=0;k<4;k++){R.readRenderTargetPixels(s.map,300+k*400,700,n,n,b);for(let i=0;i<b.length;i+=4)if(b[i]<250)c++}o.px=c}
         let np=0,nf=0;J.chemin.groupe.traverse(m=>{if(m.isMesh&&m.castShadow&&m.visible){np++;if(m._fixe)nf++}});o.np=np;o.nf=nf;const Z=J.scenes?.dehors;return o}"""))
        await b.close()
asyncio.run(main())

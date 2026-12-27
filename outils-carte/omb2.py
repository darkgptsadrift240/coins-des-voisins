exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import base64
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8993,larg=900,haut=720);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
        await ev("()=>{__j.R.setAnimationLoop(null)}");await ev("async()=>{await __j.allerRoute('route');__j.voyager(7040,-300,3.6);await __j.chemin.preparer(7040,-300);__j.avancer(6,.05);__j.montrer();__j.avancer(20,.1);__j.montrer();__j.avancer(1,.05);__j.montrer()}")
        print(await ev("""()=>{const J=__j,L=J.ombres.L,R=J.R;let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;const dl=[];S.traverse(o=>{if(o.isDirectionalLight)dl.push([o.castShadow,o.visible,+o.intensity.toFixed(2),o.shadow.camera.right,o.shadow.radius])});
          const gl=R.getContext(),P=R.info.programs.filter(p=>/arbreloin|terrain/.test(p.cacheKey)).map(p=>{const s=gl.getShaderSource(p.fragmentShader||p.program&&gl.getAttachedShaders(p.program)[1]);return[p.cacheKey.slice(0,40),(s.match(/ombreDouble/g)||[]).length,/NUM_DIR|vDirectionalShadowCoord\\[ 2/.test(s),(s.match(/directionalShadowMap\\[ ?\\d ?\\]/g)||[]).length]});
          const s=L.shadow;const v=new (S.position.constructor)(7030,0,-330);const u=v.clone().applyMatrix4(s.matrix);
          return JSON.stringify({dl,P,u:u.toArray(),pos:L.position.toArray(),j:J.persos.dehors.g.position.toArray()})}"""))
        d=await ev("""()=>{const R=__j.R,s=__j.ombres.L.shadow,n=2048,b=new Uint8Array(n*n*4);R.readRenderTargetPixels(s.map,0,0,n,n,b);const c=document.createElement('canvas');c.width=c.height=700;const x=c.getContext('2d'),I=x.createImageData(700,700);for(let j=0;j<700;j++)for(let i=0;i<700;i++){const k=((Math.floor((699-j)*n/700))*n+Math.floor(i*n/700))*4,v=(b[k]/256+b[k+1]/65536)*255;const o=(j*700+i)*4;I.data[o]=I.data[o+1]=I.data[o+2]=b[k+3]===255&&b[k]===255?255:v;I.data[o+3]=255}x.putImageData(I,0,0);return c.toDataURL('image/png')}""")
        open('/tmp/omb.png','wb').write(base64.b64decode(d.split(',')[1]));await b.close()
asyncio.run(main())

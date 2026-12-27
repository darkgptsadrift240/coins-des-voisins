exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
VUES=dict(appr=((84,1.9,-44,150,4,-43),60),pont=((118,1.6,-41,146,5.5,-43),62),bord=((143.5,2.2,-43,240,-26,-40),66),face=((330,-62,-43,150,-34,-43),42),bassin=((236,-78,-30,152,-44,-44),62),biais=((292,24,50,160,-36,-50),56),fleuve=((132,34,-43,420,-52,20),66),sousp=((134,0.9,-40,142,7,-46),70),haut=((210,120,60,180,-60,-50),60),ile=((180,30,-20,900,-60,160),50))
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8897,larg=1100,haut=600);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:900]));p.on('console',lambda m:print(m.type,m.text[:1500]) if m.type in('warning','error') and 'ERR_FAILED' not in m.text and 'swiftshader' not in m.text.lower() and 'GPU stall' not in m.text and 'Failed to load' not in m.text else None)
        await p.add_style_tag(content='button,#haut,#bas,#joy,.pad,#ract,#rbar{visibility:hidden!important}')
        await ev("()=>__j.allerRive('x')");m_='nuit' if 'nuit' in sys.argv else 'soir' if 'soir' in sys.argv else 'jour'
        await p.wait_for_function("()=>__j.bord.bar?.perso",timeout=90000);await ev("m=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment(m);__j.avancer(20,.05)}",m_)
        await ev("()=>{const t0=performance.now();__j.bord.chute.batir();console.log('bati',performance.now()-t0)}");await p.wait_for_timeout(1500)
        ks=[a for a in sys.argv[1:] if a in VUES] or list(VUES)
        for n in ks:
            a,f=VUES[n];r=await ev("""a=>{const J=__j,c=J.cam,g=J.bord.groupe(),C=J.bord.chute;J.montrer();const P=J.persos.dehors;C.maj(3.3,140,c,0,true);c.clearViewOffset();const F=P.g.parent.fog,s=[F.near,F.far];F.near=260;F.far=3600;g.traverse(o=>{if(o.renderOrder===-10){o.scale.setScalar(22);o.position.set(a[0],a[1],a[2])}});c.position.set(2400+a[0],a[1]+g.position.y,a[2]);c.lookAt(2400+a[3],a[4]+g.position.y,a[5]);c.fov=a[6];c.near=.3;c.far=4200;c.updateProjectionMatrix();J.R.render(P.g.parent,c);const i=J.R.info.render;return[i.calls,i.triangles]}""",[*a,f]);print(n,r);await p.screenshot(path=f'/home/claude/drift/c_{n}.jpg',type='jpeg',quality=88)
        from PIL import Image
        L=[Image.open(f'/home/claude/drift/c_{n}.jpg') for n in ks];r=-(-len(L)//2);M=Image.new('RGB',(2200,600*r))
        for i,im in enumerate(L):M.paste(im,(i%2*1100,i//2*600))
        M.save('/tmp/planche.jpg',quality=86);await b.close()
asyncio.run(main())

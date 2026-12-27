import sys
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
K=[a for a in sys.argv[1:] if '/' in a] or ['country/country','rock/rock','orchestre/classique','orchestre/jazz','rap/rap','country/folk']
V=dict(mg=((8.0,1.55,2.9,8.15,1.15,6.0),44),mc=((6.2,1.5,2.9,6.6,1.15,5.6),44),md=((5.4,1.55,2.9,5.1,1.15,6.0),44),fond=((7.4,1.9,4.2,6.9,1.05,7.6),50),loin=((6.8,1.75,-7.2,6.8,3.1,7),62),pres=((5.6,1.6,2.2,6.8,1.25,6.4),52),cote=((1.2,2.0,.6,7.4,2.2,7.2),62),gros=((5.2,1.45,4.2,6.6,1.15,6.2),50),plan=((8.3,1.45,4.1,8.2,1.15,6.6),46))
vs=[a for a in sys.argv[1:] if a in V] or ['loin','pres']
seul='seul' in sys.argv
mo=next((a for a in sys.argv if a in('jour','soir','nuit')),'soir')
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8889,larg=1100,haut=640);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:500]));p.on('console',lambda m:print(m.text[:400]) if m.type in('warning','error') and ('musicien' in m.text or 'cor' in m.text or 'THREE' in m.text) else None)
        await p.add_style_tag(content='button,#haut,#bas,#joy,.pad,#ract,#rbar,#toast{visibility:hidden!important}')
        await p.route('**/clip-leger_3.mp4',lambda r:r.fulfill(path='/tmp/clip_test.webm',content_type='video/webm'))
        await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>__j.bord.manon?.perso&&__j.bord.gens.length>14",timeout=90000);await ev("m=>{__j.R.setAnimationLoop(null);__j.bord.choisirMoment(m);__j.bord.musique.essai=1;__j.persos.dehors.g.position.set(2404,0,0);__j.avancer(20,.05)}",mo);await p.wait_for_timeout(1200)
        await ev('v=>{window.SEUL=v}',seul)
        from PIL import Image;L=[]
        for q in K:
            d=await ev("async q=>{const st={country:'country',folk:'quebec',rock:'rock',classique:'classique',jazz:'jazz',rap:'hiphop'}[q.split('/')[1]];__j.bord.fete.poserStyle(st);const t=performance.now();await __j.bord.fete.decor.tout_de_suite(q);const ms=performance.now()-t;__j.avancer(47,.05);return[Math.round(ms),__j.bord.fete.decor.gens.map(I=>I.surnom)]}",q);print(q,d)
            for v in vs:
                a,f=V[v];await ev("([a,f])=>{__j.montrer();const c=__j.cam,g=__j.bord.groupe();c.clearViewOffset();c.position.set(2400+a[0],a[1]+g.position.y,a[2]);c.lookAt(2400+a[3],a[4]+g.position.y,a[5]);c.fov=f;c.updateProjectionMatrix();const H=[];if(window.SEUL)for(const I of __j.bord.gens){if(!I.musicien&&I.surnom!=='DJ Sirop'&&I.racine.visible){I.racine.visible=false;H.push(I)}if(I.etiq)I.etiq.visible=false}const P=__j.persos.dehors.g;P.visible=!window.SEUL;__j.R.render(g.parent,c);for(const I of H)I.racine.visible=true}",[a,f]);fn=f'/home/claude/drift/dec_{len(L)}.jpg';await p.screenshot(path=fn,type='jpeg',quality=86);L.append(Image.open(fn))
            print(await ev("()=>{const i=__j.R.info.render;return[i.calls,i.triangles]}"))
        c=2;r=-(-len(L)//c);M=Image.new('RGB',(1100*c,640*r));[M.paste(i,(j%c*1100,j//c*640)) for j,i in enumerate(L)];M.save('/tmp/dec.jpg',quality=85);await b.close()
asyncio.run(main())

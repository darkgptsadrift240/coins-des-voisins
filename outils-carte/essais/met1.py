exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8991,larg=1100,haut=620);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:400]))
        await ev("()=>{__j.R.setAnimationLoop(null)}");await ev("async()=>{await __j.allerRoute('route');__j.avancer(3,.05)}")
        for q in ['beau','nuage','neige','brume']:
            r=await ev("q=>{const J=__j;let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;J.meteo.choisir(q);for(let i=0;i<120;i++)J.avancer(1,.1);return[q,J.meteo.quoi(),J.meteo.etat().map(v=>+v.toFixed(2)),S.fog.near,S.fog.far,S.fog.color.getHexString(),S.userData.soleil.intensity]}",q);print(r)
            q_=await ev("()=>{const p=__j.persos.dehors;return[p.g.position.x,p.g.position.z,p.cap]}");import math;s,k=math.sin(q_[2]),math.cos(q_[2]);await vue(p,[q_[0]-s*5,2.3,q_[1]-k*5],[q_[0]+s*14,1.3,q_[1]+k*14],f'/tmp/m_{q}.jpg')
        await b.close()
    from PIL import Image
    im=[Image.open(f'/tmp/m_{q}.jpg') for q in ['beau','nuage','neige','brume']];w,h=im[0].size;o=Image.new('RGB',(w*2,h*2))
    for i,a in enumerate(im):o.paste(a,((i%2)*w,(i//2)*h))
    o.save('/tmp/meteo.jpg',quality=85)
asyncio.run(main())

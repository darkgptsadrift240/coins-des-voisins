exec(open('/home/claude/drift/t.py').read().split("async def main")[0].replace("directory='/home/claude/drift'","directory='/home/claude/complet/coins-des-voisins'"))
import sys
W,H=map(int,sys.argv[1].split('x'))
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8892,larg=W,haut=H);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>__j.allerRive('x')");await p.wait_for_function("()=>__j.bord.manon?.perso&&__j.bord.gens.length>9",timeout=90000);await ev("()=>{__j.bord.choisirMoment('soir');const P=__j.persos.dehors;P.g.position.set(2406.6,0,7.6);P.cap=P.yaw=3.14;__j.avancer(20,.05);[...document.querySelectorAll('#ract button')].find(b=>b.textContent.includes('Mixer')).click();__j.reprendreBoucle()}")
        
        async def lum(t):
            r=await ev("()=>{const c=__j.R.domElement,x=document.createElement('canvas');x.width=64;x.height=40;const g=x.getContext('2d');__j.montrer();g.drawImage(c,0,0,64,40);const d=g.getImageData(0,0,64,40).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return[Math.round(s/7680),c.width,c.height,c.style.cssText,getComputedStyle(c).display,JSON.stringify(c.getBoundingClientRect())]}");print(t,r)
        await lum('pendant');await p.wait_for_timeout(9000);await lum('pendant 2');await p.screenshot(path='/tmp/mix_a.jpg',type='jpeg',quality=86);print(await ev("()=>[document.querySelector('#rmix iframe')?.src,document.getElementById('rmix').className,document.body.className]"))
        await ev("()=>document.getElementById('rmixf').click()");await p.wait_for_timeout(2500);await lum('apres');await p.screenshot(path='/tmp/mix_b.jpg',type='jpeg',quality=86);await b.close()
asyncio.run(main())

exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
import time
async def main():
    async with async_playwright() as pw:
        t=time.time();b,p=await ouvrir(pw,8901,larg=1100,haut=640);print('ouvert',round(time.time()-t));ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        for i in range(40):
            await p.wait_for_timeout(1000)
            if not await ev("()=>!!document.getElementById('ouverture')"):break
        print('pos',await ev("()=>{const p=__j.persos.dehors.g.position;return[p.x,p.z,__j.persos.dehors.cap]}"),round(time.time()-t))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(10,.05);__j.montrer()}");await p.screenshot(path='/tmp/im/depart.jpg',type='jpeg',quality=88)
        for i,(a,c) in enumerate([((-614,3.2,2),(-603,1.5,-15)),((-603,9,-2),(-603,0,-16)),((-590,5,-6),(-603,1.5,-15)),((-612,4,-30),(-603,1.5,-15))]):
            await vue(p,list(a),list(c),f'/tmp/im/m{i}.jpg')
        await vue(p,[-7.4,3.2,11],[-7.4,1,1],'/tmp/im/cour.jpg')
        print(round(time.time()-t));await b.close()
asyncio.run(main())

exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import json
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8872,larg=1180,haut=660);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await ev("()=>{__j.R.setAnimationLoop(null);return __j.rue.charger()}")
        await p.wait_for_function("()=>__j.rue.pret()&&__j.rue.neige(-613.9,6)!==undefined",timeout=60000);await p.wait_for_timeout(2500)
        r=await ev("()=>{const O=[];for(let j=0;j<514;j++){const L=[];for(let i=0;i<276;i++){const x=-600-68+i*.5,z=-52+j*.5;L.push(__j.rue.permisAuto(x,z)?Math.min(99,Math.round(__j.rue.neige(x,z)*100)):255)}O.push(L)}return O}")
        json.dump(r,open('/tmp/rue_carte.json','w'));await b.close()
asyncio.run(main())

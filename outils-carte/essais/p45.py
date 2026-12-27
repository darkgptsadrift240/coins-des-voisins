exec(open('/home/claude/drift/tel2.py').read().split("async def main():")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8856);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]));from PIL import Image;I=[]
        async def ph():await p.screenshot(path='/tmp/q.jpg',type='jpeg',quality=85);I.append(Image.open('/tmp/q.jpg').copy())
        await ev("()=>{__j.R.setAnimationLoop(null);document.getElementById('bplan').click()}");await p.wait_for_timeout(400);await ph()
        v=await ev("()=>__j.plan.vue()");r=await ev("()=>{const r=document.querySelector('#maplan canvas').getBoundingClientRect();return[r.left,r.top]}");await p.touchscreen.tap(r[0]+16*v['z']+v['ox'],r[1]+46*v['z']+v['oz']);await p.wait_for_timeout(200);await ph()
        await p.touchscreen.tap(r[0]+14*v['z']+v['ox'],r[1]+58*v['z']+v['oz']);await p.wait_for_timeout(200);await ph()
        await ev("()=>[...document.querySelectorAll('#maplan .b button')].find(b=>/Bâtir/.test(b.textContent)).click()");await ev("()=>{__j.avancer(8,.05);__j.montrer()}");await ph()
        M=Image.new('RGB',(1560,760));[M.paste(i,(k*390,0)) for k,i in enumerate(I)];M.save('/tmp/v46.jpg',quality=85);await b.close()
asyncio.run(main())

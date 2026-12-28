exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
import time
async def main():
    async with async_playwright() as pw:
        t=time.time();b,p=await ouvrir(pw,8902,larg=1100,haut=640,prep="localStorage.setItem('chezmoi_depart','rue')");ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await p.wait_for_function("()=>__j.persos.dehors.g.position.x<-400",timeout=120000,polling=500);await p.wait_for_timeout(3000)
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(10,.05);__j.montrer()}");print('pos',await ev("()=>{const p=__j.persos.dehors.g.position;return[p.x,p.z,__j.persos.dehors.cap]}"),round(time.time()-t))
        await p.screenshot(path='/tmp/im/depart.jpg',type='jpeg',quality=88)
        for i,(a,c) in enumerate([((-599,4,8),(-603,1.5,-15)),((-612,5,-2),(-603,1,-14)),((-590,6,-4),(-603,1,-15)),((-603,26,-5),(-603,0,-14)),((-603,60,10),(-603,0,-8))]):
            await vue(p,list(a),list(c),f'/tmp/im/m{i}.jpg')
        # carte de ce qui est libre autour de la maison
        g=await ev("""()=>{const L=[];for(let z=-32;z<8;z+=1){let s='';for(let x=-22;x<12;x+=1){s+=__j.rue_?.permis?.(-600+x,z)?'.':'#'}L.push(String(z).padStart(4)+' '+s)}return L}""");print('\n'.join(g))
        await b.close()
asyncio.run(main())

# les places du village par la carte
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8867,larg=1100,haut=700);ev=p.evaluate;err=[];p.on('pageerror',lambda e:(err.append(str(e)[:300]),print('ERR',str(e)[:400])))
        await p.click('#bplus');await p.click('#bplaces');await ev('()=>__j.avancer(2,.05)');await p.screenshot(path='/tmp/m43.jpg',type='jpeg',quality=85)
        ok('la carte ouvre par le menu',await ev("()=>!document.getElementById('plan').hidden"))
        await p.click('[data-gps="Patinoire"]');await p.click('#gpsdirect');await p.wait_for_function("()=>__j.chemin.pret()&&__j.persos.dehors.g.position.x>2900",timeout=60000);await p.wait_for_timeout(800);await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(6,.05)}")
        r=await ev("()=>{const q=__j.chemin.patin().loc(__j.persos.dehors.g.position.x-7000,__j.persos.dehors.g.position.z);return q}");ok('rendu à la porte de la patinoire',abs(r[0]-8.6)<1 and abs(r[1]-8.7)<1,r)
        for i,(id,n) in enumerate([('sentier',2),('resto',3),('epicerie',4),('eglise',5)]):
            await ev("(n)=>{document.getElementById('bplaces').click();document.querySelector(`[data-gps=\"${n}\"]`).click();document.getElementById('gpsdirect').click()}",['','','Sentier du Relais','Chez Ti-Gus','Marché du Village','Église'][n]);await p.wait_for_timeout(400);await ev("()=>{__j.reprendreBoucle?.();__j.R.setAnimationLoop(null);__j.avancer(10,.05)}")
            r=await ev(f"()=>{{const q=__j.chemin.place('{id}'),p=__j.persos.dehors.g.position;return[Math.hypot(q.x-p.x,q.z-p.z),__j.chemin.permis(p.x,p.z)]}}");ok('place : '+id,r[0]<1.2 and r[1],r)
            await ev("()=>__j.montrer()");await p.screenshot(path=f'/tmp/p{i}.jpg',type='jpeg',quality=85)
        ok('aucune erreur',not err,err[:3]);print(sum(B),'/',len(B));await b.close()
        from PIL import Image;I=[Image.open(f'/tmp/{n}.jpg') for n in ['m43','p0','p1','p2','p3']];M=Image.new('RGB',(2200,2100));[M.paste(i,(k%2*1100,k//2*700)) for k,i in enumerate(I)];M.save('/tmp/v43.jpg',quality=82)
asyncio.run(main())

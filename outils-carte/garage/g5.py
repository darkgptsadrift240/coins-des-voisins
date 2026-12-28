exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        t=time.time();b,p=await chezmoi(pw);ev=p.evaluate;print('ouvert',round(time.time()-t))
        await ev("()=>{__j.voyager_(-613.6,-14.2,1.9);__j.avancer(30,.05)}");await photo(p,'b0');print('boutons',await ev("()=>document.getElementById('vact').textContent"))
        await vue(p,[-616,1.7,-14.2],[-610,1.2,-15.7],'/tmp/im/b1.jpg')
        await ev("()=>{window.__e=0;document.querySelector('#vact button').click();}")
        await p.wait_for_function("()=>__j.grand.actif()",timeout=60000);print('dedans',await ev("()=>[__j.grand.actif(),__j.grand.D,__j.grand.places().length]"),round(time.time()-t))
        for i in range(26):
            await ev("()=>__j.avancer(1,.12)");await p.wait_for_timeout(110)
        print(await ev("()=>__j.grand.places().map(p=>p.cle+':'+p.etat+':'+p.u.toFixed(1)).join(' ')"))
        await photo(p,'b2');D=await ev("()=>__j.grand.D")
        await vue(p,[920,3.3,D-1],[920,1,D-22],'/tmp/im/b3.jpg');await vue(p,[920,3.4,-D+9],[919.5,1.6,-D],'/tmp/im/b4.jpg');await vue(p,[920,2.4,D-16],[920,1.6,D],'/tmp/im/b5.jpg')
        print('err',erreurs()[:8],round(time.time()-t));await b.close()
jouer(main)

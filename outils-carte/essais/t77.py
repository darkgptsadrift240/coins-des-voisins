exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
# les menus à choix : saison, heure, météo
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8978,larg=1100,haut=640);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await p.click('#bplus');await p.click('#bsaison');c=await ev("()=>[...document.querySelectorAll('#bsaison+.chx button')].map(b=>[b.textContent,b.className])");ok('quatre saisons au choix, l’hiver coché',len(c)==4 and c[0][1]=='on',c)
        await ev("()=>{window.PAREIL=1;document.querySelector('#bsaison+.chx').scrollIntoView({block:'center'})}");await p.screenshot(path='/tmp/saison.jpg',type='jpeg',quality=85)
        await p.click('#bheure');v=await ev("()=>[...document.querySelectorAll('#plus .chx')].filter(d=>!d.hidden).length");ok('un seul menu ouvert à la fois',v==1,v)
        await p.click('#bheure+.chx button[data-v=\"soir\"]');h=await ev("()=>[__j.heure.choix,document.getElementById('bheure').textContent]");ok('soir choisi direct',h[0]=='soir' and 'Soir' in h[1],h)
        await p.click('#bmeteo');await p.click('#bmeteo+.chx button[data-v=\"brume\"]');h=await ev("()=>[__j.meteo.choix,window.PAREIL]");ok('météo choisie, sans recharger',h==['brume',1],h)
        await p.click('#bsaison');await p.click('#bsaison+.chx button[data-v=\"3\"]');await p.wait_for_timeout(2500);await p.wait_for_function('!!window.__j && __j.items.dehors.length>5',timeout=90000);s=await ev("()=>[localStorage.getItem('chezmoi_saison'),document.getElementById('bsaison').textContent,window.PAREIL||0]");ok('automne direct, rechargé une fois',s[0]=='3' and 'Automne' in s[1] and s[2]==0,s)
        ok('aucune erreur',not er,er[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

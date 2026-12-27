exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import wave,struct,math
def faire():
    w=wave.open('/home/claude/drift/essai_son.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(22050);d=[]
    for i in range(22050*8):
        t=i/22050;b=(t*2)%1;d.append(int(12000*math.exp(-b*9)*math.sin(2*math.pi*58*t)+2500*math.sin(2*math.pi*1800*t)))
    w.writeframes(struct.pack('<%dh'%len(d),*d));w.close()
faire()
async def main():
    async with async_playwright() as pw:
        servir(8982);b,p=await ouvrir(pw,8981);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>__j.allerRive('x')");await p.mouse.click(600,300);await ev("()=>{__j.R.setAnimationLoop(null)}")
        await ev("()=>{__j.bord.jouerPoste({n:'Essai',u:'http://127.0.0.1:8981/essai_son.wav',s:'dance'})}");await p.wait_for_timeout(700)
        etat="()=>{const m=__j.bord.musique;return{riche:m.son===m.riche,ctx:m.actx?.state,joue:!m.son.paused}}"
        r=await ev(etat)
        if not r['riche']:await p.mouse.click(600,300);await ev("()=>{__j.bord.jouerPoste({n:'Essai',u:'http://127.0.0.1:8981/essai_son.wav',s:'dance'})}");await p.wait_for_timeout(700);r=await ev(etat)
        ok('la musique passe par la table de son',r['riche'] and r['joue'],r)
        async def a(x,z):
            return await ev("""async([x,z])=>{__j.voyager(2400+x,z,0);__j.persos.dehors.yaw=0;let mx=0,B=[],mur=0;const P=__j.persos.dehors.g.parent.getObjectByName('murs');for(let i=0;i<40;i++){__j.voyager(2400+x,z,0);__j.avancer(1,.03);await new Promise(r=>setTimeout(r,30));mur=Math.max(mur,P.position.length())}const o=__j.bord.oreille;const g=__j.persos.dehors.g.position;return{...o,mur,x:g.x-2400,z:g.z}}""",[x,z])
        pr=await a(3.6,3.9);mi=await a(6.8,0);dr=await a(10.2,2);ga=await a(3.4,2);lo=await a(6.8,-9);h1=await a(11.4,2);h2=await a(2.2,2);h3=await a(6.8,8.4)
        for n,q in(('collé',pr),('milieu',mi),('x+',dr),('x-',ga),('loin',lo)):print('  ',n,{k:round(v,3) for k,v in q.items()})
        ok('plus proche : plus fort, plus de basses',pr['v']>mi['v']>lo['v'] and pr['db']>mi['db']>lo['db'],0);ok('la balance suit : un bord pis l’autre',dr['pan']*ga['pan']<0 and abs(dr['pan'])>.25,(dr['pan'],ga['pan']))
        ok('sorti de la piste de deux pieds : son au centre, ni étouffé ni gonflé',all(abs(h['pan'])<.02 and abs(h['db'])<1 and h['hz']>12000 for h in(h1,h2)),(h1,h2));ok('même à côté du stage',abs(h3['pan'])<.05,h3);ok('les caisses shakent au complet',.0006<pr['mur']<.02,pr['mur'])
        r=await ev("async()=>{const t=[];for(let i=0;i<60;i++){t.push(__j.bord.musique.table.battement());await new Promise(r=>setTimeout(r,33))}return[Math.min(...t),Math.max(...t)]}");ok('le battement vient de la vraie musique',r[1]>.6 and r[0]<.3,r)
        await ev("()=>{__j.bord.jouerPoste({n:'Refus',u:'http://127.0.0.1:8982/essai_son.wav',s:'dance'})}");await p.wait_for_timeout(1500);r=await ev(etat);await ev("()=>__j.avancer(20,.03)");v=await ev("()=>__j.bord.musique.son.volume");ok('un poste qui refuse la table joue quand même',not r['riche'] and r['joue'] and v>.05,(r,v))
        await ev("()=>{__j.bord.couper();__j.avancer(20,.03)}");ok('coupée : plus rien',await ev("()=>__j.bord.musique.son.paused"));r=await ev("()=>{const m=__j.persos.dehors.g.parent.getObjectByName('murs');return m.position.length()}");ok('sans musique, les caisses bougent pas',r==0,r)
        ok('aucune erreur',not er,er);print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())

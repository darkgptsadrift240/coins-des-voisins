exec(open('/home/claude/drift/L.py').read())
# l'encan
B=[];larg=[]
LG="()=>{const c=document.querySelector('.enc .c');return Math.max(c.scrollWidth-c.clientWidth,Math.round(c.getBoundingClientRect().right-innerWidth),document.documentElement.scrollWidth-innerWidth)}"
def ok(n,c,i=''): B.append(bool(c));print(('  ok  ' if c else 'ÉCHEC ')+n+('' if c else ' → '+str(i)[:400]),flush=True)
async def main():
    async with async_playwright() as pw:
        tel=len(sys.argv)>1 and sys.argv[1]=='tel';P='t' if tel else 'o';W,H=(390,844) if tel else (1100,760)
        pat=len(sys.argv)>2;b,p=await chezmoi(pw,W,H,tel=tel,patron=pat,prep="localStorage.setItem('chezmoi_bourse',JSON.stringify({a:60000,p:{},k:{}}));");ev=p.evaluate
        await ev("()=>__j.avancer(4,.05)");await ev("()=>__j.ouvrirEncan()");await p.wait_for_timeout(900);n=await ev("()=>document.querySelectorAll('.enc .lot').length");ok('six lots',n==6,n);larg.append(await ev(LG));await p.screenshot(path=f'/tmp/im/en{P}1.jpg',type='jpeg',quality=86)
        await ev("()=>document.querySelectorAll('.enc .lot button')[0].click()");await p.wait_for_timeout(5000);t=await ev("()=>{const c=document.querySelector('.enc canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let a=0,m=0;for(let i=0;i<d.length;i+=16){a+=d[i];m=Math.max(m,d[i])}return[a/(d.length/16),m]}");ok('le portrait du char est dessiné',t[1]>120 and t[0]>15,t);await ev("()=>{[...document.querySelectorAll('.enc .pc button')][0].click()}");await ev("()=>{[...document.querySelectorAll('.enc .pc button')][0].click()}");await p.wait_for_timeout(200);q=await ev("()=>[...document.querySelectorAll('.enc .pc li')].map(l=>l.innerText.replace(/\\n/g,' '))");ok('deux pièces regardées, pas plus',sum('Bonne' in x or 'Finie' in x for x in q)==2 and await ev("()=>[...document.querySelectorAll('.enc .pc button')].every(b=>b.disabled)"),q);larg.append(await ev(LG));await p.screenshot(path=f'/tmp/im/en{P}2.jpg',type='jpeg',quality=86)
        await ev("()=>document.querySelector('.enc button.m').click()");await p.wait_for_timeout(300);e=await ev("()=>__j.encan.etat()");ok('la vente part',e['cours'] and e['prix']==0,e)
        # miser jusqu'à gagner
        M=0;pris=False
        for i in range(160):
            e=await ev("()=>__j.encan.etat()")
            if not e or not e['cours']: break
            if e['tete']!='moi' and await ev("()=>{const b=document.querySelector('.enc .r button.m');return b&&!b.disabled}"): await ev("()=>document.querySelector('.enc .r button.m').click()");M+=1
            if M==4 and not pris: pris=True;await p.wait_for_timeout(200);larg.append(await ev(LG));await p.screenshot(path=f'/tmp/im/en{P}3.jpg',type='jpeg',quality=86)
            await p.wait_for_timeout(500)
        t=await ev("()=>document.querySelector('.enc .c').innerText");ok('vendu à moi',M>0 and 'VENDU' in t and 'à toi'.lower() in t.lower().replace('À','à'),(M,t[-400:]));s=await ev("()=>[JSON.parse(localStorage.chezmoi_bourse).a,JSON.parse(localStorage.chezmoi_encan)]");f=list(s[1]['f'].values())[0];ok('patron : rien débité' if pat else 'les points sont partis',s[0]==(60000 if pat else 60000-f[1]),s);larg.append(await ev(LG));await p.screenshot(path=f'/tmp/im/en{P}4.jpg',type='jpeg',quality=86);print('  ',M,'mises, prix',f)
        await ev("()=>document.querySelector('.enc .r button.m').click()");await p.wait_for_timeout(600);z=await ev("()=>[!document.querySelector('.enc'),JSON.parse(localStorage.chezmoi_bourse).p,document.getElementById('toast')?.textContent]");l0=await ev("()=>{const l=__j.encan.lots()[0];return[l.c,l.P.filter(p=>p.bon).map(p=>p.k)]}");v=await ev("c=>(JSON.parse(localStorage.chezmoi_versions||'{}')[c]||[]).find(v=>/encan/.test(v.n))?.p",l0[0]) if pat else z[1].get(l0[0],{});ok('amené chez nous avec ses bonnes pièces',z[0] and set(v or {})==set(l0[1]),(z,l0,v));print('  ',z[2])
        await ev("()=>__j.ouvrirEncan()");await p.wait_for_timeout(300);ok('déjà vendu, pas deux fois',await ev("()=>document.querySelectorAll('.enc .lot button')[0].disabled"))
        # passer : ça se vend sans moi
        await ev("()=>document.querySelectorAll('.enc .lot button')[1].click()");await p.wait_for_timeout(300);await ev("()=>document.querySelector('.enc button.m').click()");await p.wait_for_timeout(200);await ev("()=>[...document.querySelectorAll('.enc .r button')].find(b=>/Je passe/.test(b.textContent)).click()")
        for i in range(140):
            e=await ev("()=>__j.encan.etat()")
            if not e['cours']: break
            await p.wait_for_timeout(500)
        s=await ev("()=>JSON.parse(localStorage.chezmoi_encan).f");ok('je passe : un autre l’achète',s.get('1',['moi'])[0]!='moi',s);await ev("()=>__j.encan.fermer()")
        n=await ev("()=>JSON.parse(localStorage.chezmoi_livret||'{}')");ok('le livret l’a noté','e1' in json.dumps(n),n)
        ok('jamais plus large que l’écran',max(larg)<=0,larg);ok('aucune erreur',not erreurs(),erreurs()[:4]);print('%d / %d'%(sum(B),len(B)));await b.close()
jouer(main)

exec(open('/home/claude/drift/L.py').read())
S={'bois':[-450,-5300,250,-7800],'nord':[1420,-9560,500,-12640],'boucle':[1720,-6620,-740,-8800],'lac':[-60,4150,-3270,5550]}
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,960,540);ev=p.evaluate
        await ev("()=>{window.f_=0;__j.allerRoute('route').then(()=>window.f_=1)}")
        for _ in range(60):
            await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
            if await ev("()=>window.f_&&__j.chemin.pret()&&__j.chemin.voies().length"): break
        for n,q in S.items():
            r=await ev("""([a,b,c,d])=>{const t=__j.circ.trajet(a,b,c,d);if(!t)return null;const h=t.map(q=>+(__j.chemin.hauteur(7000+q[0],q[1])).toFixed(2));return {n:t.length,p:t.map(q=>[q[0],q[1],q[2]&&q[2].hw||0]),h}}""",q)
            if not r: print(n,'rien');continue
            P=r['p'];L=sum(((P[i][0]-P[i+1][0])**2+(P[i][1]-P[i+1][1])**2)**.5 for i in range(len(P)-1));print(n,r['n'],round(L),'h',min(r['h']),max(r['h']),P[0],P[-1]);json.dump(r,open(f'/tmp/ral_{n}.json','w'))
            i=r['n']//3;a=P[i];c=P[i+1];import math
            await ev("([x,z,c])=>{__j.voyager(7000+x,z,c)}",[a[0],a[1],math.atan2(c[0]-a[0],c[1]-a[1])])
            for _ in range(14): await ev("()=>__j.avancer(2,.05)");await p.wait_for_timeout(350)
            await ev("()=>__j.montrer()");await p.wait_for_timeout(500);await photo(p,'ral_'+n)
        print(erreurs()[:3]);await b.close()
jouer(main)

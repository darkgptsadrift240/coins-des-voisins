exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
import json,os
PH='img' in sys.argv;SA=sys.argv[1] if len(sys.argv)>1 and sys.argv[1].isdigit() else '3'
# la bande sud : lots inchangés au nord, on peut rouler jusqu'au bout, marcher autour du lac à Monette
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8991,prep=f"localStorage.setItem('chezmoi_saison','{SA}');localStorage.setItem('chezmoi_meteo','beau')",larg=1100,haut=620);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(4,.05)}");await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=150000)
        L=await ev("()=>__j.chemin.lots().map(l=>[+l.x.toFixed(1),+l.z.toFixed(1),+l.t.toFixed(3),+(l.w||0).toFixed(1),+(l.d||0).toFixed(1),l.sorte||'',l.style||''])")
        json.dump(L,open('/tmp/lots_'+os.environ.get('NOM','nv')+'.json','w'));print('lots',len(L),'au sud de 4560',sum(1 for l in L if l[1]>4560))
        if os.environ.get('NOM')=='av':await b.close();return
        A=json.load(open('/tmp/lots_av.json'));cle=lambda l:json.dumps(l);n=set(map(cle,L));per=[l for l in A if cle(l) not in n];ok('aucune maison du nord a bougé',not [l for l in per if l[1]<4540],per[:5])
        # rouler sur le boulevard jusqu'au bout, le chemin du Lac-des-Roches, marcher les sentiers
        r=await ev("""()=>{const J=__j,X=J.chemin.X,V=J.chemin.voies(),o=[];for(const v of V){if(!v.p.some(q=>q[1]>4600))continue;let k=0,b=0,mx=0;for(let i=0;i<v.p.length;i++){const[x,z]=v.p[i];if(z<4570||z>5540)continue;k++;if(!J.chemin.permisAuto(X+x,z))b++;if(i){const[a,c]=v.p[i-1],l=Math.hypot(x-a,z-c);if(l>1)mx=Math.max(mx,Math.abs((J.chemin.dy(X+x,z)-J.chemin.dy(X+a,c))/l))}}if(k)o.push([v.n||v.g,k,b,+mx.toFixed(2)])}return o}""");print(r);ok('toutes les rues du sud se roulent',sum(q[2] for q in r)<=2,r);ok('pas de côte impossible',max(q[3] for q in r)<.36,r)
        for nom,x,z in(('monette',-790,5235),('monette2',-1020,5085),('aqueduc',-1440,4560),('bout',245,5500)):
            await ev("([x,z])=>{__j.voyager(__j.chemin.X+x,z,0);__j.avancer(6,.05)}",[x,z]);await p.wait_for_timeout(2500);await ev("()=>__j.avancer(20,.05)");q=await ev("()=>{const p=__j.persos.dehors.g.position;return[p.x-7000,p.z]}");print(nom,q)
        g=await ev("""()=>{const J=__j,X=J.chemin.X;let k=0,n=0;for(let a=0;a<64;a++){const t=a/64*6.283,x=-930+Math.cos(t)*175,z=5250+Math.sin(t)*205;n++;if(J.chemin.permis(X+x,z))k++}return[k,n]}""");print('autour du lac marchable',g)
        t=await ev("()=>__j.circ.preparer()&&!!__j.circ.trajet(245,5480,-61,432)");ok('le GPS trouve le chemin jusqu’au sud',t)
        if PH:
            for i,(px,pz,h,tx,tz,ty) in enumerate(((-800,5190,2.4,-960,5290,1),(-930,5235,1.6,-1010,5130,3),(-1430,4575,2.6,-1560,4680,1),(150,4760,2.4,235,4960,3),(-1010,5060,60,-930,5270,0),(-505,4690,2.6,-520,4760,.5))):
                await ev("([x,z])=>{__j.voyager(__j.chemin.X+x,z,0);__j.avancer(4,.05)}",[px-6,pz-6]);
                for _ in range(5):
                    await p.wait_for_timeout(900);await ev("()=>__j.avancer(10,.05)")
                D=await ev("([a,b,c,d])=>{const y=(x,z)=>__j.chemin.dy(__j.chemin.X+x,z);return[y(a,b),y(c,d)]}",[px,pz,tx,tz]);await vue(p,[7000+px,h+D[0],pz],[7000+tx,ty+D[1],tz],f'/tmp/sud{i}.jpg')
        ok('aucune erreur',not er,er[:3]);print(sum(B),'/',len(B));await b.close()
asyncio.run(main())

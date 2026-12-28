exec(open('/home/claude/drift/L.py').read())
# rues.py : fait le tour du village pis liste ce qui est planté sur l’asphalte ou dans une entrée
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,640,360,prep="localStorage.setItem('chezmoi_saison','2');");ev=p.evaluate
        async def att(f,s=40):
            for _ in range(int(s/.3)):
                await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
                if await ev(f): return True
            return False
        await ev("()=>{window.f_=0;(async()=>{await __j.allerRoute('route');window.f_=1})()}");await att("()=>window.f_")
        V=await ev("()=>{const V=__j.chemin.voies();return [V.length,Object.keys(V[0]).join()]}");print(V)
        pts=await ev("()=>{const V=__j.chemin.voies().filter(v=>v.g!=='service'),S=new Set(),L=[];for(const v of V)for(let i=0;i<v.p.length;i+=6){const k=Math.floor(v.p[i][0]/170)+','+Math.floor(v.p[i][1]/170);if(!S.has(k)){S.add(k);L.push(v.p[i])}}return L}");print(len(pts))
        await ev("()=>{window.VU=new Map();window.SEG=new Map();for(const v of __j.chemin.voies())for(let i=1;i<v.p.length;i++){const a=v.p[i-1],b=v.p[i],k=Math.floor((a[0]+b[0])/80)+','+Math.floor((a[1]+b[1])/80);(SEG.get(k)||SEG.set(k,[]).get(k)).push([a,b,v.hw,v.n||v.g])}}")
        F="""()=>{let o=__j.persos.dehors.g;const pj=o.position;while(o.parent)o=o.parent;const M=o.matrixWorld.clone(),P=pj.clone();let n=0;
        const test=(x,z,nom)=>{const kx=Math.floor(x*2/80),kz=Math.floor(z*2/80);let m=99,q=null;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const[a,b,hw,nm]of SEG.get((kx+i)+','+(kz+j))||[]){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-hw;if(d<m){m=d;q=nm}}if(m<-.05)VU.set(nom+'@'+Math.round(x)+','+Math.round(z),[nom,+x.toFixed(1),+z.toFixed(1),+m.toFixed(2),q])};
        o.traverse(q=>{if(!q.isInstancedMesh||!q.visible||!q.count)return;const nom=q.name||q.material?.name||'?';if(/halo|herbe|brins|sol|plaque|feuil|fleur|ombre|fil|croix|lampe|guir|neige|affiche|transfo|roche|egout|grille|bouche/i.test(nom))return;for(let i=0;i<q.count;i++){q.getMatrixAt(i,M);P.setFromMatrixPosition(M).applyMatrix4(q.matrixWorld);if(P.x<4000||P.y>2.2||P.y<-1.5)continue;const s=Math.hypot(M.elements[0],M.elements[1],M.elements[2]);if(s<1e-4)continue;test(P.x-7000,P.z,nom);n++;(window.NN=window.NN||{})[nom]=(NN[nom]||0)+1}});return n}"""
        for i,(x,z) in enumerate([(634,-3124),(519,-3030),(345,-2689),(-100,-1890),(208,-655),(60,-290)]):
            await ev("([x,z])=>{window.f_=0;(async()=>{__j.voyager_(7000+x,z,0);await __j.chemin.preparer(x,z);window.f_=1})()}",[x,z]);await att("()=>window.f_",20)
            await ev("()=>{for(let i=0;i<14;i++)__j.avancer(3,.05)}")
            n=await ev(F)
        L=await ev("()=>[...VU.values()]");C={}
        for q in L: C.setdefault(q[0],[]).append(q[1:])
        print(len(L))
        for k,v in sorted(C.items(),key=lambda a:-len(a[1])): print(k,len(v),sorted(v,key=lambda a:a[2])[:5])
        print(await ev("()=>NN"));await b.close()
jouer(main)

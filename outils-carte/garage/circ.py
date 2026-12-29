exec(open('/home/claude/drift/L.py').read())
# la circulation avec plus de chars : personne se rentre dedans, personne reste pris
B=[]
def ok(n,c,i=''): B.append(bool(c));print(('  ok  ' if c else 'ÉCHEC ')+n+('' if c else ' → '+str(i)[:400]),flush=True)
async def main():
    async with async_playwright() as pw:
        F=int(sys.argv[1]) if len(sys.argv)>1 else 4;b,p=await chezmoi(pw,900,520,patron=False,prep="localStorage.setItem('chezmoi_qualite',JSON.stringify({m:%s,n:0}));"%("'ultra'" if F==4 else ['3','1','0'][F] if F<3 else '0'));ev=p.evaluate
        # sur la grand-rue, sur le bord
        await ev("()=>{window.f_=0;__j.allerRoute('route').then(()=>window.f_=1)}")
        for _ in range(80):
            await ev("()=>__j.avancer(2,.05)");await p.wait_for_timeout(300)
            if await ev("()=>window.f_&&__j.chemin.pret()&&__j.chemin.voies().length&&__j.circ.preparer()"): break
        q=await ev("""()=>{const c=__j.circ,v=[];for(const[x,z]of[[0,0],[-400,3000],[200,3300],[-900,3900],[300,4500],[-185,2000]]){const t=c.trajet(-185,3900,x,z);v.push([x,z,t?.length,(t||[]).filter(p=>p[3]).length]);if(t){const g=t.filter(p=>p[3]);if(g.length>20&&!window.m_)window.m_=g[Math.floor(g.length/2)].slice(0,2)}}if(window.m_)__j.voyager_(7000+m_[0]+7,m_[1],0);return[v,window.m_]}""")
        for _ in range(6): await ev("()=>__j.avancer(4,.05)");await p.wait_for_timeout(300)
        print('  ',q,flush=True)
        mx=0;pris=0;tou=0;S={};dt=.05
        await ev("""()=>{window.st_={mx:0,tou:0,ex:[],noms:new Set(),arr:new Map(),pire:0,n:0};
          window.tourne_=(n)=>{const c=__j.circ,S=st_;for(let q=0;q<n;q++){__j.avancer(1,.05);const L=c.tous;S.n++;S.mx=Math.max(S.mx,L.length);for(const o of L){S.noms.add(o.V.nom);const t=o.vit<.15?(S.arr.get(o)||0)+.05:0;S.arr.set(o,t);if(t>30&&t<30.06&&(S.pq||=[]).length<8){const g=o.gene,w=o.arrets.find(w=>!w.fait);S.pq.push([o.V.nom,o.x|0,o.z|0,o.e,'gene',g&&(g==='toi'?g:g.V.nom+' '+(g.gene&&(g.gene==='toi'?'toi':g.gene.V.nom))+' '+g.vit.toFixed(1)+' '+Math.hypot(g.x-o.x,g.z-o.z).toFixed(1)+'m d'+(g.cap-o.cap).toFixed(1)),'choc',o.choc>0,'tasse',!!o.tasse,'stop',w?[(w.n-o.u).toFixed(1),w.t]:0,'att',(o.att||0).toFixed(1),'dMoi',Math.hypot(o.x-(__j.persos.dehors.g.position.x-7000),o.z-__j.persos.dehors.g.position.z)|0,'gyro',!!o.gyroAuto,L.map(a=>a.V.nom+(a.gyroAuto?'!':'')).join(' ')])}S.pire=Math.max(S.pire,t)}
            for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],R=Math.min(a.V.l,b.V.l);if(Math.hypot(a.x-b.x,a.z-b.z)<R*.9){S.tou++;if(S.ex.length<4)S.ex.push([a.V.nom,b.V.nom,+a.x.toFixed(0),+a.z.toFixed(0)])}}}
            return[S.mx,S.tou,S.pire,c.tous.length,S.ex]}}""")
        t0=time.time();r=None
        while time.time()-t0<float(sys.argv[2] if len(sys.argv)>2 else 80): r=await ev("()=>tourne_(40)");await p.wait_for_timeout(30)
        n=await ev("()=>[st_.n*.05,[...st_.noms]]");[print('   figé :',x,flush=True) for x in (await ev("()=>st_.pq||[]"))];print('  ',round(n[0]),'secondes de jeu ; max',r[0],'chars ; maintenant',r[3],'; arrêt le plus long',round(r[2],1),'s ;',n[1])
        att={0:3,1:4,2:5,4:7}[F];ok('le nombre suit la machine (%d)'%att,att-1<=r[0]<=att+1,r);ok('personne un dans l’autre',r[1]==0,r[4]);print('   enlevés parce que pris :',await ev('()=>__j.circ.pris'));ok('personne pris plus d’une minute',r[2]<60,r[2]);await ev("()=>__j.montrer()");await p.screenshot(path='/tmp/im/circ.jpg',type='jpeg',quality=86);ok('aucune erreur',not erreurs(),erreurs()[:4]);print('%d / %d'%(sum(B),len(B)));await b.close()
jouer(main)

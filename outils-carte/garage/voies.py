exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,600,400);ev=p.evaluate
        await ev("()=>{__j.voyager_?0:0}")
        print(await ev("()=>Object.keys(__j).join(' ')"))
        await ev("()=>{window.f_=0;__j.allerRoute("+chr(39)+"route"+chr(39)+").then(()=>window.f_=1)}")
        for _ in range(40):
            await ev("()=>__j.avancer(1,.05)");await p.wait_for_timeout(300)
            r=await ev("()=>{const c=__j.chemin;return c?.pret?.()&&c.voies?.()?.length||0}")
            if r: break
        r=await ev("()=>{const c=__j.chemin,V=c.voies();return V.map(v=>({id:v.id,n:v.n||v.nom||c.nom?.(v.p[1][0],v.p[1][1]),g:v.g||v.large,cl:v.cl||v.type,p:v.p.map(q=>[+q[0].toFixed(1),+q[1].toFixed(1)]),k:Object.keys(v).join(',')}))}")
        print(len(r),r[0]['k'] if r else '');json.dump(r,open('/tmp/voies.json','w'));await b.close()
jouer(main)

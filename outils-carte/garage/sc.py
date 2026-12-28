exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,900,600);ev=p.evaluate
        await ev("()=>{window.f_=0;Promise.resolve(__j.allerRoute('route','')).then(()=>window.f_=1)}")
        for _ in range(100):
            await p.wait_for_timeout(300);await ev("()=>{__j.avancer(1,.05)}")
            if await ev("()=>window.f_&&__j.chemin.pret()"):break
        r=await ev("""()=>{const C=__j.chemin,V=C.voies(),L=C.lots(),o=[];for(const v of V){for(let i=3;i<v.p.length-3;i+=3){const a=v.p[i],b=v.p[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l,d0=Math.hypot(a[0]-208,a[1]+703);if(d0>900)continue;for(const s of[-1,1]){const x=a[0]+tz*s*(v.hw+10),z=a[1]-tx*s*(v.hw+10);let ok=1e9;for(const q of L){const d=Math.hypot(q.x-x,q.z-z)-Math.max(q.w||10,q.d||10)*.7;if(d<ok)ok=d}let r=1e9;for(const w of V)for(let j=0;j<w.p.length;j+=2){const d=Math.hypot(w.p[j][0]-x,w.p[j][1]-z)-(w.hw||3);if(d<r)r=d}if(ok>14&&r>7.5)o.push([+x.toFixed(1),+z.toFixed(1),+(Math.atan2(-tz*s,tx*s)).toFixed(3),+d0.toFixed(0),+ok.toFixed(0),+r.toFixed(1),v.n||''])}}}o.sort((a,b)=>a[3]-b[3]);return[o.length,o.slice(0,30),L.length,Object.keys(L[0]).join()]}""")
        print(r[0],r[2],r[3])
        for x in r[1]: print(x)
        print(erreurs()[:4]);await b.close()
jouer(main)

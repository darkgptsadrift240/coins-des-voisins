exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
import json,time,math
# python3 voirp.py sorte[:style][:cote:haut:recul] …
A=sys.argv[1:]
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8959,larg=1100,haut=600);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:300]));p.on('console',lambda m:print('C',m.text[:300],flush=True) if m.type in('error','warning') and 'GL Driver' not in m.text and 'GPU stall' not in m.text else None)
        await ev("()=>__j.allerRoute('route')");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.persos.dehors.g.position.x>3000}",polling=300,timeout=120000)
        L=await ev("()=>__j.chemin.lots().filter(l=>l.vrai||l.sorte==='eglise').map(l=>({s:l.sorte,st:l.style||'',x:l.x,z:l.z,w:l.w,d:l.d,t:l.t,prof:l.prof}))")
        for a in A:
            q=a.split(':');l=[l for l in L if l['s']==q[0] or l['st']==q[0]][0];co=float(q[1]) if len(q)>1 else .6;ha=float(q[2]) if len(q)>2 else 2.4;re=float(q[3]) if len(q)>3 else 18
            f=l['d']/2;s,c=math.sin(l['t']),math.cos(l['t']);X=lambda u,v:(5000+l['x']+u*c+v*s,l['z']-u*s+v*c)
            px,pz=X(co*re,f+re);await ev("([x,z,v])=>{__j.voyager(x,z,0);__j.avancer(6,.05)}",[px,pz,0]);await p.wait_for_timeout(1200);await ev("()=>__j.avancer(16,.05)");await p.wait_for_timeout(1800);await ev("()=>__j.avancer(16,.05)")
            vx,vz=X(0,f);t=time.time();await vue(p,[px,ha,pz],[vx,2.2,vz],f'/tmp/p_{q[0]}.jpg');print(q[0],round(time.time()-t,1),'s',await ev("()=>[__j.places.pretes(),__j.proches.nombre(),__j.R.info.render.calls,__j.R.info.render.triangles]"),flush=True)
        await b.close()
asyncio.run(main())
from PIL import Image
I=[Image.open(f"/tmp/p_{a.split(':')[0]}.jpg") for a in A];w,h=I[0].size;n=(len(I)+1)//2;W=Image.new('RGB',(w*2 if len(I)>1 else w,h*n))
for k,i in enumerate(I):W.paste(i,(w*(k%2),h*(k//2)))
W.save('/tmp/places.jpg',quality=80)

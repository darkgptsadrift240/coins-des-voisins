# le show de boucane : gaz + frein, traction / propulsion / 4 roues motrices, puis le départ sur la trace
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
exec(open('/home/claude/drift/vue.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8972,larg=1100,haut=620);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:400]));N=[0,0]
        def ok(n,c,x=''):
            N[0 if c else 1]+=1;print('OK ' if c else 'KO ',n,x)
        await ev("()=>{__j.R.setAnimationLoop(null)}")
        for i,(cle,axe) in enumerate([('hayon','av'),('coupe','ar'),('vus','4'),('glisse','ar')]):
            await ev("async([c,i])=>{const J=__j;if(J.char_.actif())J.char_.debarquer();J.voyager(3.4,11.2,0);J.ajouter(c);const g=J.items.dehors.at(-1);await new Promise(r=>setTimeout(r,2500));J.avancer(3,.05);J.char_.prendre(g);if(!i)await J.allerRoute('rue');const q=J.allerRoute&&1;J.avancer(2,.05)}",[cle,i])
            await ev("async()=>{await __j.allerRoute('rue');__j.avancer(4,.05)}")
            r=await ev("()=>{const J=__j;const o=J.char_.objet(),x=o.position.x,z=o.position.z;J.touches.a=1;J.touches.r=1;J.avancer(50,.04);const d=J.char_.derive();return{b:d.brule,axe:d.axe,v:J.char_.vitesse(),dep:Math.hypot(o.position.x-x,o.position.z-z),q:[o.position.x,o.position.z,o.rotation.y],s:J.char_.son().glisse,tr:J.char_.tableau().tours}}")
            ok(cle+' : roues motrices',r['axe']==axe,r['axe']);ok(cle+' : gaz + frein',(r['b']>.8)==(axe!='4') and abs(r['v'])<.01 and r['dep']<.2,r)
            q=r['q'];import math;s,c=math.sin(q[2]),math.cos(q[2]);await vue(p,[q[0]+c*6-s*3,2.4,q[1]-s*6-c*3],[q[0],.7,q[1]],f'/tmp/b{i}a.jpg')
            r=await ev("()=>{const J=__j;J.touches.r=0;J.avancer(14,.04);const d=J.char_.derive(),o=J.char_.objet();return{e:d.elan,v:J.char_.vitesse(),q:[o.position.x,o.position.z,o.rotation.y]}}")
            ok(cle+' : départ',(r['e']>.2)==(axe!='4') and r['v']>.5,r);q=r['q'];await ev("()=>__j.avancer(6,.04)");q=await ev("()=>{const o=__j.char_.objet();return[o.position.x,o.position.z,o.rotation.y]}");s,c=math.sin(q[2]),math.cos(q[2]);await vue(p,[q[0]-s*8+c*3,3,q[1]-c*8-s*3],[q[0]-s*1.5,.5,q[1]-c*1.5],f'/tmp/b{i}b.jpg')
            await ev("()=>{__j.avancer(34,.04)}");await vue(p,[q[0]+s*2+c*1,2.6,q[1]+c*2-s*1],[q[0]-s*6,0,q[1]-c*6],f'/tmp/b{i}c.jpg')
            r=await ev("()=>{const J=__j;J.avancer(30,.04);const d=J.char_.derive();const v=J.char_.vitesse();J.touches.a=0;J.touches.r=1;J.avancer(60,.04);const v2=J.char_.vitesse();J.touches.r=0;J.avancer(30,.04);return{e:d.elan,v,v2}}");ok(cle+' : ça finit par agripper, pis ça recule encore',r['e']==0 and r['v2']<0,r)
        print('erreurs',er);print(N);await b.close()
    from PIL import Image
    im=[Image.open(f'/tmp/b{i}{k}.jpg') for i in range(4) for k in 'abc'];w,h=im[0].size;w2,h2=w*2//3,h*2//3;o=Image.new('RGB',(w2*3,h2*4))
    for i,a in enumerate(im):o.paste(a.resize((w2,h2)),((i%3)*w2,(i//3)*h2))
    o.save('/tmp/boucane.jpg',quality=86)
asyncio.run(main())

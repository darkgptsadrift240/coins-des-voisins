# ma ronde : toujours les mêmes points de vue. ronde.py saison [heure] [noms…] → /tmp/ronde_<saison>.jpg (planche) + /tmp/r_<saison>_<nom>.jpg
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
import math,os,base64,io
from PIL import Image,ImageDraw
# nom: œil x,z,haut(au-dessus du sol)  regard x,z,haut  champ
P={'coin':(-6,-4,2.0, 20,16,1.2,55),'plaza':(24,-292,13, 66,-345,1,50),'rue':(-60,-235,1.7, -84,-320,2,55),'foret':(330,-640,1.8, 300,-700,4,60),'eglise':(620,-2806,8, 566,-2885,7,50),'rapides':(1633,-2778,3.2, 1664,-2834,.8,52),
   'riviere':(76,74,1.7, 0,110,1,55),'air':(420,-2480,62, 590,-2960,0,52),'mont':(1650,-2690,45, 1540,-3000,-5,54),'maisons':(560,-2700,2.2, 610,-2745,2.5,60),'lac':(76,74,20, -60,170,0,55),'ecole':(700,-2950,3, 760,-3010,3,60),
   'parc':(425,-2650,7, 350,-2590,-1,60),'parcair':(400,-2720,70, 350,-2590,0,52),'ile':(405,-2612,2.2, 370,-2606,1,60),'caserne':(470,-3030,3, 440,-2985,-.5,60),'pontg':(436,-2738,2.6, 420,-2712,.2,60),'ruis':(452,-2800,2.2, 438,-2765,-.3,60),'tuyau':(362,-3080,2.2, 378,-3096,.2,60),'jeux':(392,-2500,2.6, 403,-2510,1,60),'abri':(368,-2617,2.0, 378,-2605,1.6,60),'quai':(322,-2583,2.4, 333,-2590,.5,62),'baseball':(640,-2770,9, 676,-2800,0,60),'soccer':(-700,-660,12, -724,-724,0,60),'skate':(630,-2835,5, 655,-2850,0,60),'tennis':(-790,-590,8, -812,-618,0,60),'stat':(440,-2690,3, 418,-2650,.5,62),'statc':(236,-622,2.4, 208,-636,2.0,62),'casse':(231,-694,2.4, 208,-706,1.8,62),'auto':(224,-722,2.2, 209,-714,1.8,62),'statair':(260,-650,42, 200,-668,0,50),'cfin':(112,-66,2.4, 135,-22,-1,60),'cair':(60,-60,75, 85,-70,0,60),'ccote':(160,10,4, 128,-34,2,60),'ile2':(118,-40,3.2, 165,-10,1,62),'ile2air':(100,-70,48, 172,-12,0,60),'velo1':(251,-1030,1.9, 243,-1075,2.6,64),'velo2':(251,-880,1.9, 243,-840,2.6,64),'velo3':(156,-1777,1.9, 132,-1789,3.4,64),'veloair':(300,-1110,36, 245,-1080,0,56),'euclide':(228,-1024,3.4, 250,-1004,-.2,62),'egout':(650,-2741,2.6, 668,-2752,0,60),'fl1':(338,-2668,2.0, 352,-2652,.6,60),'fl2':(402,-2618,1.8, 392,-2606,.3,60),'maisfl':(600,-2690,2.4, 625,-2712,1.4,62),'passer':(350,-2660,2.5, 382,-2652,.6,60)}
async def main():
    s=sys.argv[1];A=sys.argv[2:];heure=next((a for a in A if a in('jour','soir','nuit')),None);meteo=next((a[6:] for a in A if a.startswith('meteo=')),'beau');N=[a for a in A if a in P] or list(P);niv=next((int(a[4:]) for a in A if a.startswith('niv=')),0)
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,int(os.environ.get('PORT','8971')),prep=f"try{{localStorage.setItem('chezmoi_saison','{s}');localStorage.setItem('chezmoi_qualite',JSON.stringify({{m:{niv},n:{niv}}}));localStorage.setItem('chezmoi_meteo','{meteo}')}}catch(e){{}}",larg=1280,haut=720);ev=p.evaluate;p.on('pageerror',lambda e:print('ERR',str(e)[:700]))
        p.on('console',lambda m:m.type in('error','warning') and 'GPU' not in m.text and 'GL Driver' not in m.text and print('C',m.text[:900]))
        await ev("()=>{__j.R.setAnimationLoop(null);__j.avancer(2,.05)}")
        if heure:await ev("h=>__j.heure?.choisir?.(h)",heure)
        await ev("async()=>{await __j.allerRoute('route')}");await p.wait_for_timeout(2500);I=[]
        for n in N:
            q=P[n];x,z=q[0],q[1];c=math.atan2(q[3]-x,q[4]-z)
            await ev("async([x,z,c])=>{const J=__j,X=J.chemin.X;J.voyager(X+x,z,c);J.avancer(2,.05);await J.chemin.preparer(X+x,z);for(let i=0;i<8;i++)J.avancer(1,.05)}",[x,z,c])
            for i in range(7):
                await p.wait_for_timeout(100);await ev("()=>{for(let i=0;i<9;i++)__j.avancer(1,.06)}")
            r=await ev("""([q])=>{const J=__j,R=J.R,X=J.chemin.X;let S=J.persos.dehors.g.parent;while(S.parent)S=S.parent;const P=J.persos.dehors.g,v=P.visible;P.visible=false;const c=J.cam.clone(),o=J.cam.position.clone(),k=J.cam.quaternion.clone();const y=(x,z)=>J.chemin.dy(X+x,z);J.cam.position.set(X+q[0],y(q[0],q[1])+q[2],q[1]);J.cam.lookAt(X+q[3],y(q[3],q[4])+q[5],q[4]);J.cam.fov=q[6];J.cam.near=.15;J.cam.updateProjectionMatrix();J.cam.updateMatrixWorld();R.setPixelRatio(1);R.setSize(1600,900,false);R.shadowMap.needsUpdate=true;R.render(S,J.cam);const t0=performance.now();R.render(S,J.cam);const u=R.domElement.toDataURL('image/png'),i=R.info.render,rr=[i.calls,i.triangles];J.cam.position.copy(o);J.cam.quaternion.copy(k);J.cam.fov=c.fov;J.cam.near=c.near;J.cam.updateProjectionMatrix();P.visible=v;return[u,rr]}""",[list(q)])
            im=Image.open(io.BytesIO(base64.b64decode(r[0].split(',')[1])));al=im.convert('RGBA').getchannel('A').getextrema();im=im.convert('RGB');im.save(f'/tmp/r_{s}_{n}.jpg',quality=92);d=ImageDraw.Draw(im);d.text((12,10),f'{n} {r[1]}',fill=(255,0,80));I.append(im.resize((1200,675),Image.LANCZOS));print(n,r[1],'alpha',al,flush=True)
        await b.close()
    C=2 if len(I)>1 else 1;o=Image.new('RGB',(1200*C,675*((len(I)+C-1)//C)))
    for i,a in enumerate(I):o.paste(a,((i%C)*1200,(i//C)*675))
    o.save(f'/tmp/ronde_{s}.jpg',quality=84)
asyncio.run(main())

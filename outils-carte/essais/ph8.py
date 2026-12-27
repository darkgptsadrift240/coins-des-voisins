exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8907,larg=1000,haut=600);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:300]))
        await ev("()=>__j.allerRive('x')");await ev("()=>__j.R.setAnimationLoop(null)");await p.wait_for_function("()=>{__j.avancer(1,.05);return __j.bord.la()&&__j.bord.gens.length>12}",timeout=90000,polling=300);await ev("()=>__j.avancer(100,.05)");await p.wait_for_timeout(5500);await ev("()=>__j.avancer(260,.05)")
        r=await ev("async()=>{let n=0;const s=AudioBufferSourceNode.prototype.start,o=OscillatorNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){n++;return s.apply(this,a)};OscillatorNode.prototype.start=function(...a){n++;return o.apply(this,a)};__j.avancer(60,.05);const k=__j.bord.feux.applaudir({joie:true});await new Promise(r=>setTimeout(r,2600));__j.avancer(4,.05);return[k,__j.bord.gens.filter(I=>/clap|cheer/.test(I.geste||'')).length,n]}")
        ok('le monde tape des mains, sans un son',r[0]>3 and r[1]>3 and r[2]==0,r);ok('aucune erreur',not er,er);await b.close()
asyncio.run(main())

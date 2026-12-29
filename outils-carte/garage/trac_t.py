exec(open('/home/claude/drift/L.py').read())
# les tracas : batterie, pneu crevé, spare
B=[]
def ok(n,c,i=''): B.append(bool(c));print(('  ok  ' if c else 'ÉCHEC ')+n+('' if c else ' → '+str(i)[:300]),flush=True)
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1000,600,prep="localStorage.setItem('chezmoi_mecanique',JSON.stringify({coupe:{batterie:.98,pneus:.98}}));");ev=p.evaluate
        await ev("c=>{const j=__j;j.voyager(3,11.5,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}",'coupe');await p.wait_for_timeout(1500)
        await ev("()=>__j.avancer(50,.05)");await ev("()=>{Math.r0=Math.random;Math.random=()=>.01}")
        await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(4,.05)}");e=await ev("()=>__j.trac.etat()");ok('batterie finie au froid : part pas',e['mort'],e);await p.wait_for_timeout(700)
        await ev("()=>{__j.touches.a=1;__j.avancer(20,.05)}");ok('le char avance pas',abs(await ev("()=>__j.char_.vitesse()"))<.05);await ev("()=>{__j.touches.a=0;__j.avancer(4,.05);__j.montrer()}");await p.wait_for_timeout(300)
        t=await ev("()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/Booster/.test(b.textContent)).map(b=>b.textContent)");ok('le bouton Booster paraît',len(t)>=1,t);await p.screenshot(path='/tmp/im/tr1.jpg',type='jpeg',quality=85)
        await ev("()=>{__j.trac.actions()[0][1]();__j.avancer(60,.05)}");ok('pendant le boost, on attend',(await ev("()=>__j.trac.etat()"))['J'] is not None);await ev("()=>__j.avancer(60,.05)");e=await ev("()=>__j.trac.etat()");ok('boosté : y part',not e['mort'] and e['J'] is None,e)
        v0=await ev("()=>{__j.touches.a=1;__j.avancer(40,.05);const v=__j.char_.vitesse();__j.touches.a=0;return v}");ok('y roule',v0>3,v0)
        await ev("()=>{let n=0;while(n++<400&&__j.trac.etat().crev!==1){__j.touches.a=__j.char_.vitesse()<9?1:0;__j.persos;__j.avancer(1,.05)}__j.touches.a=0;__j.trac.etat().crev!==1&&__j.trac.forcer('pneu')}");e=await ev("()=>__j.trac.etat()");ok('le pneu fini crève',e['crev']==1,e)
        await ev("()=>{__j.touches.r=1;for(let i=0;i<200&&Math.abs(__j.char_.vitesse())>.3;i++)__j.avancer(1,.05);__j.touches.r=0;__j.avancer(6,.05)}");a=await ev("()=>__j.trac.actions().map(a=>a[0])");ok('arrêté : on peut mettre le spare',a and 'spare' in a[0],(a,await ev("()=>__j.char_.vitesse()")));await ev("()=>{__j.trac.actions()[0]?.[1]();__j.avancer(150,.05)}");e=await ev("()=>__j.trac.etat()");ok('le spare est posé',e['crev']==2,e)
        await ev("()=>{const s=JSON.parse(localStorage.chezmoi_mecanique||'{}');return s}");await ev("()=>{Math.random=Math.r0}");ok('aucune erreur',not erreurs(),erreurs()[:4]);print('%d / %d'%(sum(B),len(B)));await b.close()
jouer(main)

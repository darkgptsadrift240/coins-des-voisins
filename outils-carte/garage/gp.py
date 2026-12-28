exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,800,450,prep="""window.P_={id:'Xbox test (STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false})),vibrationActuator:{effects:['dual-rumble','trigger-rumble'],playEffect(t,o){(window.V_=window.V_||[]).push([t,+o.strongMagnitude.toFixed(2),+o.weakMagnitude.toFixed(2),+(o.leftTrigger||0).toFixed(2),+(o.rightTrigger||0).toFixed(2)]);return Promise.resolve()}}};navigator.getGamepads=()=>[P_];""");ev=p.evaluate
        await ev("()=>{const j=__j;j.voyager(3,11.5,0);j.ajouter('turbo');const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}")
        await p.wait_for_timeout(4000)
        await ev("()=>{__j.char_.prendre(__j.items.dehors.at(-1));__j.avancer(1,.02);window.fini_=0;__j.pistes.poserO({autres:0});__j.allerCircuit('croix','course').then(()=>window.fini_=1)}")
        for _ in range(60):
            await p.wait_for_timeout(400);await ev("()=>__j.avancer(1,.05)")
            if await ev("()=>window.fini_"):break
        for _ in range(60):
            await ev("()=>__j.avancer(4,.05)")
            if await ev("()=>__j.pistes.jeu?.phase==='course'"):break
        S="(n,b)=>{for(const i in b){P_.buttons[i].value=b[i];P_.buttons[i].pressed=b[i]>.5}window.V_=[]}"
        for nom,b_,n in(('gaz',{7:1,6:0},60),('gaz2',{7:1},60),('frein',{7:0,6:1},30)):
            await ev("b=>{for(const i in b){P_.buttons[i].value=b[i];P_.buttons[i].pressed=b[i]>.5}window.V_=[]}",{str(k):v for k,v in b_.items()});await p.wait_for_timeout(300)
            for _ in range(n//5): await ev("()=>__j.avancer(5,.033)");await p.wait_for_timeout(60)
            print(nom,await ev("()=>[__j.char_.vitesse(),V_.length,JSON.stringify(V_.slice(0,3)),JSON.stringify(V_.slice(-3))]"))
        print(erreurs()[:4]);await b.close()
jouer(main)

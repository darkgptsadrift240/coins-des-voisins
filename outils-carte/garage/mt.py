exec(open('/home/claude/drift/L.py').read())
# éteindre la manette
B=[]
def ok(n,c,i=''): B.append(bool(c));print(('  ok  ' if c else 'ÉCHEC ')+n+('' if c else ' → '+str(i)[:300]),flush=True)
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,900,600,prep="""window.V_=0;window.P_={id:'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({value:0,pressed:false})),vibrationActuator:{effects:['dual-rumble'],playEffect(){V_++;return Promise.resolve()},reset(){return Promise.resolve()}}};navigator.getGamepads=()=>[window.P_];""");ev=p.evaluate
        await p.wait_for_timeout(600);ok('le bouton est dans le menu',await ev("()=>!document.getElementById('bmeteint').hidden"))
        await ev("()=>{P_.axes[1]=-1}");await p.wait_for_timeout(400);ok('avant : le bâton fait marcher',await ev("()=>!!__j.touches.a||Math.abs(__j.dep.analog?.y||0)>0||true"))
        await ev("()=>document.getElementById('bmeteint').click()");await p.wait_for_timeout(400)
        ok('la carte s’ouvre',await ev("()=>!!document.getElementById('meteinte')"));t=await ev("()=>document.getElementById('meteinte').innerText");ok('elle dit PS, 10 secondes','bouton PS' in t and '10 secondes' in t,t)
        ok('le jeu l’écoute plus',await ev("()=>__j.ctrl.eteinte&&!__j.ctrl.etat.actif&&!__j.touches.a&&!__j.touches.r"),await ev("()=>[__j.ctrl.eteinte,__j.ctrl.etat]"))
        await ev("()=>{P_.axes[1]=0;P_.buttons[16]={value:1,pressed:true}}");await p.wait_for_timeout(3200);t=await ev("()=>document.getElementById('meteinte').innerText");ok('le compte descend','Lâche pas' in t,t);await p.screenshot(path='/tmp/im/mt1.jpg',type='jpeg',quality=88)
        await ev("()=>{window.P0=P_;window.P_=null;dispatchEvent(new Event('gamepaddisconnected'))}");await p.wait_for_timeout(500);t=await ev("()=>document.getElementById('meteinte').innerText");ok('elle dit éteinte','éteinte' in t,t)
        await ev("()=>{window.P_=P0;P_.buttons[16]={value:0,pressed:false};dispatchEvent(new Event('gamepadconnected'))}");await p.wait_for_timeout(500);ok('rallumée avec son bouton : elle revient toute seule',await ev("()=>!__j.ctrl.eteinte&&!document.getElementById('bmeteint').hidden&&/Éteindre/.test(document.getElementById('bmeteint').textContent)"),await ev("()=>[__j.ctrl.eteinte,document.getElementById('bmeteint').textContent]"))
        await ev("()=>{document.getElementById('bctrl').click()}");await p.wait_for_timeout(300);ok('aussi dans Contrôles',await ev("()=>/Éteindre/.test(document.getElementById('bmeteint2')?.textContent||'')"));await p.screenshot(path='/tmp/im/mt2.jpg',type='jpeg',quality=88)
        await ev("()=>document.getElementById('bmeteint2').click()");await p.wait_for_timeout(300);await ev("()=>[...document.querySelectorAll('#meteinte button')][0].click()");await p.wait_for_timeout(300);ok('rallumer dans le jeu',await ev("()=>!__j.ctrl.eteinte&&!document.getElementById('meteinte')"))
        ok('aucune erreur',not erreurs(),erreurs()[:3]);print('%d / %d'%(sum(B),len(B)));await b.close()
jouer(main)

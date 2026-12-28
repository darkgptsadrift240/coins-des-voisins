exec(open('/home/claude/drift/L.py').read())
QUI=(sys.argv[1] if len(sys.argv)>1 else 'turbo,rotor,panda,glisse,auto,coupe,berline,compacte,hayon,familiale,vus,toutterrain,fourgonnette,camion,trail_eclaireur,trail_maringouin').split(',')
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,700,420);ev=p.evaluate
        for c in QUI:
            await ev("c=>{const j=__j;if(j.char_.actif())j.char_.debarquer();j.voyager(3,11.5,0);j.ajouter(c);const g=j.items.dehors.at(-1);g.position.set(6,0,11.5);j.choisir(null)}",c)
            try: await p.wait_for_function("()=>!__j.items.dehors.at(-1).userData.int.getObjectByName('reserve')",timeout=30000)
            except Exception: print(c,'pas prêt');continue
            await ev("()=>{const j=__j;j.char_.prendre(j.items.dehors.at(-1));j.voirC(5);j.avancer(30,.05);j.montrer()}");await p.wait_for_timeout(900);await ev('()=>{for(let i=0;i<3;i++){__j.avancer(1,.05);__j.montrer()}}')
            print(c,await ev("""()=>{const j=__j,P=j.persos.dehors,I=P.reel,o=j.char_.objet(),y=n=>+(I.os[n].getWorldPosition(P.g.position.clone()).y-o.position.y).toFixed(3);P.g.updateMatrixWorld(true);const d=j.char_.dim?.();return {vis:P.g.visible,tete:y('Head'),hanche:y('L_Thigh'),genou:y('L_Calf'),pied:y('L_Foot'),ech:+P.g.scale.x.toFixed(2),dim:d?.map?.(v=>+v.toFixed(2))||d}}"""))
            await ev("()=>{__j.montrer();__j.avancer(1,.02);__j.montrer()}");await p.screenshot(path=f"/tmp/im/as_{c}.jpg",type="jpeg",quality=86)
            await ev("()=>{const j=__j;const g=j.char_.objet();j.char_.debarquer();j.scenes?.dehors?.remove(g);g.parent?.remove(g);j.items.dehors.splice(j.items.dehors.indexOf(g),1)}")
        print(erreurs()[:4]);await b.close()
jouer(main)

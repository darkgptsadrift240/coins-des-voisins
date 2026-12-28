D='/home/claude/drift/jeu-essai/'
Q="?v=2612280323'"
def rep(f,L):
    t=open(D+f,encoding='utf-8').read()
    for a,b in L:
        n=t.count(a);assert n==1,(f,n,a[:110]);t=t.replace(a,b)
    open(D+f,'w',encoding='utf-8').write(t)
rep('dyno.js',[
 ("/* le rouge se place pour que chevaux = couple × tours / 5252 tombe juste */const rouge=Math.round(f.hp*5252/(f.couple*hm/gm)/50)*50,L=[];","/* le rouge vient du moteur d’origine (chevaux = couple × tours / 5252) ; l’arbre à cames en donne un peu plus. Après, le couple suit les chevaux */const f0=ficheDe(c,{},{}),g0=forme(c,{});let g0m=0,h0m=0;for(let i=0;i<=200;i++){const x=.16+.84*i/200,v=g0(x);g0m=Math.max(g0m,v);h0m=Math.max(h0m,v*x)}const rouge=Math.round(f0.hp*5252/(f0.couple*h0m/g0m)*(1+.03*(p?.k||0))/50)*50,L=[];f.couple=Math.round(f.hp*5252/(rouge*hm/gm));"),
])
rep('garage.js',[
 ("import {profil,fiche} from './dyna.js"+Q+";","import {profil,fiche} from './dyna.js"+Q+";\nimport {courbes} from './dyno.js"+Q+";"),
 ("O=fiche(profil(cle,T,{},{},kit,tr)),f=fiche(F),","O=fiche(profil(cle,T,{},{},kit,tr)),f=courbes(cle,reglages[cle]||{},pieces(cle)).f,"),
])
t=open(D+'grandgarage.js',encoding='utf-8').read()
def r(a,b,c=1):
    global t
    n=t.count(a);assert n==c,(n,a[:120]);t=t.replace(a,b)
r("ZD=D-DEV-7.6;","ZD=D-DEV-5.4;")
r("return{tr,f:fiche(profil(c,temper(c),R,pi,kit,tr))}","return{tr,f:courbes(c,R,pi).f}")
r("const mesure=(c,R,pi)=>{const kit=CHARS.some(x=>x[0]===c),tr=traction(c);","const mesure=(c,R,pi)=>{const tr=traction(c);")
r("import {profil,fiche} from './dyna.js"+Q+";\nimport {CHARS} from './glisse.js"+Q+";\n","")
r("reglages,VEHICULES,FINIS,teinteDe,temper,traction}","reglages,VEHICULES,FINIS,teinteDe,traction}")
r("tx(b,w-30,92+i*40,24,co||'#fff','right',800)}","tx(b,w-26,92+i*40,b.length>13?19:23,co||'#fff','right',800)}")
r("L(0,'Puissance max',","L(0,'Puissance',");r("L(2,'Couple max',","L(2,'Couple',")
open(D+'grandgarage.js','w',encoding='utf-8').write(t)

import re
D='/home/claude/drift/jeu-essai/'
def rep(f,L):
    t=open(D+f,encoding='utf-8').read()
    for a,b in L:
        n=t.count(a)
        assert n==1,(f,n,a[:90])
        t=t.replace(a,b)
    open(D+f,'w',encoding='utf-8').write(t)
g=open(D+'grandgarage.js',encoding='utf-8').read()
i=g.index("o.userData.ouvrir=u=>{");j=g.index("return o}",i)
g=g[:i]+"o.userData.ouvrir=u=>{u=Math.max(0,Math.min(.985,u));if(Math.abs(u-v)<.0005)return;v=u;const p=g.attributes.position,t=g.attributes.uv,y=-h/2+h*u;/* le bas de la porte monte ; le haut disparaît derrière le linteau */p.setY(2,y);p.setY(3,y);t.setY(0,1-u);t.setY(1,1-u);p.needsUpdate=t.needsUpdate=true};"+g[j:]
open(D+'grandgarage.js','w',encoding='utf-8').write(g)
rep('grandgarage.js',[
 ("tScan=0,file=null,choix=null,vues=null,modif=null,page='',sensDehors=0,roule=null,OB=[],lum0=null;","tScan=0,file=null,modif=null,page='',avance=0,OB=[],attente=0,deja=0;"),
 ("\n let deja=0;\n","\n"),("\n let attente=0;\n","\n"),
 ("const orb={a:0,e:.26,d:6,ba:0,be:.26,bd:6,m:0};","const orb={a:0,e:.26,d:6,ba:0,be:.26,bd:6};"),
 ("orb.be=orb.e=.24;orb.m=0;","orb.be=orb.e=.24;"),
 ("if(modif){const q=modif,u=orb.m,large","if(modif){const q=modif,large"),
 ("cz-s*de);void u;return}","cz-s*de);return}"),
 ("t.p(li,.09,z_(),s*(W-6.15),.006,(D-DEV+(-D+FOND))/2,0,-PI/2);function z_(){return D*2-DEV-FOND}","t.p(li,.09,D*2-DEV-FOND,s*(W-6.15),.006,(FOND-DEV)/2,0,-PI/2);"),
 ("k.regarder({x:r.vx??r.x,z:r.vz??r.z,cap:r.cap},o)","k.regarder({x:r.vx,z:r.vz,cap:0},o)"),
 ("k.aller(r.x,r.z,r.cap+PI)","k.aller(r.x,r.z,0)"),
 ("if(v!==porteI.v&&T>1&&ouvre>.02&&ouvre<.98===false)k.sonPorte();","if(v&&!porteI.v&&ouvre<.5)k.sonPorte();"),
 ("if(lum0!==env&&la&&env&&scene.environment!==env)scene.environment=env},","if(env&&la&&scene.environment!==env)scene.environment=env},"),
 ("{sensDehors+=dt;if(sensDehors>.12){sensDehors=0;entrer(s.r,!!a)}}else sensDehors=0}else sensDehors=0;return}","{avance+=dt;if(avance>.12){avance=0;entrer(s.r,!!a)}}else avance=0}else avance=0;return}"),
 ("places:()=>P,get D(){return D},get prof(){return D},X0,","places:()=>P,get D(){return D},X0,"),
 (",porteRue:()=>porteR,embarquer,stationner,vueDedans:()=>({x:X0,z:D-.3}),",",porteRue:()=>porteR,embarquer,stationner,"),
])
rep('atelier.js',[("const PALETTE=[","export const PALETTE=[")])
rep('dormir.js',[("x<-3000?1:x<-400?0:7","x<-3000?1:x<-400?0:x>700&&x<1150?8:7")])
rep('garage.js',[
 ("export const PLACES_MAX=3;\n","/* trois places dans la cour ; l’administrateur, lui, a pas de limite */\nexport const PLACES_MAX=3;const PLUS_=[[-1.2,9.3],[1.6,9.3],[3.9,9.3],[6.1,9.3],[8.2,9.3]],max=()=>estPatron()?99:PLACES_MAX;\n"),
 ("const partout=()=>{if(modele)habiller(modele.userData.int);","let aussi=()=>[];const partout=()=>{if(modele)habiller(modele.userData.int);for(const i of aussi(cle))habiller(i);"),
 ("$('gcompte').textContent=dehors().length+' / '+PLACES_MAX+' dans la cour'","$('gcompte').textContent=dehors().length+(estPatron()?'':' / '+PLACES_MAX)+' dehors'" if False else "$('gcompte').textContent=estPatron()?dehors().length+' dehors':dehors().length+' / '+PLACES_MAX+' dans la cour'"),
 ("for(const g of[modele,...dehors().filter(g=>g.userData.cle===cle)])g?.userData.int.userData.usure?.laver();","for(const g of[modele,...dehors().filter(g=>g.userData.cle===cle),...aussi(cle).map(int=>({userData:{int}}))])g?.userData.int.userData.usure?.laver();"),
 ("if(dehors().length>=PLACES_MAX){dire('Maximum '+PLACES_MAX+","if(dehors().length>=max()){dire('Maximum '+PLACES_MAX+"),
 ("const libre=PLACES.find(","const libre=(estPatron()?[...PLACES,...PLUS_]:PLACES).find("),
 ("place:()=>[dehors().filter(g=>!g.userData.pret).length,PLACES_MAX]","aussi:f=>{aussi=f},place:()=>[dehors().filter(g=>!g.userData.pret).length,max()]"),
 ("if(D.length>=PLACES_MAX)return'Ta cour","if(D.length>=max())return'Ta cour"),
 ("const l=PLACES.find(([x,z])=>!D.some(","const l=(estPatron()?[...PLACES,...PLUS_]:PLACES).find(([x,z])=>!D.some("),
])
rep('index.html',[
 ("import {monGarage,bloqueGarage} from './garage.js?v=2612280323';","import {monGarage,bloqueGarage} from './garage.js?v=2612280323';\nimport {grandGarage,surGar} from './grandgarage.js?v=2612280323';"),
 ("const ailleurs=x=>surGolf(x)||","const ailleurs=x=>surGar(x)||surGolf(x)||"),
 ("const permisT=(x,z)=>surGolf(x)?false:","const permisT=(x,z)=>surGar(x)?grand_.permis(x,z):surGolf(x)?false:"),
 ("bloqueT=(x,z,m)=>surGolf(x)||","bloqueT=(x,z,m)=>surGar(x)||surGolf(x)||"),
 ("permisAuto:(x,z,tt)=>surMaRue(x)?","permisAuto:(x,z,tt)=>surGar(x)?grand_.permisAuto(x,z):surMaRue(x)?"),
 ("vite:x=>surTrail(x)?1.15:","vite:x=>surGar(x)?.42:surTrail(x)?1.15:"),
 ("const dedans_=()=>depan_.actif()||salles_.actif()||atelier_.actif();","const grand_=grandGarage({scene:scenes.dehors,defs,items,rue,OX:OX_,petit:matchMedia('(max-width:820px)').matches,rendu:R,niveau:()=>qual.niveau,patron:()=>bourse.estPatron()&&!enVisite,dire:(...a)=>dire(...a),clac:()=>pro.clac(),noircir,sauver:()=>sauver(),surRue:surMaRue,position:()=>persos.dehors.g.position,cap:()=>{const P=persos.dehors;return(P.yaw??P.cap)+tour},arret:()=>dep.arret(),aller:(x,z,c)=>allerDedans(x,z,c),placer:(x,z,c)=>{voyager(x,z,c)},auto:()=>char_.actif()?char_.objet():null,vitesse:()=>char_.vitesse(),dim:()=>char_.dim(),debarquer:()=>char_.debarquer(),monter:g=>char_.monter(g),creer:(c,x,z,r)=>{const g=creer(c,x,z,{mode:'dehors',r,s:1});choisir(null);return g},rendrePret:()=>rendrePret(),regarder:(r,o)=>{const v=o?.visible;if(o)o.visible=false;try{return regarder(R,scenes.dehors,r,{exclure:persos.dehors.g})}finally{if(o)o.visible=v}},options:(...a)=>monG.dans(...a),fermerOptions:()=>monG.horsDe(),chezNous:()=>({x:0,z:3,cx:1,cz:10.6,ccap:Math.PI/2}),son:q=>pro.sons?.[q]?.(),sonPorte:()=>{const b=pro.sons?.boucle('hydraulique');if(!b)return;b.vol(.28);setTimeout(()=>b.fin(),1500)}});\nconst dedans_=()=>depan_.actif()||salles_.actif()||atelier_.actif()||grand_.actif();"),
 ("else if(salles_.actif())salles_.camera(cam,persos.dehors.g.position)}","else if(salles_.actif())salles_.camera(cam,persos.dehors.g.position);else if(grand_.actif())grand_.camera(cam,persos.dehors.g.position)}"),
 ("salles_.salle()?.id!=='eglise'||depan_.actif()?[1.6,7,1.3]","salles_.salle()?.id!=='eglise'||depan_.actif()||grand_.actif()?[1.6,7,1.3]"),
 ("salles_.maj(dt,persos.dehors.g.position);jase_.maj();","salles_.maj(dt,persos.dehors.g.position);if(mode==='dehors')grand_.maj(dt,persos.dehors.g.position,!!(touches.a||touches.r||dep.pousse()));jase_.maj();"),
 ("acts=()=>marche&&mode==='dehors'&&surRoute(p.x)&&!enRoute","acts=()=>marche&&mode==='dehors'&&!enRoute&&grand_.ici(p)?grand_.actions(p):marche&&mode==='dehors'&&surRoute(p.x)&&!enRoute"),
 (".filter(g=>!g.userData.pret).concat(m==='dehors'&&prete_?",".filter(g=>!g.userData.pret&&!(m==='dehors'&&surGar(g.position.x)&&VEHICULES.has(g.userData.cle))).concat(m==='dehors'&&prete_?"),
 ("window.__j={rendreFin,","window.__j={grand:grand_,rendreFin,"),
])
t=open(D+'index.html',encoding='utf-8').read()
t=t.replace("import {quartier,surMaRue,DEPART,CHEZ} from","import {quartier,surMaRue,DEPART,CHEZ,OX as OX_} from",1)
a="{const b=document.createElement('button');b.id='bmongarage';"
assert t.count(a)==1
t=t.replace(a,"monG.aussi(c=>grand_.ints(c));\n"+a)
open(D+'index.html','w',encoding='utf-8').write(t)

/* Les armes, les balles, les flèches pis la vraie physique. Rien d’inventé dans les chiffres : poids, vitesse à la bouche pis coefficient balistique (G1) sont ceux qu’on lit d’ordinaire sur les boîtes ; juste les noms des armes sont à nous.
   La trajectoire se calcule pas à pas : gravité, freinage de l’air (table G1), vent, froid, altitude. */
export const GR=6.479891e-5,PI=Math.PI;/* un grain, en kilos */
const borne=(x,a,b)=>x<a?a:x>b?b:x;
/* la traînée G1 : [Mach, Cd] */
const G1=[[0,.2629],[.5,.2032],[.6,.2034],[.7,.2165],[.8,.2546],[.875,.3084],[.925,.3734],[.95,.4084],[1,.4805],[1.05,.5427],[1.1,.5883],[1.2,.6393],[1.3,.6589],[1.4,.6621],[1.5,.6573],[1.6,.6474],[1.8,.6210],[2,.5934],[2.2,.5694],[2.5,.5397],[3,.5133],[3.5,.5019],[4,.4998]];
export const cd1=m=>{for(let i=1;i<G1.length;i++)if(m<G1[i][0]){const a=G1[i-1],b=G1[i];return a[1]+(b[1]-a[1])*(m-a[0])/(b[0]-a[0])}return .5};
/* l’air : plus froid = plus dense = la balle freine plus */
export const air=(t=10,alt=300)=>({ro:101325*Math.pow(1-2.25577e-5*alt,5.25588)/(287.05*(t+273.15)),son:20.047*Math.sqrt(t+273.15)});
/* le freinage, en m/s² : balles par le coefficient balistique (lb/po² -> kg/m²), le reste par sa vraie forme */
export function freine(P,v,A){if(P.bc)return .5*A.ro*v*v*cd1(v/A.son)*(PI/4)/(P.bc*703.07);return .5*A.ro*v*v*P.cd*P.aire/P.kg}
/* fait avancer un projectile ; p {x,y,z,vx,vy,vz} */
export function avance(p,P,dt,A,vent){const rx=p.vx-(vent?.x||0),ry=p.vy,rz=p.vz-(vent?.z||0),v=Math.hypot(rx,ry,rz)||1e-6,a=freine(P,v,A)/v;p.vx-=rx*a*dt;p.vy-=(ry*a+9.80665)*dt;p.vz-=rz*a*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;return v}
/* la table d’une charge : chute, dérive au vent (16 km/h de côté), vitesse, énergie ; zéro = distance où la lunette est ajustée */
export function table(P,v0,zero=100,{t=10,alt=300,vent=4.47,hv=.04,D=[50,100,150,200,250,300,400]}={}){const A=air(t,alt),va=x=>{const p={x:0,y:-hv,z:0,vx:v0*Math.cos(x),vy:v0*Math.sin(x),vz:0},R=[];let k=0,T=0,ax=0,ay=-hv,az=0;const Q=[zero,...D].map((d,i)=>[d,i]).sort((a,b)=>a[0]-b[0]);while(k<Q.length&&T<4){ax=p.x;ay=p.y;az=p.z;avance(p,P,.0005,A,{x:0,z:vent});T+=.0005;while(k<Q.length&&p.x>=Q[k][0]){const f=(Q[k][0]-ax)/(p.x-ax||1);R[Q[k][1]]={d:Q[k][0],y:ay+(p.y-ay)*f,z:az+(p.z-az)*f,v:Math.hypot(p.vx,p.vy,p.vz),t:T};k++}if(p.vx<20)break}return R};
 let a=0,b=.06;for(let i=0;i<22;i++){const m=(a+b)/2,r=va(m)[0];if(r&&r.y>0)b=m;else a=m}const R=va((a+b)/2);return{angle:(a+b)/2,L:D.map((d,i)=>R[i+1]).filter(Boolean).map(r=>({d:r.d,chute:r.y*100,vent:r.z*100,v:r.v,j:.5*P.kg*r.v*r.v,t:r.t}))}}
const zeros={};export const angleZero=(cle,P,v0,zero)=>zeros[cle+zero]??(zeros[cle+zero]=table(P,v0,zero,{D:[zero]}).angle);
/* ---------- les sortes de balles ---------- ex : combien elle grossit, tient : poids gardé, traverse : facteur de pénétration, vmin : vitesse pour s’ouvrir */
export const BALLES={
 pm:{n:'Pointe molle',e:'🟤',ex:1.8,tient:.70,traverse:1,vmin:550,d:'Le bout de plomb à découvert s’écrase en champignon. La classique du chevreuil et de l’orignal : elle ouvre vite, elle tue bien, elle coûte pas cher. De très près, dans une grosse épaule, elle peut perdre du poids.'},
 pc:{n:'Pointe creuse',e:'⚪',ex:2.1,tient:.55,traverse:.78,vmin:480,d:'Le bout troué s’ouvre d’un coup sec. Parfaite pour le petit gibier et le coyote. Pas assez de pénétration pour un orignal.'},
 pp:{n:'Pointe polymère',e:'🔴',ex:1.9,tient:.65,traverse:.95,vmin:560,d:'Un petit bout de plastique dur fend l’air, donc elle garde sa vitesse et tombe moins vite de loin. En touchant, il rentre dans la balle et l’ouvre.'},
 co:{n:'Pointe collée (bonded)',e:'🟠',ex:1.75,tient:.92,traverse:1.22,vmin:560,d:'Le plomb est soudé à la chemise de cuivre : elle s’ouvre sans se défaire. La bonne pour l’orignal et l’ours, même à travers l’épaule.'},
 cu:{n:'Tout cuivre (sans plomb)',e:'🟡',ex:1.65,tient:.98,traverse:1.35,vmin:610,d:'Une seule pièce de cuivre qui s’ouvre en pétales. Elle garde presque tout son poids et traverse souvent. Pas de miettes de plomb dans la viande, pis rien pour empoisonner les aigles pis les corbeaux.'},
 ch:{n:'Blindée (bout dur)',e:'⚫',ex:1,tient:1,traverse:1.9,vmin:9e9,d:'Elle s’écrase pas : elle fait un petit trou et passe tout droit. L’animal se sauve et souffre. INTERDITE pour la chasse au Québec (bout dur non écrasant). Bonne juste pour la cible.'},
 pl:{n:'Plomb nu',e:'🔘',ex:1.35,tient:.95,traverse:1.05,vmin:240,d:'La vieille façon. Lente et lourde : elle fait son trou sans avoir besoin de vitesse.'},
 sl:{n:'Balle unique (slug)',e:'🟫',ex:1.35,tient:.92,traverse:.95,vmin:260,d:'Une grosse balle de plomb pour le fusil. Énorme coup de poing, mais elle tombe vite : passé 75 m, ça devient dur de bien placer.'},
 sb:{n:'Balle sabot',e:'🟪',ex:1.6,tient:.90,traverse:1.1,vmin:380,d:'Une balle plus petite dans une chemise de plastique qui lâche à la sortie. Avec un canon rayé, le fusil devient précis jusqu’à 150 m.'},
 gr:{n:'Grenaille',e:'⋮',ex:1.1,tient:1,traverse:.9,vmin:0,d:'Plein de petites billes qui s’étendent en nuage. Pour ce qui vole et ce qui court. Plus le numéro est petit, plus la bille est grosse.'},
 fl:{n:'Flèche',e:'➳',ex:1,tient:1,traverse:1,vmin:0,d:'Une flèche assomme pas : elle coupe. L’animal meurt au bout de son sang, donc il faut toucher les poumons, le foie ou le cœur.'}};
export const POINTES={
 cible:{n:'Pointe de tir',gr:100,larg:.9,lames:0,d:'Juste pour pratiquer. Elle coupe pas, donc jamais sur un animal.'},
 fixe:{n:'Lames fixes, 3 lames 1 1/8 po',gr:100,larg:2.9,lames:3,trav:1,d:'Rien qui bouge, rien qui brise. Elle traverse même un os mince. La sûre pour l’orignal et l’ours.'},
 trad:{n:'Deux lames à l’ancienne',gr:150,larg:2.9,lames:2,trav:1.25,d:'Elle pénètre le plus. Faite pour les arcs traditionnels, qui poussent moins fort. Faut l’affûter comme un rasoir.'},
 meca:{n:'Lames mécaniques, 2 po',gr:100,larg:5.1,lames:2,trav:.72,d:'Les lames s’ouvrent en touchant. Un gros trou, une grosse piste de sang, mais elle dépense plus d’énergie : il faut un arc ou une arbalète qui pousse fort.'},
 assom:{n:'Pointe à petit gibier',gr:125,larg:1.6,lames:0,assomme:1,d:'Un bout large et mou, avec des griffes qui l’empêchent de se perdre dans les feuilles. Pour le lièvre et la perdrix.'}};
/* ---------- les munitions : [balle, grains, pi/s, BC, à quoi ça sert] ---------- */
const M=(b,gr,pis,bc,pour,plus)=>({b,gr,kg:gr*GR,v:pis*.3048,pis,bc,pour,...plus});
export const CAL={
 '22lr':{n:'.22 LR',mm:5.6,son:138,rec:.3,prix:.15,L:[M('pc',36,1260,.125,'Lièvre, perdrix, écureuil jusqu’à 60 m'),M('pl',40,1050,.140,'Plus lente que le son, donc pas de claquement'),M('ch',40,1200,.130,'La cible')]},
 '22mag':{n:'.22 Magnum',mm:5.7,son:145,rec:.6,prix:.45,L:[M('pc',40,1875,.110,'Marmotte, renard, lièvre jusqu’à 110 m'),M('pp',30,2200,.095,'Marmotte et corneille')]},
 '17hmr':{n:'.17 HMR',mm:4.4,son:143,rec:.4,prix:.4,L:[M('pp',17,2550,.125,'Marmotte et corneille, jusqu’à 150 m')]},
 '223':{n:'.223 Rem',mm:5.7,son:158,rec:4,prix:1.1,L:[M('pp',55,3240,.255,'Coyote, marmotte, renard. Trop petit pour le chevreuil au Québec'),M('ch',55,3240,.243,'La cible'),M('pc',62,3020,.284,'Coyote et loup')]},
 '243':{n:'.243 Win',mm:6.2,son:160,rec:12,prix:1.9,L:[M('pm',100,2960,.356,'Chevreuil. Recule presque pas'),M('pp',95,3025,.379,'Chevreuil de plus loin'),M('pp',58,3750,.250,'Coyote et marmotte')]},
 '65cm':{n:'6,5 Creedmoor',mm:6.7,son:160,rec:17,prix:2.3,L:[M('pp',129,2820,.485,'Chevreuil et caribou, très précise de loin'),M('co',140,2700,.565,'Orignal bien placé'),M('cu',120,2925,.450,'Sans plomb')]},
 '270':{n:'.270 Win',mm:7,son:162,rec:24,prix:2.1,L:[M('pm',130,3060,.372,'Chevreuil, tir plat'),M('co',150,2850,.500,'Orignal et ours'),M('cu',130,3060,.459,'Sans plomb, traverse bien')]},
 '3030':{n:'.30-30 Win',mm:7.8,son:158,rec:15,prix:2,L:[M('pm',150,2390,.186,'Chevreuil dans le bois serré, jusqu’à 135 m'),M('pm',170,2200,.254,'Ours et orignal de proche')]},
 '303':{n:'.303 British',mm:7.9,son:160,rec:22,prix:2.4,L:[M('pm',180,2460,.370,'La carabine des grands-pères : chevreuil, orignal'),M('pm',150,2690,.319,'Chevreuil')]},
 '308':{n:'.308 Win',mm:7.8,son:162,rec:24,prix:2.1,L:[M('pm',150,2820,.314,'Chevreuil'),M('co',165,2700,.410,'Orignal, ours, chevreuil : la passe-partout'),M('pm',180,2620,.394,'Orignal'),M('cu',150,2820,.393,'Sans plomb'),M('ch',147,2800,.398,'La cible')]},
 '3006':{n:'.30-06 Springfield',mm:7.8,son:163,rec:28,prix:2.1,L:[M('pm',150,2910,.314,'Chevreuil'),M('co',165,2800,.447,'Tout au Québec'),M('co',180,2700,.480,'Orignal et ours'),M('pm',220,2410,.294,'Ours dans le bois serré'),M('cu',165,2800,.433,'Sans plomb')]},
 '7mag':{n:'7 mm Rem Mag',mm:7.2,son:165,rec:33,prix:2.9,L:[M('co',160,2950,.531,'Orignal de loin'),M('pp',140,3110,.485,'Chevreuil à travers un grand champ')]},
 '300wm':{n:'.300 Win Mag',mm:7.8,son:167,rec:38,prix:3.2,L:[M('co',180,2960,.507,'Orignal, même de loin. Ça cogne dans l’épaule'),M('cu',180,2960,.453,'Sans plomb'),M('pm',150,3290,.319,'Chevreuil de loin')]},
 '338':{n:'.338 Win Mag',mm:8.6,son:168,rec:46,prix:4.2,L:[M('co',225,2800,.550,'Gros orignal, gros ours'),M('co',250,2660,.473,'La plus lourde')]},
 '35rem':{n:'.35 Rem',mm:9.1,son:158,rec:18,prix:2.9,L:[M('pm',200,2080,.193,'Chevreuil et ours dans le bois serré')]},
 '4570':{n:'.45-70 Gov',mm:11.6,son:161,rec:38,prix:3.6,L:[M('pl',405,1330,.281,'Lente pis lourde. Couche un orignal à 90 m'),M('pc',300,1880,.289,'Ours et chevreuil'),M('pp',325,2050,.230,'La plus rapide des .45-70')]},
 '44mag':{n:'.44 Magnum (carabine)',mm:10.9,son:159,rec:14,prix:1.6,L:[M('pc',240,1760,.205,'Chevreuil et ours à moins de 90 m')]},
 '50pn':{n:'Poudre noire .50',mm:12.7,son:158,rec:28,prix:1.4,charge:22,L:[M('sb',250,1950,.210,'Chevreuil, ours et orignal jusqu’à 140 m'),M('pl',385,1450,.220,'Orignal de proche'),M('pl',177,1900,.070,'La balle ronde, comme en 1800 : bonne à 65 m')]}};
/* le fusil : balles uniques et grenaille ; n billes de d mm */
const BI=(num,d,oz,pis,mat,pour)=>{const ro=mat==='acier'?7850:mat==='bismuth'?9800:11100,kg=PI/6*(d/1000)**3*ro,n=Math.round(oz*.0283495/kg);return{b:'gr',num,d,oz,n,kg,v:pis*.3048,pis,mat,cd:.47,aire:PI/4*(d/1000)**2,pour,gr:kg/GR}};
export const FUS={
 12:{n:'Calibre 12',mm:18.5,son:156,rec:32,prix:1.6,L:[M('sl',438,1560,.075,'Balle unique : chevreuil, ours et orignal jusqu’à 75 m',{larg:18.5}),M('sb',300,2000,.200,'Balle sabot, canon rayé : jusqu’à 150 m',{larg:12.7}),BI('00',8.4,1.1,1325,'plomb','Chevrotine : chevreuil de très proche, 35 m gros maximum'),BI('4',3.3,1.5,1210,'plomb','Dindon, dans la tête et le cou'),BI('6',2.8,1.25,1330,'plomb','Lièvre et perdrix'),BI('7½',2.4,1.125,1250,'plomb','Perdrix et pigeons d’argile'),BI('BB',4.6,1.25,1450,'acier','Bernache (sans plomb, obligatoire)'),BI('2',3.8,1.25,1450,'acier','Canard (sans plomb, obligatoire)')]},
 20:{n:'Calibre 20',mm:15.6,son:154,rec:22,prix:1.4,L:[M('sl',328,1600,.065,'Balle unique : chevreuil jusqu’à 65 m',{larg:15.6}),BI('6',2.8,.875,1210,'plomb','Lièvre et perdrix'),BI('7½',2.4,.875,1210,'plomb','Perdrix'),BI('3',3.6,.875,1300,'acier','Canard (sans plomb)')]},
 410:{n:'Calibre .410',mm:10.4,son:151,rec:7,prix:1.3,L:[BI('6',2.8,.6875,1135,'plomb','Lièvre et perdrix, à moins de 22 m'),M('sl',87,1830,.040,'Petite balle unique',{larg:10.4})]}};
/* les flèches : la vitesse vient de l’énergie de l’arc, donc une flèche pesante part moins vite */
export const FLECHES={leg:{n:'Carbone légère',gr:300,d:'Vite et plate. Traverse moins.'},moy:{n:'Carbone moyenne',gr:375,d:'Le bon milieu, pour tout.'},lou:{n:'Carbone pesante',gr:475,d:'Moins vite, plus silencieuse, traverse plus. Pour l’orignal et l’ours.'},bois:{n:'Cèdre empennée',gr:460,d:'La flèche des arcs traditionnels.'}};
export const TRAITS={t20:{n:'Trait de carbone 20 po',gr:300,d:'Pour l’arbalète (40 cm au minimum au Québec).'},t22:{n:'Trait pesant 22 po',gr:380,d:'Plus silencieux, traverse plus.'}};
export function trait(arme,fl,po){const F=(arme.g==='arbalete'?TRAITS:FLECHES)[fl],P=POINTES[po],gr=F.gr+P.gr,kg=gr*GR,E=.5*arme.ref*GR*(arme.pis*.3048)**2,/* l’arc rend un peu mieux avec une flèche pesante */rend=1+.06*Math.log2(gr/arme.ref),v=Math.sqrt(2*E*rend/kg);return{b:'fl',gr,kg,v,pis:v/.3048,cd:2.1,aire:PI/4*.0076**2,pointe:po,fl,larg:P.larg*10}}
/* ---------- les armes ---------- g : genre ; moa : précision (minutes d’angle) ; cad : s entre deux coups ; mag : balles ; pds : kg ; zero : m ; loi : ce qu’on peut chasser avec, pour vrai */
const A=(g,n,cal,o)=>({g,n,cal,...o});
export const ARMES={
 r22:A('verrou','Écureuil .22','22lr',{moa:2.2,cad:1.3,mag:10,pds:2.6,zero:45,lun:[4,4],bois:'#7a4c2a',canon:.52,d:'La première carabine de tout le monde. Pas de recul, pas chère à tirer. Verrou.'}),
 r22s:A('semi','Tamia .22','22lr',{moa:2.6,cad:.25,mag:10,pds:2.3,zero:45,lun:[1,1],bois:'#5d3b22',canon:.47,d:'Semi-automatique : une balle par coup de détente.'}),
 r17:A('verrou','Libellule .17','17hmr',{moa:1.1,cad:1.3,mag:5,pds:2.9,zero:90,lun:[4,12],syn:'#2e3230',canon:.53,d:'Une petite balle qui file. Pour les corneilles et les marmottes de loin.'}),
 r223:A('verrou','Coyotte .223','223',{moa:.9,cad:1.2,mag:5,pds:3.1,zero:180,lun:[4,16],syn:'#6a6a52',canon:.56,d:'La carabine à coyote. Tir plat, pas de recul.'}),
 r243:A('verrou','Biche .243','243',{moa:1,cad:1.3,mag:4,pds:3.1,zero:180,lun:[3,9],bois:'#6b4326',canon:.56,d:'La plus douce pour le chevreuil. Celle des débutants.'}),
 r65:A('verrou','Nordet 6,5','65cm',{moa:.7,cad:1.2,mag:4,pds:3.2,zero:180,lun:[3,15],syn:'#3f463a',canon:.61,d:'La moderne : précise, douce, elle garde sa vitesse de loin.'}),
 r270:A('verrou','Grand-Brûlé .270','270',{moa:1,cad:1.3,mag:4,pds:3.3,zero:200,lun:[3,9],bois:'#5a3520',canon:.56,d:'Une balle rapide et plate. Chevreuil d’un bord à l’autre du champ.'}),
 r308:A('verrou','Laurentienne .308','308',{moa:.9,cad:1.2,mag:4,pds:3.2,zero:180,lun:[3,9],bois:'#74482a',canon:.56,d:'Si t’en veux juste une, c’est elle. Chevreuil, ours, orignal.'}),
 r3006:A('verrou','Vieux-Chêne .30-06','3006',{moa:1,cad:1.3,mag:4,pds:3.4,zero:180,lun:[3,9],bois:'#4f2f1b',canon:.56,d:'Un siècle d’orignaux dans le corps. Plus de choix de balles que n’importe quoi.'}),
 rsemi:A('semi','Huard .30-06 semi','3006',{moa:1.6,cad:.35,mag:4,pds:3.6,zero:135,lun:[2,7],bois:'#653e24',canon:.56,d:'Semi-automatique : un deuxième coup vite fait si l’orignal reste debout.'}),
 rpompe:A('pompe','Portage .270 à pompe','270',{moa:1.6,cad:.7,mag:4,pds:3.4,zero:135,lun:[2,7],bois:'#6a4226',canon:.56,d:'La glissière sous le canon : tu recharges sans quitter la lunette.'}),
 r7:A('verrou','Grand-Nord 7 mm','7mag',{moa:.8,cad:1.3,mag:3,pds:3.6,zero:200,lun:[4,14],syn:'#4b4f4c',inox:1,canon:.61,d:'Pour les grandes coupes. Porte loin, recule fort.'}),
 r300:A('verrou','Titan .300 Mag','300wm',{moa:.8,cad:1.4,mag:3,pds:3.7,zero:200,lun:[4,16],syn:'#32363a',inox:1,canon:.66,d:'La grosse longue portée. Ton épaule va s’en souvenir.'}),
 r338:A('verrou','Caribou .338','338',{moa:1,cad:1.5,mag:3,pds:3.9,zero:180,lun:[2,10],syn:'#53483a',inox:1,canon:.61,d:'Le marteau. Pour l’orignal et l’ours, trop pour le reste.'}),
 r3030:A('levier','Coureur-des-bois .30-30','3030',{moa:2.6,cad:.9,mag:6,pds:3.1,zero:90,lun:[1,1],bois:'#6d3f20',canon:.51,d:'Le levier des vieux films et de nos vieux camps. Courte, légère, faite pour le bois serré.'}),
 r35:A('levier','Sagamité .35','35rem',{moa:2.4,cad:.9,mag:6,pds:3.2,zero:90,lun:[1,4],bois:'#5a321a',canon:.51,d:'Une grosse balle lente qui perce les branchailles un peu mieux.'}),
 r44:A('levier','Trappeur .44','44mag',{moa:3,cad:.8,mag:8,pds:2.8,zero:70,lun:[1,1],bois:'#7a4a28',canon:.41,d:'Toute petite, huit coups. Bonne dans l’affût et contre un ours trop proche.'}),
 r4570:A('levier','Bison .45-70','4570',{moa:2.2,cad:1,mag:4,pds:3.3,zero:90,lun:[1,4],bois:'#54301a',inox:1,canon:.47,d:'La balle grosse comme un pouce. Elle tombe vite, elle cogne en malade.'}),
 r303:A('verrou','Souvenir .303','303',{moa:2.4,cad:1.1,mag:10,pds:4,zero:90,lun:[1,1],bois:'#5b3a20',canon:.61,d:'La vieille carabine militaire coupée pour la chasse. Y en a une dans chaque sous-sol.'}),
 rsimple:A('simple','Solitaire .308','308',{moa:1.3,cad:3.2,mag:1,pds:2.9,zero:135,lun:[3,9],bois:'#7b5230',canon:.56,d:'Un seul coup. Tu apprends à attendre le bon moment.'}),
 pn:A('poudre','Voyageur poudre noire','50pn',{moa:1.6,cad:24,mag:1,pds:3.5,zero:90,lun:[3,9],syn:'#4a4d44',canon:.66,d:'Tu verses la poudre, tu pousses la balle, tu mets l’amorce. Un coup, pis une demi-minute à recharger. La fumée cache tout.'}),
 pnv:A('poudre','Silex 1759','50pn',{moa:4,cad:32,mag:1,pds:3.9,zero:55,lun:[1,1],bois:'#60391d',canon:.86,silex:1,d:'Comme au temps de la Nouvelle-France. Le silex, l’étincelle, une demi-seconde d’attente… pis BOUM. Quand il pleut, ça rate.'}),
 f12p:A('pompe','Bûcheron 12 à pompe',12,{moa:4.5,cad:.65,mag:4,pds:3.2,zero:45,lun:[1,1],syn:'#23262a',canon:.66,fus:1,ch:40,d:'Le couteau suisse : perdrix le matin, chevreuil l’après-midi. Change juste la cartouche.'}),
 f12s:A('semi','Bernache 12 semi',12,{moa:4.5,cad:.3,mag:3,pds:3.3,zero:45,lun:[1,1],syn:'#5d5b43',canon:.71,fus:1,ch:46,d:'Pour la sauvagine : trois coups vites, étrangleur serré.'}),
 f12r:A('verrou','Rayé 12',12,{moa:1.8,cad:1.4,mag:2,pds:3.5,zero:90,lun:[3,9],syn:'#3a3d39',canon:.56,fus:1,ch:20,raye:1,d:'Canon rayé et lunette : avec la balle sabot, un fusil qui tire comme une carabine.'}),
 f20:A('double','Perdrix 20 superposé',20,{moa:5,cad:.25,mag:2,pds:2.8,zero:35,lun:[1,1],bois:'#7d4a26',canon:.66,fus:1,ch:42,d:'Deux canons l’un sur l’autre. Léger, vif, pour la perdrix qui part en fou.'}),
 f20j:A('double','Mémère 20 juxtaposé',20,{moa:5.5,cad:.25,mag:2,pds:2.9,zero:35,lun:[1,1],bois:'#623819',canon:.66,fus:1,ch:38,cote:1,d:'Deux canons côte à côte, comme dans le temps.'}),
 f410:A('simple','P’tit Louis .410',410,{moa:6,cad:2.6,mag:1,pds:2.2,zero:25,lun:[1,1],bois:'#744726',canon:.61,fus:1,ch:48,d:'Le fusil à un coup pour apprendre. Presque pas de recul.'}),
 along:A('arc','Bois-Long 45 lb','fl',{lb:45,ref:500,pis:165,moa:14,cad:3.2,pds:.6,zero:15,trad:1,bois:'#b98a52',al:1.68,d:'Un bout de bois et une corde. Pas de mire, pas de poulie. À 15 m, pas plus.'}),
 arec:A('arc','Outarde recourbé 50 lb','fl',{lb:50,ref:450,pis:188,moa:11,cad:3,pds:1.1,zero:18,trad:1,bois:'#6b3b1e',al:1.52,d:'Les bouts recourbés donnent plus de vitesse. Le plus beau des arcs.'}),
 acomp:A('arc','Faucon à poulies 60 lb','fl',{lb:60,ref:400,pis:285,moa:4,cad:3.4,pds:1.8,zero:20,poulie:1,det:.80,syn:'#4a5140',al:.84,pins:[20,30,40],d:'Les poulies prennent 80 % du poids une fois l’arc ouvert : tu peux attendre que l’animal se tourne.'}),
 acompr:A('arc','Pygargue à poulies 70 lb','fl',{lb:70,ref:400,pis:318,moa:3,cad:3.6,pds:2,zero:20,poulie:1,det:.85,syn:'#2b2d30',al:.79,pins:[20,30,40,50],d:'Le plus fort des arcs. Traverse un orignal si tu places bien.'}),
 xrec:A('arbalete','Portneuf recourbée 175 lb','fl',{lb:175,ref:400,pis:330,moa:3.4,cad:11,pds:2.9,zero:27,lun:[2,2],bois:'#6d4526',al:.95,d:'Simple, solide, la corde se change dans le bois.'}),
 xcomp:A('arbalete','Lynx à poulies 185 lb','fl',{lb:185,ref:400,pis:390,moa:2.4,cad:12,pds:3.4,zero:27,lun:[2,5],poulie:1,syn:'#3c4238',al:.62,d:'Vite et compacte. Bonne dans l’affût.'}),
 xinv:A('arbalete','Carcajou inversée 200 lb','fl',{lb:200,ref:400,pis:440,moa:1.8,cad:13,pds:3.2,zero:27,lun:[2,8],poulie:1,inv:1,syn:'#25282b',al:.34,d:'Les branches à l’envers : étroite comme une carabine. La plus rapide.'}),
 air:A('air','Mésange .177','22lr',{airc:1,moa:2.6,cad:2.2,mag:1,pds:2.8,zero:23,lun:[4,4],bois:'#7d5531',canon:.45,d:'Air comprimé, 1 000 pi/s. Presque silencieuse. Pour l’écureuil et la perdrix, à 25 m.'})};
export const PLOMB_AIR=M('pl',8,1000,.021,'Petit gibier à 25 m, dans la tête');
export const GENRES={verrou:'Carabine à verrou',semi:'Semi-automatique',levier:'À levier',pompe:'À pompe',simple:'À un coup',poudre:'Poudre noire',double:'Deux canons',arc:'Arc',arbalete:'Arbalète',air:'Air comprimé'};
export const genreDe=a=>a.fus?(a.g==='double'?'Fusil à deux canons':a.g==='pompe'?'Fusil à pompe':a.g==='semi'?'Fusil semi-automatique':a.g==='verrou'?'Fusil à canon rayé':'Fusil à un coup'):GENRES[a.g];
export const FAMILLES=[['Petites carabines',['r22','r22s','r17','air']],['Carabines',['r223','r243','r65','r270','r308','r3006','rsemi','rpompe','rsimple','r7','r300','r338','r303']],['À levier',['r3030','r35','r44','r4570']],['Fusils',['f12p','f12s','f12r','f20','f20j','f410']],['Poudre noire',['pn','pnv']],['Arcs',['along','arec','acomp','acompr']],['Arbalètes',['xrec','xcomp','xinv']]];
export const muns=a=>a.airc?[PLOMB_AIR]:a.fus?FUS[a.cal].L:a.cal==='fl'?null:CAL[a.cal].L;
export const calDe=a=>a.airc?{n:'.177',mm:4.5,son:97,rec:.2,prix:.03}:a.fus?FUS[a.cal]:a.cal==='fl'?{n:a.g==='arc'?'Flèches':'Traits',mm:7.6,son:a.g==='arc'?(a.trad?68:76):88,rec:.5,prix:12}:CAL[a.cal];
/* ce que la vraie loi demande (Québec) pour chaque gros gibier ; rend null si c’est correct, sinon la raison */
export function permise(a,m,esp){const gros={orignal:1,orignale:1,cerf:1,biche:1,ours:1}[esp],c=calDe(a),fl=a.cal==='fl';if(m?.b==='ch')return'Balle à bout dur : interdite pour la chasse';
 if(esp==='dindon'){if(fl)return null;if(!a.fus)return'Au dindon, pas de carabine : fusil, arc ou arbalète';if(m.b!=='gr'||!['4','5','6','7'].includes(m.num))return'Au dindon : grenaille numéro 4 à 7';return null}
 if(esp==='bernache'||esp==='malard'||esp==='cane'){if(fl)return null;if(!a.fus)return'Aux oiseaux d’eau, pas de carabine';if(m.b==='gr'&&m.mat==='plomb')return'Aux oiseaux d’eau : grenaille sans plomb obligatoire';return null}
 if(gros){if(a.airc||['22lr','22mag','17hmr'].includes(a.cal)&&!a.fus)return'Trop petit pour le gros gibier : interdit';if(fl){if(m&&POINTES[m.pointe].lames===0)return'Il faut une pointe qui coupe, 22 mm (7/8 po) de large';if(a.g==='arc'&&a.lb<40)return'Arc trop faible (40 lb au minimum)';if(a.g==='arbalete'&&a.lb<120)return'Arbalète trop faible (120 lb au minimum)';return null}
  const or=esp.startsWith('orignal');if(a.fus){if(![10,12,...(or?[]:[16,20])].includes(a.cal))return or?'À l’orignal : calibre 10 ou 12, à balle':'Fusil trop petit';if(m.b==='gr'&&(or||m.d<7.6))return or?'À l’orignal : balle seulement':'Chevrotine de 7,6 mm ou plus, ou une balle';return null}
  if(a.g==='poudre')return null;if(c.mm<6)return'Il faut au moins 6 mm (.243) à percussion centrale';return null}
 if(fl)return null;return null}

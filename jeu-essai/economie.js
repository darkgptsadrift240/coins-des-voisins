/* TOUT l’argent du jeu, sur UNE seule liste : ce que chaque affaire donne, pis ce que chaque affaire coûte.
   Le but de Fred : à peu près 35 heures pour passer le jeu, 50 à 55 heures pour tout avoir. Donc une bonne heure de jeu ramasse autour de 100 boulons, peu importe ce que t’aimes faire.
   Les jeux comptent leurs propres points (des points de drift, des dommages, des trous au golf) ; ici, on les change en boulons.
   c : chaque point vaut tant ; r : pour les gros scores qui varient ben gros, la racine carrée fois r (dix fois plus de points = trois fois plus de boulons) ; m : jamais plus que ça d’un coup.
   v : un résultat ordinaire, t : les minutes que ça prend (chargement pis retour compris). Ça sert à la page « tu fais ça, ça te donne ça » pis au calcul des heures. */
export const DEPART=50;
export const GAINS={
 /* ---- les jobs, pis ce qui se fait n’importe quand ---- */
 neige:{i:'❄️',n:'Déneiger, ou ramasser les feuilles',r:.075,m:10,v:3600,t:3,g:'job',ou:'☰ Plus → ❄️ Déneiger'},
 poutine:{i:'🍟',n:'Livrer de la poutine',c:.030,m:18,v:210,t:3.5,g:'job',ou:'☰ Plus → 💵 Gagner sa vie'},
 tow:{i:'🚛',n:'Aller chercher un char en panne',c:.022,m:18,v:420,t:5.5,g:'job',ou:'☰ Plus → 💵 Gagner sa vie'},
 bois:{i:'🪵',n:'Livrer du bois de chauffage',c:.020,m:18,v:520,t:6,g:'job',ou:'☰ Plus → 💵 Gagner sa vie'},
 scrap:{i:'⚖️',n:'Vendre de la ferraille',c:.022,m:18,v:330,t:4.5,g:'job',ou:'☰ Plus → 💵 Gagner sa vie'},
 voyages:{i:'📦',n:'Livrer de quoi pour la fête, dans le bois',c:.0625,m:30,v:280,t:9,g:'job',ou:'☰ Plus → 🔥 La réunion de 4x4'},
 sauvetage:{i:'🆘',n:'Sortir quelqu’un du trou',c:.0334,m:20,v:330,t:6,g:'job',ou:'quand quelqu’un appelle à l’aide'},
 jardin:{i:'🥕',n:'Vendre ses légumes pis ses œufs',c:.055,v:110,t:3.5,g:'job',ou:'ton jardin, ta serre, ton poulailler'},
 cabane:{i:'🍁',n:'Faire du sirop',c:.050,v:140,t:4,g:'job',ou:'GPS → 🍁 Cabane à sucre'},
 ferraille:{i:'♻️',n:'Porter le vieux stock au Dépôt',c:.34,v:12,t:3,g:'job',ou:'ramasse ça aux garages, porte ça à la cour à scrap'},
 mecano:{i:'🔧',n:'Serrer ses boulons soi-même',c:.050,v:50,t:1.5,g:'job',ou:'ton garage, quand tu poses une pièce'},
 /* ---- en char ---- */
 drift:{i:'💨',n:'Le défi de drift, sur le lac ou dans la cour',r:.045,m:11,v:7000,t:2.2,g:'char',ou:'☰ Plus → 🧊 Drift sur le lac'},
 bacs:{i:'🗑️',n:'Le défi des bacs',c:.040,v:70,t:2,g:'char',ou:'☰ Plus → 🗑️ Le défi des bacs'},
 circuit:{i:'🏁',n:'Une course sur une piste',c:.0078,m:30,v:1150,t:5.5,g:'char',ou:'☰ Plus → 🏁 Pistes de course'},
 pistedrift:{i:'💨',n:'Drift ou tandem sur une piste',r:.13,m:12,v:1700,t:3,g:'char',ou:'☰ Plus → 🏁 Pistes de course'},
 permis:{i:'🎓',n:'Une médaille de permis',c:.050,v:150,t:5,g:'une',fois:36,ou:'☰ Plus → 🏁 Pistes de course'},
 rallye:{i:'🌲',n:'Une spéciale de rallye',c:.0115,m:14,v:520,t:4,g:'char',ou:'au village'},
 derby:{i:'💥',n:'Un derby',c:.0125,m:14,v:520,t:4,g:'char',ou:'au village'},
 /* ---- dehors, à pied pis sur l’eau ---- */
 kayak:{i:'🛶',n:'Descendre la rivière en kayak',c:.011,m:16,v:950,t:6,g:'dehors',ou:'☰ Plus → 🛶 Kayak sur la rivière'},
 riviere:{i:'🏞️',n:'La grande descente, jusqu’aux chutes',c:.14,m:20,v:110,t:9,g:'dehors',ou:'☰ Plus → 🔥 Party au bord de l’eau'},
 peche:{i:'🎣',n:'Pogner un poisson',c:.018,m:20,v:190,t:2.2,g:'dehors',ou:'au bord de l’eau, ou à ton p’tit camp'},
 roches:{i:'🪨',n:'Trouver une roche ou un fossile pour Pierrot',c:.060,v:90,t:3.2,g:'dehors',ou:'☰ Plus → 🪨 Mes roches pis mes fossiles'},
 nature:{i:'🌿',n:'Trouver une bête ou une plante pour ton carnet de nature',c:1,m:14,v:4.5,t:3.1,g:'dehors',ou:'dehors, à pied : marche doucement, pis cherche les p’tits « ? »'},
 tresors:{i:'🥾',n:'Ramasser ce que tes roues déterrent',c:1,m:40,v:1.7,t:1.3,g:'dehors',ou:'la bouette : fais spinner tes roues, pis débarque'},
 film:{i:'🎞️',n:'La pire niaiserie du jour, votée au film',c:1,m:8,v:6,t:3,g:'jour',ou:'un feu de camp, le soir'},
 tir:{i:'🪢',n:'Un tir au câble de trucks',c:1,m:8,v:4.5,t:2.4,g:'char',ou:'☰ Plus → 🪢 Tir au câble de trucks'},
 aventure:{i:'🏕️',n:'L’aventure, jusqu’au camp du bout (la première fois)',c:1,m:200,v:60,t:40,g:'job',ou:'☰ Plus → 🏕️ L’aventure'},
 epave:{i:'🔧',n:'Démonter une épave dans le bois',c:6,m:6,v:1,t:3.3,g:'job',ou:'les vieux chars rouillés le long des trails'},
 trousem:{i:'🟤',n:'Le trou de la semaine (une fois par semaine)',c:1,m:40,v:5.7,t:3,g:'jour',ou:'☰ Plus → 🏆 Les défis de la semaine'},
 defisem:{i:'🏆',n:'La course, le golf ou le kayak de la semaine (la première fois)',c:1,m:25,v:25,t:12,g:'jour',ou:'☰ Plus → 🏆 Les défis de la semaine'},
 lousse:{i:'📦',n:'Livrer du stock lousse, sans sangles',c:1,m:30,v:13,t:7.5,g:'job',ou:'☰ Plus → 📦 Livrer du stock lousse'},
 trail:{i:'🛻',n:'Un passage tough dans la trail',c:.050,v:150,t:4.5,g:'dehors',ou:'☰ Plus → 🛞 L’off-road'},
 skate:{i:'🛹',n:'Un run de skate',c:.034,m:14,v:95,t:2,g:'dehors',ou:'☰ Plus → 🛹 Le Hangar'},
 /* ---- les jeux ---- */
 golf:{i:'⛳',n:'Neuf trous de golf',c:.075,v:260,t:13,g:'jeux',ou:'☰ Plus → ⛳ Golf du Boisé'},
 sports:{i:'🏀',n:'Basket, baseball, tennis, soccer…',c:.032,m:12,v:95,t:1.8,g:'jeux',ou:'les parcs du village'},
 patinoire:{i:'🏒',n:'Une game de hockey',c:.11,v:75,t:5,g:'jeux',ou:'GPS → ⛸️ Patinoire, l’hiver'},
 kermesse:{i:'🎯',n:'Poches, cloche, dards',c:.080,m:9,v:38,t:1.8,g:'jeux',ou:'☰ Plus → 🔥 Party au bord de l’eau'},
 epluchette:{i:'🌽',n:'L’épluchette contre Ginette',c:.050,v:50,t:1.5,g:'jeux',ou:'☰ Plus → 🔥 Party au bord de l’eau'},
 echecs:{i:'♟️',n:'Gagner aux échecs',c:.060,m:45,v:300,t:11,g:'jeux',ou:'la table d’échecs'},
 tripes:{i:'🛷',n:'Glisser sur les tripes',c:.085,v:12,t:.8,g:'jeux',ou:'GPS → 🛟 Glissades Deux-Bosses, l’hiver'},
 /* ---- une fois, ou une fois par jour ---- */
 defijour:{i:'🎯',n:'Le défi du jour',c:.050,m:15,v:200,t:6,g:'jour',ou:'☰ Plus → 🎯 Défi du jour'},
 reunion:{i:'🚗',n:'Montrer son char aux autres',c:.060,m:12,v:150,t:3,g:'jour',ou:'☰ Plus → 🔥 La réunion de 4x4'},
 histoire:{adm:1,i:'📖',n:'Un chapitre de l’histoire',c:.050,v:900,t:28,g:'une',fois:7,ou:'☰ Plus → ✉️ L’histoire de mon oncle Réal'},
 livret:{i:'🎖️',n:'Un chapitre du livret',c:.060,v:500,t:55,g:'une',fois:10,ou:'☰ Plus → 📖 Livret du pilote'},
 granges:{i:'🏚️',n:'Un trésor de grange',c:.080,v:250,t:16,g:'une',fois:5,ou:'les vieilles granges, loin dans le bois'},
 trous:{i:'🟤',n:'Passer dans ses premiers trous de bouette',c:.050,v:150,t:20,g:'une',fois:8,ou:'la trail, dans la bouette'},
 sentier:{i:'🦫',n:'Les sculptures du sentier',c:.15,v:12,t:3,g:'une',fois:5,ou:'GPS → 🥾 Sentier du Relais'},
 pagenature:{i:'📒',n:'Une page pleine dans ton carnet de nature',c:1,v:25,t:15,g:'une',fois:9,ou:'☰ Plus → 📒 Mon carnet de nature'},
 premier:{i:'🟤',n:'Ton baptême',c:.050,v:200,t:2,g:'une',fois:1},
 /* ---- les p’tits gestes : ça paye pas gros, mais ça paye ---- */
 geste:{i:'😇',n:'Aider le monde : un lift, un chum à sortir, laisser passer un piéton',c:.040,v:20,t:1,g:'geste'},
 lift:{i:'👍',n:'Donner un lift',c:.16,v:25,t:3,g:'geste'},noyade:{i:'🏊',n:'Revenir de loin',c:.10,v:8,t:1,g:'geste'}};
/* ce qu’une affaire coûte : les vieux prix fois ça. Un plein d’essence : 4 boulons. Un café : 1. Un char modifié au complet : autour de 1 000 */
export const COUTS={manger:.2,gaz:.1,pieces:.012,look:.02,terrain:.1,camp:.1,/* les 33 meubles : à peu près 520 boulons en tout */meuble:.0127};
export const PETITS={tip:2,lampion:1,pompe:5,police:3,gages:[5,15,40],encan:.02};
/* des points de jeu en boulons, avec les miettes (une moitié de boulon se garde pour la prochaine fois) */
export function valeur(q,n){if(!(n>0))return 0;const g=GAINS[q];let v=g?(g.r?Math.sqrt(n)*g.r:n*(g.c??.05)):n*.05;if(g?.m)v=Math.min(g.m,v);return v}
/* une étiquette : le vieux prix, la sorte d’affaire → des boulons ronds, au moins 1 */
export const etiquette=(n,q='manger')=>n>0?Math.max(1,Math.round(n*(COUTS[q]??.1))):0;
/* ce qu’une affaire ordinaire donne, pis à l’heure */
export const typique=q=>{const g=GAINS[q];return g?Math.max(1,Math.round(valeur(q,g.v))):0},alheure=q=>{const g=GAINS[q];return g?valeur(q,g.v)/g.t*60:0};
/* où l’argent s’en va : pour le relevé de la Caisse */
export const SORTIES={meubles:['🛋️','Les meubles de ta maison'],depanneur:['🏪','Le dépanneur'],epicerie:['🛒','Les magasins du village'],resto:['🍟','Le service à l’auto'],gaz:['⛽','Le gaz'],piece:['🏎️','Les pièces de tes chars'],look:['🎨','Le look de tes chars'],grange:['🔧','Ta minoune'],camp:['🏕️','Ton p’tit camp'],terrain:['🏡','Ton terrain pis ton chalet'],encan:['🔨','L’encan'],gage:['🌙','Les gageures'],tip:['💵','Le pot à tip'],lampion:['🕯️','Les lampions'],police:['🚓','Les contraventions'],pompe:['🚒','La facture de la pompe'],helico:['🚁','L’hélico de secours'],autre:['🧾','Autre']};
/* l’argent qui rentre sans être une job : revendre, se faire rembourser… */
export const ENTREES={revente:['💰','L’encan : revendu'],gage:['🌙','Les gageures gagnées'],interet:['🏦','Les intérêts de la Caisse'],bouette:['🛻','Dans la bouette'],depart:['🎁','Pour partir'],rembourse:['🚗','Des chars retirés'],tip:['💵','Le pot à tip']};

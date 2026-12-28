/* Les vrais télescopes : diamètre et longueur focale en millimètres, oculaires vendus avec, façon de pointer.
   Chiffres des fabricants et des marchands, relevés le 28 décembre 2026. Les noms servent juste à reconnaître l’appareil ; aucun lien avec les compagnies.
   Prix : vus chez David Astro (Canada) ce jour-là, en dollars canadiens. Ils bougent tout le temps. */
/* [code, nom, D, F, sorte, façon de pointer, oculaires, prix] · main : à la main ; pousse : l’application te guide, tu pousses ; auto : il se rend tout seul ; photo : pas d’œil, l’image va au téléphone */
const M=[
 ['Les classiques, par leurs chiffres',[
  ['60x700','60/700',60,700,'lunette','main',[20,10]],['60x900','60/900',60,900,'lunette','main',[20,10]],['70x400','70/400 (de voyage)',70,400,'lunette','main',[20,10]],['70x700','70/700',70,700,'lunette','main',[20,10]],['70x900','70/900',70,900,'lunette','main',[20,10]],['76x300','76/300 (de table)',76,300,'miroir','main',[20,10]],['76x700','76/700',76,700,'miroir','main',[20,10]],['80x900','80/900',80,900,'lunette','main',[20,10]],['90x900','90/900',90,900,'lunette','main',[20,10]],['100x500','100/500',100,500,'lunette','main',[20,10]],['102x660','102/660',102,660,'lunette','main',[25,10]],['114x500','114/500',114,500,'miroir','main',[20,10]],['114x900','114/900',114,900,'miroir','main',[20,10]],['130x650','130/650',130,650,'miroir','main',[25,10]],['130x900','130/900',130,900,'miroir','main',[25,10]],['150x750','150/750',150,750,'miroir','main',[25,10]],['200x1200','200/1200',203,1200,'miroir','main',[25,10]]]],
 ['Faciles, à la main',[
  ['ses114','Explore Scientific Sidara Nano 114',114,500,'miroir','main',[25,10],280],['am70','Celestron AstroMaster 70AZ',70,900,'lunette','main',[20,10]],['am130','Celestron AstroMaster 130EQ',130,650,'miroir','main',[20,10]],['h130','Sky-Watcher Heritage 130P',130,650,'miroir','main',[25,10]],['h150','Sky-Watcher Heritage 150P',150,750,'miroir','main',[25,10],490],['sk102','Sky-Watcher Skymax 102',102,1300,'compact','main',[25,10]],['sk127','Sky-Watcher Skymax 127',127,1500,'compact','main',[25,10]],['c150','Sky-Watcher Classic 150P',153,1200,'miroir','main',[25,10]],['c200','Sky-Watcher Classic 200P',203,1200,'miroir','main',[25,10]],['ad8','Apertura AD8',203,1200,'miroir','main',[30,9]],['c250','Sky-Watcher Classic 250P',254,1200,'miroir','main',[25,10]]]],
 ['Le téléphone te guide, tu pousses',[
  ['ss114','Celestron StarSense LT 114AZ',114,1000,'miroir','pousse',[25,10]],['ss102','Celestron StarSense DX 102AZ',102,660,'lunette','pousse',[25,10]],['ss130','Celestron StarSense DX 130AZ',130,650,'miroir','pousse',[25,10],695],['ss150','Celestron StarSense Dobson 150 mm',150,750,'miroir','pousse',[25,10]],['ss8','Celestron StarSense Dobson 8 po',203,1200,'miroir','pousse',[25],1222],['ss10','Celestron StarSense Dobson 10 po',254,1200,'miroir','pousse',[25]]]],
 ['Il se rend tout seul',[
  ['v130','Sky-Watcher Virtuoso GTi 130P',130,650,'miroir','auto',[25,10]],['v150','Sky-Watcher Virtuoso GTi 150P',150,750,'miroir','auto',[25,10],760],['n4','Celestron NexStar 4SE',102,1325,'compact','auto',[25]],['n5','Celestron NexStar 5SE',125,1250,'compact','auto',[25]],['n6','Celestron NexStar 6SE',150,1500,'compact','auto',[25],1667],['n8','Celestron NexStar 8SE',203,2032,'compact','auto',[25]],['f200','Sky-Watcher Flextube 200P SynScan',203,1200,'miroir','auto',[25,10],2260]]],
 ['Sans oculaire : les photos sur le téléphone',[
  ['dw3','DwarfLab Dwarf 3',35,150,'photo','photo',[],679],['s30p','ZWO Seestar S30 Plus',30,160,'photo','photo',[]],['s30pro','ZWO Seestar S30 Pro',30,160,'photo','photo',[]],['s50','ZWO Seestar S50',50,250,'photo','photo',[]],['s50pro','ZWO Seestar S50 Pro',50,260,'photo','photo',[]]]]];
export const GROUPES=M.map(([g,L])=>[g,L.map(([id,n,D,F,t,p,o,prix])=>({id,n,D,F,t,p,o,prix}))]);
export const MODELES=GROUPES.flatMap(g=>g[1]);
export const VU='28 décembre 2026';
const CLE='ciel_tele',lire=()=>{try{const v=JSON.parse(localStorage.getItem(CLE));return v&&typeof v==='object'?v:{}}catch(e){return{}}};
const entre=(v,a,b)=>Math.max(a,Math.min(b,+v||0));
/* ce que j’ai choisi : un modèle, ou mes chiffres à moi ; mes oculaires pis ma Barlow par-dessus */
export function mien(){const s=lire();let m=null;if(s.id==='moi'&&s.D&&s.F)m={id:'moi',n:'Le mien, '+s.D+'/'+s.F,D:entre(s.D,20,1000),F:entre(s.F,50,6000),t:'miroir',p:s.p||'main',o:[20,10]};else m=MODELES.find(q=>q.id===s.id)||null;if(!m)return null;const o=Array.isArray(s.o)&&s.o.length?s.o.map(v=>entre(v,2,60)).slice(0,6):m.o;return{...m,o,b:!!s.b}}
export const choisir=x=>{try{localStorage.setItem(CLE,JSON.stringify(x?{...x}:{}))}catch(e){}},choixBrut=lire;
/* chaque oculaire : combien ça grossit, le champ qu’on voit, si c’est trop */
export function oculaires(m){if(!m||m.p==='photo')return[];const L=[];for(const o of m.o)L.push([o,1]);if(m.b)for(const o of m.o)L.push([o,2]);return L.map(([o,b])=>{const g=m.F*b/o;return{mm:o,b,g,champ:50/g,trop:g>2*m.D,n:o+' mm'+(b>1?' + Barlow':'')}}).sort((a,b)=>a.g-b.g)}
/* le meilleur pour les planètes : le plus fort sans dépasser ce que la lentille peut donner */
export const fort=m=>{const L=oculaires(m).filter(o=>!o.trop);return L.at(-1)||oculaires(m)[0]||null},faible=m=>oculaires(m)[0]||null;
export const limite=D=>2.7+5*Math.log10(D);/* la magnitude de la plus faible étoile, sous un ciel noir */
export const finesse=D=>116/D;/* le plus petit détail, en secondes d’arc */

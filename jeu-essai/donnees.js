/* La carte de Sainte-Brigitte-de-Laval, chargée une seule fois pour tout le monde (la route, la p’tite carte, le GPS).
   Rues et lieux © les contributeurs d’OpenStreetMap (ODbL) ; bâtisses Microsoft (ODbL) ; relief, arbres et photos aériennes : gouvernement du Québec (CC BY 4.0). */
let pret=null;const d=p=>p.map(([x,z])=>[x/10,z/10]);
export const carteDonnees=()=>pret||(pret=fetch('q/carte2.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(D=>{for(const r of D.rues)r.p=d(r.p);for(const r of D.sentiers)r.p=d(r.p);for(const r of D.ruisseaux)r.p=d(r.p);for(const r of D.places)r.p=d(r.p);D.lacs=(D.lacs||[]).map(l=>l.map(d));D.lignes=D.lignes.map(d);D.ht=(D.ht||[]).map(d);D.ronds=d(D.ronds||[]);D.eau=D.eau.map(d);return D}).catch(e=>{pret=null;throw e}));

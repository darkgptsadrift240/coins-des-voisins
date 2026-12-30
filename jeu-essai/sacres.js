/* Les sacres : oui ou non. Le texte est écrit avec ; quand y a des p’tits, on les ôte, pis la phrase se tient pareil. */
const CLE='chezmoi_sacres';/* 1 : oui, 2 : des bips, 0 : non */let v_=1;try{const q=localStorage.getItem(CLE);if(q!==null&&/^[012]$/.test(q))v_=+q}catch(e){}
const GROS=/tabarnak|crisses?|osties?|calvaire|câlisse/gi;
const R=[[/c’t’ostie de /g,'c’te '],[/ostie de niaiseux/g,'maudit niaiseux'],[/Ah ben crisse\./g,'Maudit.'],[/Crisse, ([a-zà-ÿ])/g,(_,a)=>a.toUpperCase()],[/, (?:le |la )?(?:crisse|calvaire|tabarnak|ostie)(?= ?[!?.…])/gi,''],[/tabarnak/g,'tabarnouche'],[/TABARNAK/g,'TABARNOUCHE'],[/crisses?/gi,'mautadit'],[/osties?/gi,'mautadit'],[/calvaire/gi,'calvince'],[/câlisse/gi,'câline']];
export const sacres={get v(){return v_},mettre(v){v_=v;try{localStorage.setItem(CLE,String(v))}catch(e){}},suivant(){this.mettre({1:2,2:0,0:1}[v_])},nom:()=>['😇 Sacres : non, y a des p’tits','🤬 Sacres : oui','📢 Sacres : des bips'][v_]};
export const adoucir=t=>{if(v_===1||typeof t!=='string')return t;if(v_===2)return t.replace(GROS,'BIP');for(const[a,b]of R)t=t.replace(a,b);return t};

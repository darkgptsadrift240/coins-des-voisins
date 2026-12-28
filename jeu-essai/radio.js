/* La radio de l’écurie : ton chef d’équipe te parle dans le casque. La voix est celle de l’ordi ou du téléphone (gratuite, hors ligne) ; pas de voix, ça reste écrit. */
export function radio(dire){let on=true,der=-99,file=[],T=0,voix=null,vues={};const S=typeof speechSynthesis!=='undefined'?speechSynthesis:null;
 const choisir=()=>{if(!S)return null;const L=S.getVoices();return L.find(v=>/fr[-_]CA/i.test(v.lang))||L.find(v=>/^fr/i.test(v.lang))||null};
 const parler=t=>{dire('🎧 '+t);if(!S||!on)return;try{voix=voix||choisir();if(!voix)return;const u=new SpeechSynthesisUtterance(t.replace(/[^\p{L}\p{N}\s,.'’!?-]/gu,''));u.voice=voix;u.lang=voix.lang;u.rate=1.12;u.pitch=.92;u.volume=.9;S.speak(u)}catch(e){}};
 return{get on(){return on},mettre(v){on=!!v;if(!on)S?.cancel()},/* cle : une même nouvelle, pas plus qu’une fois par « repos » secondes ; urgent : passe en avant */
  dire(cle,t,{repos=40,urgent=false}={}){if(vues[cle]>T-repos)return false;vues[cle]=T;if(urgent)file.unshift(t);else file.push(t);if(file.length>3)file.length=3;return true},
  maj(dt){T+=dt;if(file.length&&T-der>4.2){der=T;parler(file.shift())}},vider(){file=[];vues={};der=-99;S?.cancel()}}}

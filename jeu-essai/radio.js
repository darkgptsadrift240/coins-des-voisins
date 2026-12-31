/* L’équipe aux puits. Personne commente ta course : pas de voix pantoute, jamais. Si tu le demandes (stand, règlement), les nouvelles utiles s’écrivent à l’écran, c’est tout. */
export function radio(dire){let on=false,der=-99,file=[],T=0,vues={};
 return{get on(){return on},mettre(v){on=!!v;if(!on)file=[]},/* cle : une même nouvelle, pas plus qu’une fois par « repos » secondes ; urgent : passe en avant */
  dire(cle,t,{repos=40,urgent=false}={}){if(!on||vues[cle]>T-repos)return false;vues[cle]=T;if(urgent)file.unshift(t);else file.push(t);if(file.length>3)file.length=3;return true},
  maj(dt){T+=dt;if(file.length&&T-der>4.2){der=T;dire('🔧 '+file.shift())}},vider(){file=[];vues={};der=-99}}}

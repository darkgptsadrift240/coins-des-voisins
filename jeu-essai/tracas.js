/* Les p’tits tracas de la route, juste pour ton char à toi quand ses pièces sont usées : la batterie qui lâche au froid, le pneu fini qui crève.
   Un char entretenu en a jamais. On s’en sort toujours tout seul, sur le bord de la rue. */
import {usure,crevaison} from './mecano.js?v=2612310517';
export function tracas(k){const {dire}=k;let c='',mort=false,J=null,T=0,avis=0,son=0,sec=0,vu={};
 const borne=(v,a,b)=>Math.max(a,Math.min(b,v));
 /* la batterie : bonne jusqu’à 60 % d’usure ; après, le froid l’achève */
 const chance=()=>{const u=usure(c,'batterie');return u<.6?0:borne((u-.6)*1.6+(k.hiver()?.22:0),0,.95)};
 function monter(n){c=n;mort=false;J=null;if(!c)return;/* une fois boostée, elle tient jusqu’à demain matin */if(vu[c])return;if(k.hasard()<chance()){mort=true;k.son('tourne',c);setTimeout(()=>dire('🔋 Clic… clic… Ta batterie est à terre. Booste-la',4800),500)}else vu[c]=1}
 const faire=(nom,d,fin)=>{if(J)return;J={nom,d,t:0,fin,n:.4};k.clac()};
 const booster=()=>faire('🔋 On booste',5,()=>{mort=false;vu[c]=1;k.son('part',c);k.secousse(.18);dire('🔋 Y part ! Change la batterie au garage, a tiendra pas longtemps',4600)}),
  spare=()=>faire('🛞 Le spare',7,()=>{crevaison(c,2);dire('🛞 Le spare est posé. Va te faire mettre des pneus neufs',4200)});
 return{eteint:()=>!!c&&mort,occupe:()=>!!J,reste:()=>J?J.nom+' '+Math.ceil(J.d-J.t)+' s…':'',creve:()=>!!c&&crevaison(c)===1,etat:()=>({c,mort,J:J&&J.nom,crev:c?crevaison(c):0}),
  /* pour les essais */forcer(q){if(q==='batterie')mort=true;else if(c)crevaison(c,1)},
  actions(){if(!c)return[];if(J)return[[this.reste(),()=>{}]];if(mort)return[['🔋 Booster la batterie',booster,'lance']];if(crevaison(c)===1&&Math.abs(k.vitesse())<.4)return[['🛞 Mettre le spare',spare,'lance']];return[]},
  maj(dt){const n=k.char()||'';if(n!==c)monter(n);if(!c)return;if(k.exempt()&&!J){mort=false;return}T+=dt;
   if(J){J.t+=dt;if((J.n-=dt)<0){J.n=.75;k.cle()}if(J.t>=J.d){const f=J.fin;J=null;f()}return}
   if(mort)return;const v=Math.abs(k.vitesse()),q=crevaison(c);
   if(q===1){/* ça flappe pis ça brasse */if(v>1&&(son-=dt)<0){son=borne(1.6/v,.09,.5);k.secousse(borne(v*.012,.03,.14));if(++sec%4===0)k.flap?.()}if(v>8&&(avis-=dt)<0){avis=20;dire('🛞 T’as un pneu à plat ! Arrête-toi pis mets le spare',3600)}}
   else if(v>6){const u=usure(c,'pneus');if(u>.82&&k.hasard()<(u-.82)*v*dt*.012){crevaison(c,1);avis=20;k.secousse(.4);k.flap?.();dire('💥 Pneu crevé ! Ils étaient finis. Tasse-toi sur le bord',4800)}}}}}

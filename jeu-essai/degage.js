/* Rien dans la face : les p’tites affaires se tassent sur le bord, pis elles s’en vont quand t’es en train de tirer, de wincher ou de choisir ton arbre.
   Aucun bouton est ôté : « ⋯ » ouvre le reste, E embarque pis débarque, pis la ligne de mission grossit quand l’étape change. */
export function degage(k){/* k : tire() winch, sangle ou choix de l’arbre ; barre : la rangée des boutons à pied */
 const B=document.body.classList,$=i=>document.getElementById(i),st=document.createElement('style');st.textContent=`
/* à pied, à côté d’un char : en colonne sur le bord gauche, en p’tit */
body.marche:not(.auto):not(.touche) .bauto,body.marche:not(.auto):not(.touche) .bprom{left:8px!important;right:auto!important;bottom:auto!important;flex-direction:column;align-items:flex-start!important;justify-content:flex-start!important;padding:0!important;gap:5px!important;flex-wrap:nowrap!important}
body.marche:not(.auto):not(.touche) .bauto{top:calc(98px + env(safe-area-inset-top,0px))}body.marche:not(.auto):not(.touche) .bprom{top:calc(138px + env(safe-area-inset-top,0px))}
body.marche:not(.auto):not(.touche) .bauto button,body.marche:not(.auto):not(.touche) .bprom button{font-size:13px!important;padding:6px 11px!important;min-height:0!important;background:#0f1726b8}
#bautre{pointer-events:auto;order:9;min-width:40px}
body.marche:not(.auto):not(.autres) #bchien,body.marche:not(.auto):not(.autres) #bcapot,body.marche:not(.auto):not(.autres) #bportes{display:none!important}
#bautre[hidden],body.pagaie #bautre,body.riviere #bautre,body.pagaie .bprom,body.pagaie #bguide{display:none!important}
/* la cote de bon voisin : juste quand elle bouge */
#citoyen:not(.bouge){display:none!important}
/* la ligne de mission, rapetissée : la flèche pis la distance, à côté de la carte */
#mis.p b,#mis.p span{display:none}#mis.p{left:auto;right:calc(186px + env(safe-area-inset-right,0px));top:calc(98px + env(safe-area-inset-top,0px));transform:none;padding:4px 10px;gap:6px;border-width:1px;border-radius:999px;font-size:13px;background:#1b1408b8;opacity:.86}#mis.p i{font-size:15px}#mis.p:hover{opacity:1}
@media(max-width:700px){#mis.p{left:8px;right:auto;top:calc(204px + env(safe-area-inset-top,0px))}}@media(max-height:480px){#mis.p{left:8px;right:auto;top:calc(150px + env(safe-area-inset-top,0px))}}
/* en train de tirer : le milieu pis les bords sont à toi */
body.tire #mis,body.tire .bprom,body.tire #trcpt,body.tire #bguide{display:none!important}body.tire:not(.touche) .bauto{opacity:.5}
body.auto:not(.touche) .bauto .bdeb{opacity:.92!important;border-color:#ffffff66;background:#22304ae0!important}
/* les pitons du 4x4 : ce qui sort du trouble en premier, les réglages après */#hrbar #bchoisir,#hrbar #bretenir,#hrbar #bfiler{order:1}#hrbar #bmadriers,#hrbar #bancre,#hrbar #bfrein{order:2}#hrbar #bpetite{order:3}#hrbar #bbarre{order:4}#hrbar #bgonfle{order:5}
/* à gauche des cadrans, jamais par-dessus */
@media(min-width:1000px) and (min-height:521px){body.auto #hrbar{left:16px!important;right:auto!important;justify-content:flex-start!important;bottom:calc(22px + env(safe-area-inset-bottom,0px))!important;max-width:calc(100vw - 520px)}body.auto #hrbar button{font-size:14px!important;padding:8px 13px!important;opacity:.9}body.auto.entrail #vact{left:16px;transform:none;bottom:calc(var(--hrh,42px) + 32px + env(safe-area-inset-bottom,0px));justify-content:flex-start;max-width:calc(100vw - 520px)}body.auto.entrail #vact button{font-size:14.5px;padding:9px 13px}}
/* téléphone debout : ce qu’il y a à faire prend la place des pitons, au lieu de monter sur les cadrans */
@media(max-width:560px) and (orientation:portrait){body.touche.auto.entrail #vact{left:8px;right:8px;max-width:none;justify-content:center;bottom:calc(322px + env(safe-area-inset-bottom,0px))}body.auto.entrail:has(#vact:not(:empty)) :is(#bpetite,#bbarre,#bgonfle),body.tire #hrbar :is(#bpetite,#bbarre,#bgonfle,#bmadriers,#bancre){display:none!important}body.touche.auto.tire #vact{bottom:calc(276px + var(--hrh,0px) + env(safe-area-inset-bottom,0px))}}
/* téléphone couché : les messages en haut, à côté de « Débarquer », jamais par-dessus un bouton */
@media(max-height:480px){body.touche.auto:not(.circuit) #toast{top:calc(96px + env(safe-area-inset-top,0px))!important;left:160px!important;max-width:min(430px,calc(100vw - 340px))!important}}`;document.head.append(st);
 const b=document.createElement('button');b.id='bautre';b.type='button';b.textContent='⋯';b.title='Capot, portes, animal';b.setAttribute('aria-label','Capot, portes, animal');b.hidden=true;k.barre.append(b);let hR=0,t=0,tA=0,misT='',tM=0;
 const ouvrir=v=>{if(B.contains('autres')!==v)B.toggle('autres',v);b.textContent=v?'✕':'⋯';tA=v?9:0};b.onclick=()=>{b.blur();ouvrir(!B.contains('autres'))};
 return{maj(dt){if(tA>0&&(tA-=dt)<=0)ouvrir(false);if(tM>0)tM-=dt;if((t-=dt)>0)return;t=.15;const tire=!!k.tire();if(B.contains('tire')!==tire)B.toggle('tire',tire);const tr=!!k.trail();if(B.contains('entrail')!==tr)B.toggle('entrail',tr);/* les pitons du 4x4 prennent une ou deux rangées : ce qu’il y a à faire reste au-dessus */if(tr){const h=$('hrbar')?.offsetHeight||42;if(h!==hR){hR=h;document.documentElement.style.setProperty('--hrh',h+'px')}}
   /* « ⋯ » est là s’il y a de quoi dedans */const h=!['bchien','bcapot','bportes'].some(i=>{const e=$(i);return e&&!e.hidden})||B.contains('auto');if(b.hidden!==h){b.hidden=h;if(h)ouvrir(false)}
   /* la mission : six secondes en gros quand l’étape change, après ça en p’tit */const m=$('mis');if(m){const c=m.hidden?'':m.textContent.replace(/[\d\s]+m$|ici$/,'').slice(0,40);if(c&&c!==misT){misT=c;tM=6}const p=tM<=0;if(m.classList.contains('p')!==p)m.classList.toggle('p',p);if(p&&m.title!==misT)m.title=misT}}}}

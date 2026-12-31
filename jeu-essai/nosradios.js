/* Nos postes de radio à nous : seize tounes composées pour le jeu (par le code, avec les instruments libres « FluidR3 GM », MIT). Aucune licence à payer, ça joue même quand les vrais postes répondent pas. */
export const NOS=[
 {id:'feu',e:'🪵',n:'Feu de camp',L:[['cerceau','Le cerceau'],['buche','La deuxième bûche']]},
 {id:'country',e:'🤠',n:'Rang 7 country',L:[['pickup','Pick-up bleu'],['tipaul','La route à Ti-Paul']]},
 {id:'trad',e:'🎻',n:'Violon pis cuillères',L:[['reel','Le reel du winch'],['gigue','La gigue du différentiel']]},
 {id:'garage',e:'🎸',n:'Le garage',L:[['pouces','Trente-sept pouces'],['barre','Barré des deux bouts']]},
 {id:'nuit',e:'🌃',n:'Asphalte de nuit',L:[['phares','Phares qui lèvent'],['minuit','Minuit sur l’asphalte']]},
 {id:'chill',e:'🌧️',n:'Chill au chalet',L:[['pluie','Pluie sur la tôle'],['cafe','Café de trail']]},
 {id:'blues',e:'🎺',n:'Blues du mécano',L:[['boulon','Y manque un boulon'],['huile','L’huile est dans la cour']]},
 {id:'soleil',e:'🌴',n:'Soleil de juillet',L:[['tongs','Tongs pis bottes d’eau'],['bledinde','Blé d’Inde']]}];
export const adresse=t=>new URL('m/radio/'+t+'.mp3',document.baseURI).href;
export const nomDe=p=>p.e+' '+p.n;
/* la prochaine toune d’un poste : jamais deux fois la même de suite */
export function toune(p,avance=true){if(p.i===undefined)p.i=Math.floor(Math.random()*p.L.length);else if(avance)p.i=(p.i+1)%p.L.length;return p.L[p.i]}

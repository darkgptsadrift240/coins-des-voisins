/* Le mode diffusion : quand quelqu’un joue en direct (Twitch, YouTube…), son monde voit pas les noms des voisins, ni leurs messages, ni le lien d’invitation, ni ce qui est privé. Pis y joue juste la musique du jeu, faite pour lui.
   Se met pis s’ôte dans ☰ Plus ; le jeu se recharge une fois, parce que les noms se lisent en partant. */
export const DIRECT=(()=>{try{return localStorage.getItem('chezmoi_direct')==='1'}catch(e){return false}})();
export const basculer=()=>{try{DIRECT?localStorage.removeItem('chezmoi_direct'):localStorage.setItem('chezmoi_direct','1')}catch(e){}};
/* ce qui se montre jamais en direct : l’administration pis les affaires juste pour Fred pis ses VIP */
export const PRIVES=['bessais','bfilme','bchasse','bhist','bapercu','bhelico','bavion','bmanche'];
if(DIRECT)document.documentElement.classList.add('direct');

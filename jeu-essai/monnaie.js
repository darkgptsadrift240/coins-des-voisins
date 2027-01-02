/* La monnaie du jeu. Son nom, son pluriel pis son p’tit dessin : ICI, pis nulle part ailleurs.
   Pour l’appeler autrement (pinotte, bidou, canne de sirop, peau de castor…) : changer les trois mots de la ligne d’en dessous, pis c’est tout. */
export const MONNAIE={un:'boulon',des:'boulons',i:'🔩'};
const nb=n=>Math.round(+n||0).toLocaleString('fr-CA');
/* « 12 boulons » : dans une phrase, ou quand quelqu’un parle */export const sous=n=>nb(n)+' '+(Math.abs(n)>=2?MONNAIE.des:MONNAIE.un);
/* « 🔩 12 » : un prix, sur un piton, une carte ou une affiche */export const cout=n=>MONNAIE.i+' '+nb(n);
/* « +12 🔩 » : ce que tu viens de gagner. Rien pantoute si c’est zéro ; a : ce qui va en avant */export const plus=(n,a='')=>n>0?a+'+'+nb(n)+' '+MONNAIE.i:'';
/* « Y te manque 12 boulons » */export const manque=n=>'Y te manque '+sous(Math.max(1,Math.ceil(n)));

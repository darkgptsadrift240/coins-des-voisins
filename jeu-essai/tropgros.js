/* Les animaux trop gros : y embarquent pas, pis le jeu te niaise un peu. Une phrase au hasard, jamais deux fois la même de suite.
   Les phrases sont au complet (pas de trous) pour que l’anglais suive : lang/tropgros.py fait les paires. */
const B={cheval:['un cheval','le cheval','le'],vache:['une vache','la vache','la'],mouton:['un mouton','le mouton','le'],cochon:['un cochon','le cochon','le'],chevre:['une chèvre','la chèvre','la']};
/* %U un cheval · %L le cheval · %o le, la ; en majuscule : la première lettre en gros */
export const PHRASES={
 kayak:['Mais voyons, %u dans le kayak ? Y as-tu pensé un peu ? C’est sûr que tu coules. Moi, j’amènerais plutôt un canard.','%L regarde le kayak. %L te regarde. C’est non.','%U dans un kayak, ça s’appelle un sous-marin.','T’as une veste de flottaison pour toi. T’en as-tu une pour %l ?'],
 truck:['%U dans un truck, y as-tu pensé ? Je sais pas comment tu vas %o rentrer, mais les tires vont éclater.','Tes springs viennent de se mettre à brailler. %L va te rejoindre à pied.','%L dans la boîte ? Tu vas rouler le nez en l’air jusqu’au village.'],
 char:['%U dans ce char-là ? Va falloir ôter le toit. Pis les bancs. Pis le bon sens.','%L a mis une patte sur le banc. Le banc a démissionné.','Y’a de la place pour %l… ou ben pour toi. Choisis.','La ceinture fait pas le tour. %L va te rejoindre à pied.'],
 quad:['%U en arrière de toi là-dessus ? Tu pars sur un wheelie pis tu reviens pas.','Tu veux %o mettre où, au juste ? Sur tes genoux ?','%L aime mieux marcher. Pis franchement, toi aussi.']};
export const COURSE='En course, tout le monde a un casque. Ton animal en a pas. Y va te rejoindre après.';
const maj=s=>s[0].toUpperCase()+s.slice(1);export const mot=(p,a)=>{const[u,l,o]=B[a];return p.replace(/%U/g,maj(u)).replace(/%u/g,u).replace(/%L/g,maj(l)).replace(/%l/g,l).replace(/%o/g,o)};
const vu={};export function tropGros(animal,machine){if(!B[animal])return null;const P=PHRASES[machine]||PHRASES.char;let i=Math.floor(Math.random()*P.length);if(i===vu[machine])i=(i+1)%P.length;vu[machine]=i;return mot(P[i],animal)}
/* ce qui rentre même pas dans une boîte de pick-up */export const enorme=a=>a==='cheval'||a==='vache';

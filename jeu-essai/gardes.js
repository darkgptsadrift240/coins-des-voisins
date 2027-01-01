/* La page se fait redire la même affaire soixante fois par seconde (« ce bouton-là est caché », « son texte, c’est ça »). Quand c’est déjà vrai, on dérange pas le navigateur : sur un p’tit ordi, ça compte. */
{const P=HTMLElement.prototype,h=Object.getOwnPropertyDescriptor(P,'hidden');if(h?.set)Object.defineProperty(P,'hidden',{...h,set(v){if(h.get.call(this)!==v)h.set.call(this,v)}});
 const N=Node.prototype,t=Object.getOwnPropertyDescriptor(N,'textContent');if(t?.set)Object.defineProperty(N,'textContent',{...t,set(v){const c=this.firstChild;if(c&&c.nodeType===3&&c===this.lastChild&&v!=null&&c.data===String(v))return;if(!c&&(v===''||v==null)&&this.nodeType===1)return;t.set.call(this,v)}})}
export const ok=true;

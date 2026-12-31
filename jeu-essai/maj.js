/* « Le jeu a été mis à jour » : le jeu regarde de temps en temps si une version plus neuve est en ligne.
   Il lit un tout p’tit fichier (p/liste.json). Il recharge jamais tout seul : c’est la personne qui touche.
   k={sauver(), dire()} */
const VU='chezmoi_maj',nomDe=t=>/p\/(jeu-[\w-]+\.js)/.exec(t||'')?.[1]||null;
export function miseAJour(k){
 const moi=nomDe(document.querySelector('script[type=module][src*="p/jeu-"]')?.getAttribute('src'));
 /* tout de suite après avoir rechargé : dire que c’est fait (ou se taire si ça a pas changé) */
 let fait=null;try{fait=JSON.parse(sessionStorage.getItem(VU));sessionStorage.removeItem(VU)}catch(e){}
 if(fait?.vers&&fait.vers===moi)setTimeout(()=>k.dire('✅ Te v’là sur la nouvelle version du jeu.',5000),4000);
 if(!moi)return{actif:false,voir:async()=>false,montrer(){}};/* la version claire, pour bâtir : rien à surveiller */
 let B=null,neuve=null,dernier=performance.now(),tait=0,encours=false;
 const lire=async(u,o)=>{const r=await fetch(u,o);if(!r.ok)throw r.status;return r.text()};
 async function voir(){if(encours||B&&!B.hidden)return!!neuve;encours=true;dernier=performance.now();try{
   const n=JSON.parse(await lire('p/liste.json?t='+Date.now(),{cache:'no-store'})).f?.find(f=>/^jeu-/.test(f));
   if(!n||n===moi)return false;
   /* la vraie page doit être rendue là elle aussi, sinon on rechargerait pour rien ; ça la met en même temps dans la mémoire du navigateur */
   if(nomDe(await lire(location.pathname,{cache:'reload'}))!==n)return false;
   neuve=n;if(performance.now()>=tait)montrer();return true}catch(e){return false/* pas d’Internet : on réessaye plus tard */}finally{encours=false}}
 function montrer(){if(!B){const st=document.createElement('style');st.textContent=`#maj{position:fixed;z-index:32;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top,0px));display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap;justify-content:center;max-width:min(560px,calc(100vw - 24px));padding:10px 12px 10px 16px;background:#0f2a1cf2;border:2px solid #4fd08a;border-radius:16px;box-shadow:0 8px 26px #000a;color:#fff}#maj[hidden],body.cine #maj,body.photo #maj,body.circuit #maj{display:none!important}#maj p{margin:0;flex:1 1 220px;font-size:14px;line-height:1.3;color:#cfe9da}#maj p b{display:block;font-size:16px;color:#fff}#maj div{display:flex;gap:8px}#maj button{min-height:44px;font-size:15px;padding:8px 14px}#maj .o{background:#1f8a52;border-color:#8ff0ba}body.amaj:not(.cine):not(.photo):not(.circuit) #toast{margin-top:92px}@media(max-width:560px){#maj{left:8px;transform:none;top:calc(50px + env(safe-area-inset-top,0px));width:min(214px,calc(100vw - 150px));padding:8px;gap:7px;justify-content:flex-start}#maj p{flex:1 1 100%}#maj p span{display:none}#maj p b{font-size:14px;line-height:1.2}#maj div{gap:6px}#maj button{font-size:13.5px;padding:7px 10px;min-height:42px}}@media(max-height:480px){#maj{top:calc(50px + env(safe-area-inset-top,0px));flex-wrap:nowrap;padding:5px 6px 5px 12px}#maj p{flex:none}#maj p span{display:none}#maj p b{font-size:14px}#maj button{min-height:40px;font-size:13.5px;padding:6px 11px}body.amaj:not(.cine):not(.photo):not(.circuit) #toast{margin-top:60px}}body.amaj.touche.auto #toast{margin-top:0!important}`;document.head.append(st);
   B=document.createElement('div');B.id='maj';B.setAttribute('role','status');const p=document.createElement('p'),b=document.createElement('b');b.textContent='🔄 Le jeu a été mis à jour';const s=document.createElement('span');s.textContent='Ça presse pas, finis ce que tu fais. Tes affaires restent là.';p.append(b,s);
   const d=document.createElement('div'),o=document.createElement('button'),x=document.createElement('button');o.className='o';o.textContent='Recharger';x.textContent='Plus tard';o.onclick=recharger;x.onclick=()=>{B.hidden=true;document.body.classList.remove('amaj');tait=performance.now()+18e5};d.append(o,x);B.append(p,d);document.body.append(B)}B.hidden=false;document.body.classList.add('amaj')}
 function recharger(){try{k.sauver()}catch(e){}try{sessionStorage.setItem(VU,JSON.stringify({vers:neuve}))}catch(e){}location.reload()}
 setInterval(()=>{if(document.hidden)return;if(neuve){if(B?.hidden&&performance.now()>=tait)montrer();return}if(performance.now()-dernier>6e5)voir()},6e4);
 /* quelqu’un revient sur l’onglet après un bout de temps : on regarde tout de suite */
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!neuve&&performance.now()-dernier>12e4)voir()});
 return{actif:true,voir,montrer,moi,get neuve(){return neuve}}}

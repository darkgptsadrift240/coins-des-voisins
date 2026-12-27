src=open('/tmp/loader.py').read()
src=src.replace("for(let i=0;i<n;i++){J.avancer(1,.05);if(i%10===0)await new Promise(r=>setTimeout(r,5))}const L=S.getObjectByName('loader')","const L=S.getObjectByName('loader');const tenu=()=>{let q=false;L.traverse(o=>{if(o.name==='carcasse')q=true});return q};if(n<0){for(let i=0;i<4000&&!tenu();i++){J.avancer(1,.05);if(i%20===0)await new Promise(r=>setTimeout(r,2))}n=-n}for(let i=0;i<n;i++){J.avancer(1,.05);if(i%20===0)await new Promise(r=>setTimeout(r,2))}const L2=0")
exec(src)

exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
# le son d'un char, enregistré hors-ligne : ralenti, accélère, lâche, tient le rouge, lâche
import base64,json,numpy as np,wave,os
JS="""async([dir,char,pot])=>{const S=await import(dir+'/sons.js'),B=await import(dir+'/boite.js');const SR=32000,H=640,D=17,ac=new OfflineAudioContext(2,SR*D,SR);const sortie=ac.createGain();sortie.gain.value=.8;sortie.connect(ac.destination);const pe=[];let t=0;sortie.petard=(f,g)=>pe.push([+t.toFixed(2),+f.toFixed(2),g?1:0]);const j=S.sonsDeChar(ac,sortie,{sansFil:true}),b=B.boite();b.debut(char);let v=0;const ref=30,dt=H/SR,et=[];
 const e0=()=>({char,pot,turbo:false,mort:false,part:B.partSon(b.tours),gaz:0,passe:false,coupe:false,vit:v,vit2:v,glisse:0,sous:0,surface:'asphalte',dedans:false});
 const f0=performance.now();for(let i=0;i<900;i++){j.joueur(0,e0());await new Promise(r=>setTimeout(r,20));if(j.pret?.(char,pot)||i>400)break;if(window.__stop)break}
 const pas=()=>{t+=dt;let gaz=0,man=false;if(t>1&&t<6)gaz=1;else if(t>9&&t<13){gaz=1;man=true}if(t>8.9&&t<8.9+dt*1.5){v=ref*.41*.55;while(b.rapport>2)b.passer(-1)}const p=v/ref;if(gaz&&!man)v=Math.min(ref*.98,v+(7.5-5.5*p)*dt);else if(man)v=Math.min(ref*.41*1.0,v+4*dt);else v=Math.max(0,v-2.6*dt);b.maj(dt,{v,ref,max:ref,gaz,frein:0,man,sport:true,gl:0,surPlace:false,attend:false,variateur:false});const e=e0();e.gaz=gaz;e.passe=b.passe>0;e.coupe=b.coupe;et.push([+t.toFixed(2),+b.tours.toFixed(3),b.rapport,b.coupe?1:0]);j.joueur(dt,e)};
 for(let k=0;k<SR*D/H;k++)ac.suspend(k*H/SR).then(()=>{try{pas()}catch(e){window.ERR=String(e.stack)}ac.resume()});
 const R=await ac.startRendering(),o=new Int16Array(R.length*2),L=R.getChannelData(0),Q=R.getChannelData(1);let m=0;for(let i=0;i<R.length;i++){m=Math.max(m,Math.abs(L[i]),Math.abs(Q[i]));o[i*2]=Math.max(-1,Math.min(1,L[i]))*32000;o[i*2+1]=Math.max(-1,Math.min(1,Q[i]))*32000}const u=new Uint8Array(o.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return{s:btoa(s),m,pe,et,err:window.ERR||null,pret:Math.round(performance.now()-f0)}}"""
async def main():
    os.makedirs('/home/claude/drift/son_av',exist_ok=True);os.system('cp -r /home/claude/sauve_wip/{sons,boite,moteurs}.js /home/claude/drift/son_av/ 2>/dev/null || (cd /home/claude/sauve_wip && cp sons.js boite.js moteurs.js /home/claude/drift/son_av/)')
    servir(8973)
    async with async_playwright() as pw:
        b=await pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);p=await b.new_page();p.on('pageerror',lambda e:print('ERR',str(e)[:300]));open('/home/claude/drift/vide.html','w').write('<!doctype html><title>x</title>')
        for char,pot in json.loads(sys.argv[1]) if len(sys.argv)>1 else [['auto',1],['glisse',1]]:
            for n in('nv','av'):
                await p.goto('http://127.0.0.1:8973/vide.html');r=await p.evaluate(JS,['/jeu-essai' if n=='nv' else '/son_av',char,pot]);w=wave.open(f'/tmp/son/film_{n}_{char}{pot}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(32000);w.writeframes(base64.b64decode(r['s']));w.close();json.dump([r['pe'],r['et']],open(f'/tmp/son/film_{n}_{char}{pot}.json','w'));print(n,char,pot,'crête',round(r['m'],2),'pets',len(r['pe']),r['pe'][:12],r['err'],r['pret'],flush=True)
        await b.close()
asyncio.run(main())

exec(open('/home/claude/drift/L.py').read())
# une vraie ride : démarre, ralenti, deux p'tits coups, le pouce au fond, tranquille, on lâche, pis une dernière shot
import base64,wave,numpy as np
JS="""async([char,o])=>{const V='?v=2612280323',S=await import('/jeu-essai/sons.js'+V),B=await import('/jeu-essai/boite.js'+V);const SR=32000,H=640,D=16,ac=new OfflineAudioContext(2,SR*D,SR),sortie=ac.createGain();sortie.gain.value=.8;sortie.connect(ac.destination);let t=0;const j=S.sonsDeChar(ac,sortie,{sansFil:true}),b=B.boite();b.debut(char);let v=0;const ref=o.ref,dt=H/SR,cvt=B.aVariateur?B.aVariateur(char):/^moto/.test(char);j.banque(char,o.pot||0);j.preparer();for(let i=0;i<900;i++){await new Promise(r=>setTimeout(r,20));if(j.pret?.(char))break}
 const T=[];const gazA=t=>t<2.6?0:t<2.95?.8:t<3.5?0:t<3.8?.9:t<4.4?0:t<8.6?1:t<11.2?.34:t<12.6?0:t<14.6?1:0;const pas=()=>{t+=dt;const gaz=gazA(t),p=v/ref;if(t>4.4)v=gaz>.9?Math.min(ref*.95,v+o.a*(1.15-p)*dt):gaz?v+(ref*.42-v)*.35*dt:Math.max(0,v-o.a*.45*dt);b.maj(dt,{v,ref,max:ref,gaz,frein:0,man:false,sport:false,gl:0,surPlace:false,attend:t<4.4&&gaz>0,variateur:cvt});T.push(b.tours);j.joueur(dt,{char,pot:o.pot||0,turbo:false,mort:false,part:B.partSon(b.tours),gaz,passe:b.passe>0,coupe:b.coupe,vit:v,vit2:v,vitS:v,glisse:0,sous:0,surface:o.s||'neige',dedans:false,lieu:'rue',sifle:0,grince:0,manuelle:false,recule:false,oreille:null})};
 for(let k=0;k<SR*D/H;k++)ac.suspend(k*H/SR).then(()=>{try{pas()}catch(e){window.ERR=String(e.stack)}ac.resume()});
 const R=await ac.startRendering(),o_=new Int16Array(R.length*2),L=R.getChannelData(0),Q=R.getChannelData(1);let m=0;for(let i=0;i<R.length;i++){m=Math.max(m,Math.abs(L[i]),Math.abs(Q[i]));o_[i*2]=Math.max(-1,Math.min(1,L[i]))*32000;o_[i*2+1]=Math.max(-1,Math.min(1,Q[i]))*32000}const u=new Uint8Array(o_.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return{s:btoa(s),m,err:window.ERR||null,T:T.filter((_,i)=>i%25===0).map(x=>+x.toFixed(2))}}"""
CAS=json.loads(sys.argv[1]);NOM=sys.argv[2]
async def main():
    async with async_playwright() as pw:
        os.makedirs('/tmp/son',exist_ok=True)
        import http.server as hs,functools,threading
        H=functools.partial(hs.SimpleHTTPRequestHandler,directory=os.environ.get('JEU','/home/claude/drift'));sv=hs.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=sv.serve_forever,daemon=True).start()
        b=await pw.chromium.launch();p=await b.new_page();await p.goto(f'http://127.0.0.1:{sv.server_port}/jeu-essai/CREDITS.txt')
        import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
        F,A=plt.subplots(len(CAS),1,figsize=(13,2.7*len(CAS)))
        for i,(c,o) in enumerate(CAS):
            r=await p.evaluate(JS,[c,o]);d=base64.b64decode(r['s']);w=wave.open(f'/tmp/son/{NOM}_{c}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(32000);w.writeframes(d);w.close()
            a=np.frombuffer(d,np.int16).reshape(-1,2)/32000;print(c,'crête',round(r['m'],2),r['err'],'niveau/s',[round(float(np.sqrt((a[k*32000:(k+1)*32000]**2).mean())),3) for k in range(len(a)//32000)],'\n   tours',r['T'])
            ax=A[i] if len(CAS)>1 else A;ax.specgram(a.mean(1)+1e-7,NFFT=1024,Fs=32000,noverlap=768,cmap='magma',vmin=-120,vmax=-40);ax.set_ylim(0,6000);ax.set_title(f'{NOM} {c}')
        plt.tight_layout();plt.savefig(f'/tmp/im/sk_{NOM}.jpg',dpi=70);await b.close()
jouer(main)

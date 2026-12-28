exec(open('/home/claude/drift/L.py').read())
# le son en différé : démarreur, ralenti, accélère vers la caméra, passe devant, s'en va ; recule ; frein qui grince
import base64,wave,numpy as np
JS="""async([char,o])=>{const q=[...document.querySelectorAll('script')],V='?v=2612280323',S=await import('/jeu-essai/sons.js'+V),B=await import('/jeu-essai/boite.js'+V);const SR=32000,H=640,D=o.D||12,ac=new OfflineAudioContext(2,SR*D,SR),sortie=ac.createGain();sortie.gain.value=.8;sortie.connect(ac.destination);let t=0;const j=S.sonsDeChar(ac,sortie,{sansFil:true}),b=B.boite();b.debut(char);let v=0;const ref=30,dt=H/SR;j.banque(char,o.pot||0);j.preparer();for(let i=0;i<900;i++){await new Promise(r=>setTimeout(r,20));if(j.pret?.(char))break}
 let x=-95;const pas=()=>{t+=dt;const gaz=t>2.4&&t<8.5?1:0,p=v/ref;v=gaz?Math.min(ref*.98,v+(7.5-5.5*p)*dt):Math.max(0,v-(t>8.5?6:1)*dt);if(t>2.4)x+=v*dt;b.maj(dt,{v,ref,max:ref,gaz,frein:0,man:false,sport:true,gl:0,surPlace:false,attend:false,variateur:false});const d=Math.hypot(x,6);j.joueur(dt,{char,pot:o.pot||0,turbo:false,mort:false,part:B.partSon(b.tours),gaz,passe:b.passe>0,coupe:b.coupe,vit:v,vit2:v,vitS:v,glisse:0,sous:0,surface:'asphalte',dedans:!!o.dedans,lieu:o.lieu||'piste',sifle:o.sifle||0,grince:t>8.6?(o.grince||0):0,manuelle:true,recule:false,oreille:o.dedans?null:{d,vr:x*v/d,cote:x/d}})};
 for(let k=0;k<SR*D/H;k++)ac.suspend(k*H/SR).then(()=>{try{pas()}catch(e){window.ERR=String(e.stack)}ac.resume()});
 const R=await ac.startRendering(),o_=new Int16Array(R.length*2),L=R.getChannelData(0),Q=R.getChannelData(1);let m=0;for(let i=0;i<R.length;i++){m=Math.max(m,Math.abs(L[i]),Math.abs(Q[i]));o_[i*2]=Math.max(-1,Math.min(1,L[i]))*32000;o_[i*2+1]=Math.max(-1,Math.min(1,Q[i]))*32000}const u=new Uint8Array(o_.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return{s:btoa(s),m,err:window.ERR||null}}"""
CAS=json.loads(sys.argv[1]) if len(sys.argv)>1 else [['auto',{}],['auto',{'dedans':1,'sifle':1}],['rotor',{'sifle':1,'grince':1}]]
async def main():
    async with async_playwright() as pw:
        os.makedirs('/tmp/son',exist_ok=True)
        b,p=await ouvrir(pw,larg=400,haut=300,patron=False,prep='')
        import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
        F,A=plt.subplots(len(CAS),1,figsize=(13,3.4*len(CAS)))
        for i,(c,o) in enumerate(CAS):
            r=await p.evaluate(JS,[c,o]);d=base64.b64decode(r['s']);w=wave.open(f'/tmp/son/{c}_{i}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(32000);w.writeframes(d);w.close()
            a=np.frombuffer(d,np.int16).reshape(-1,2)/32000;print(c,o,'crête',round(r['m'],2),r['err'],'niveau/s',[round(float(np.sqrt((a[k*32000:(k+1)*32000]**2).mean())),3) for k in range(len(a)//32000)],'G-D',[round(float(np.sqrt((a[k*16000:(k+1)*16000,0]**2).mean())/ (np.sqrt((a[k*16000:(k+1)*16000,1]**2).mean())+1e-6)),2) for k in range(4,20)])
            ax=A[i] if len(CAS)>1 else A;ax.specgram(a.mean(1)+1e-7,NFFT=1024,Fs=32000,noverlap=768,cmap='magma',vmin=-120,vmax=-40);ax.set_ylim(0,6000);ax.set_title(f'{c} {o}')
        plt.tight_layout();plt.savefig('/tmp/im/pl.jpg',dpi=80);print(erreurs()[:3]);await b.close()
jouer(main)

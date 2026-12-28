exec(open('/home/claude/drift/L.py').read())
# studio : chaque motoneige toute seule, trois angles
QUI=sys.argv[1:] or ['motoneige','motosport','mototravail','motoancienne']
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,larg=1000,haut=700);ev=p.evaluate;await ev("()=>__j.R.setAnimationLoop(null)")
        r=await ev("""async(QUI)=>{const T=await import('three');const J=__j;let S0=J.persos.dehors.g;while(S0.parent)S0=S0.parent;const env=S0.environment;
         const out={};const R=J.R,s=R.getSize(new T.Vector2()),pr=R.getPixelRatio();R.setPixelRatio(1);R.setSize(640,440,false);
         for(const c of QUI){const v=J.creerVehicule(c,null);if(!v){out[c]=['absent',0];continue}for(let i=0;i<60&&v.obj.getObjectByName('reserve');i++)await new Promise(r=>setTimeout(r,50));
          const S=new T.Scene();S.background=new T.Color('#b9c4d0');S.environment=env;S.add(new T.HemisphereLight('#ffffff','#8890a0',1.5));const l=new T.DirectionalLight('#fff6e8',2.4);l.position.set(3,5,4);S.add(l);const f=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshStandardMaterial({color:'#e8edf2',roughness:.9}));f.rotation.x=-Math.PI/2;S.add(f);S.add(v.obj);let tri=0,n=0;v.obj.traverse(q=>{if(q.isMesh&&q.visible){n++;tri+=(q.geometry.index?q.geometry.index.count:q.geometry.attributes.position.count)/3*(q.count||1)}});
          out[c]=[n,Math.round(tri)];const cam=new T.PerspectiveCamera(32,640/440,.05,50);for(const [x,y,z] of [[3.2,1.7,3.6],[4.9,.9,-.1],[-2.9,1.6,-3.8]]){cam.position.set(x,y,z);cam.lookAt(0,.5,-.1);R.render(S,cam);out[c].push(R.domElement.toDataURL('image/jpeg',.9))}}
         R.setPixelRatio(pr);R.setSize(s.x,s.y,false);return out}""",QUI)
        import base64,io
        from PIL import Image
        o=Image.new('RGB',(1920,440*len(r)));y=0
        for c in r:
            print(c,r[c][:2])
            for i,d in enumerate(r[c][2:]):o.paste(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))),(i*640,y))
            y+=440
        o.resize((1440,330*len(r))).save('/tmp/im/moto.jpg',quality=88);print(erreurs()[:6]);await b.close()
jouer(main)

exec(open('/home/claude/drift/L.py').read())
async def main():
    async with async_playwright() as pw:
        b,p=await chezmoi(pw,1100,640);ev=p.evaluate
        print(await ev("""async()=>{const T=await import('three');const J=__j;let S=J.persos.dehors.g;while(S.parent)S=S.parent;S.updateMatrixWorld(true);const rc=new T.Raycaster();const G=J.rue.groupe;let s='mur ouest : lignes = hauteur, colonnes = z de -20 à -10\\n';
          for(const y of [.2,.8,1.4,2,2.3,2.6,2.9,3.2,3.6]){s+=y+' : ';for(let z=-20;z<=-10;z+=.5){rc.set(new T.Vector3(-600-13,y,z),new T.Vector3(1,0,0));const h=rc.intersectObject(G,true)[0];s+=(h&&h.point.x+600<-3?(h.point.x+600).toFixed(2):'  .  ')+' '}s+='\\n'}
          s+='toit vu d’en haut (y) x de -12 à -5, z -19..-11\\n';for(let z=-19;z<=-11;z+=1){s+=z+' : ';for(let x=-12;x<=-5;x+=.5){rc.set(new T.Vector3(-600+x,9,z),new T.Vector3(0,-1,0));const h=rc.intersectObject(G,true)[0];s+=(h?h.point.y.toFixed(1):' . ')+' '}s+='\\n'}
          s+='libre à pied (.) x de -24 à -5, z -22..-6\\n';for(let z=-22;z<=-6;z+=.5){s+=String(z).padStart(6)+' ';for(let x=-24;x<-4;x+=.5)s+=J.rue.permis(-600+x,z)?(J.rue.permisAuto(-600+x,z)?'.':'p'):(J.rue.permisAuto(-600+x,z)?'a':'#');s+='  '+J.rue.hauteur(-611,z).toFixed(2)+'\\n'}return s}"""))
        for i,(a,c) in enumerate([((-616,1.7,-15),(-608,1.4,-15)),((-613,2.2,-8),(-608,1.2,-15)),((-613,2.2,-22),(-608,1.2,-15)),((-611,14,-15),(-611,0,-15.1))]):await vue(p,list(a),list(c),f'/tmp/im/c{i}.jpg')
        await b.close()
jouer(main)
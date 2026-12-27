# garde juste les bâtisses de Sainte-Brigitte dans le gros fichier ouvert
import gzip,json,re
S='/mnt/user-data/uploads/Downloads/part-00138-4feead82-d499-422b-94cb-c036c212127a.c000.csv.gz'
out=[];n=0;ex=None
with gzip.open(S,'rt') as fh:
    for l in fh:
        n+=1
        if ex is None: ex=l[:300]
        m=re.search(r'\[\[\[(-?[\d.]+), ?(-?[\d.]+)\]',l)
        if not m: continue
        lo,la=float(m[1]),float(m[2])
        if -71.26<lo<-71.14 and 46.93<la<47.11:
            g=json.loads(l) if l.startswith('{') else json.loads(l.split('\t')[-1])
            g=g.get('geometry',g);out.append(g['coordinates'][0])
print(n,len(out),ex);json.dump(out,open('/home/claude/osm/maisons_ms.json','w'))

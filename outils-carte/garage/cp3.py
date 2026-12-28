from PIL import Image
import sys
L=[]
for c in sys.argv[1].split(','):
    for p in ['av_'+c,'vc_'+c+'_5']:
        L.append(Image.open(f'/tmp/im/{p}.jpg').crop((360,110,860,300)).resize((1000,380),3))
o=Image.new('RGB',(2000,380*((len(L)+1)//2)))
for i,m in enumerate(L): o.paste(m,((i%2)*1000,(i//2)*380))
o.save('/tmp/im/pl.jpg',quality=88)

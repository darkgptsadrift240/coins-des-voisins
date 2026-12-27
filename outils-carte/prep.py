from PIL import Image;import numpy as np,os
from scipy import ndimage as nd
B='/home/claude/mat/brut/tx/';M='/home/claude/drift/jeu-essai/m/';os.makedirs(M+'mur',exist_ok=True)
L=lambda f,s=512:np.asarray(Image.open(B+f+'.webp').convert('RGB').resize((s,s),Image.LANCZOS)).astype(np.float32)/255
lum=lambda a:(a@np.array([.3,.59,.11],np.float32))[...,None]
def sauve(a,f,q=86):Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f,quality=q,method=6)
def plat(a,s=90):# enlève les grandes taches : le carreau se voit moins
    l=lum(a)[...,0];b=nd.gaussian_filter(l,s,mode='wrap');return a*(l.mean()/b)[...,None]
def mur(f,src,moy,chroma,teinte=(1,1,1),contr=1.0):
    a=plat(L(src+'_d'));l=lum(a);m=l.mean();c=(a-l)*chroma;l=(l/m-1)*contr+1;o=(l+c/m)*moy*np.array(teinte,np.float32);sauve(o,M+f'mur/{f}.webp');n=np.asarray(Image.open(B+src+'_n.webp').convert('RGB').resize((512,512),Image.LANCZOS));Image.fromarray(n).save(M+f'mur/{f}_n.webp',quality=88,method=6)
mur('clin','exterior_wall_cladding_03',.90,.2)
mur('brique','brick_wall_11',.80,.55,contr=.9)
mur('pierre','rustic_stone_wall',.70,.75,contr=.95)
mur('pierree','yellow_stone_wall',.74,.65)
mur('bardeau','roof_slates_02',.72,.5,(1.10,.98,.80))
mur('bois','exterior_wall_cladding_02',.86,.0,(1.0,.86,.72),.55)
mur('toit','roof_slates_03',.60,.3,contr=.8)
# bois : de vraies planches plutôt que de la brique émaillée
mur('bois','raw_plank_wall',.74,.55,contr=.8)
# le toit : on enlève le rang de faîte (haut de la photo) en répétant le milieu
def toit(k):
    a=np.asarray(Image.open(B+f'roof_slates_03_{k}.webp').convert('RGB')).astype(np.float32)/255;h=a.shape[0];y0=int(h*.12);b=a[y0:];n=b.shape[0];w=60
    o=b[:n-w].copy();t=np.linspace(0,1,w)[:,None,None];o[:w]=b[n-w:]*(1-t)+o[:w]*t;return np.asarray(Image.fromarray((o*255).astype(np.uint8)).resize((512,512),Image.LANCZOS)).astype(np.float32)/255
a=plat(toit('d'));l=lum(a);m=l.mean();sauve(((l/m-1)*.8+1+(a-l)*.3/m)*.60,M+'mur/toit.webp');sauve(toit('n'),M+'mur/toit_n.webp',88)
# les sols d'été : gazon, herbe haute, sous-bois par saison
def sol(f,src,s=1024,sat=1.,g=(1,1,1),moy=None,mel=None):
    a=plat(L(src+'_d',s),160)
    if mel is not None:b=plat(L(mel[0]+'_d',s),160);n=nd.gaussian_filter(np.random.default_rng(3).random((s,s)),22,mode='wrap');n=np.clip((n-n.mean())/n.std()*.6+mel[1],0,1)[...,None];a=a*(1-n)+b*n
    l=lum(a);a=l+(a-l)*sat;a=a*np.array(g,np.float32)
    if moy:a=a*(moy/lum(a).mean())
    sauve(a,M+f'sol/{f}.webp',84);print(f,a.mean((0,1)).round(3))
sol('gazon','forrest_ground_01',sat=1.0,g=(.80,1.08,.62),moy=.36,mel=('leafy_grass',.35))
sol('haute','withered_grass',sat=1.0,g=(.92,1.0,.66),moy=.40,mel=('leafy_grass',.55))
sol('bois_1','forest_floor',sat=.55,g=(.95,.95,.85),moy=.30,mel=('withered_grass',.4))
sol('bois_2','forrest_ground_01',sat=.9,g=(.95,.95,.80),moy=.27,mel=('leaves_forest_ground',.25))
sol('bois_3','leaves_forest_ground',sat=1.15,g=(1.08,.96,.80),moy=.34,mel=('forest_floor',.35))
# les ciels : le soleil du côté de la lumière du jeu (col .875), moitié haute seulement
for s,n in((1,'farm_field'),(2,'kloofendal_48d_partly_cloudy'),(3,'autumn_field')):
    im=Image.open(f'/home/claude/mat/brut/ciel/{n}_puresky.webp').convert('RGB');a=np.asarray(im);g=nd.gaussian_filter(np.asarray(im.convert('L').resize((640,173))).astype(np.float32),5,mode=('nearest','wrap'));i=np.unravel_index(g[:150].argmax(),g[:150].shape);print(n,'soleil col',i[1]/640,'haut',90-i[0]/173*1664/3072*180)
    a=np.roll(a,int(round((.875-i[1]/640)*a.shape[1])),1);im=Image.fromarray(a);im.save(M+f'ciel_{s}.webp',quality=86,method=6);im.resize((2048,555),Image.LANCZOS).save(M+f'ciel_{s}p.webp',quality=82,method=6)

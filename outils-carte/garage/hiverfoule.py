# habille la foule pour l'hiver : manteaux, tuques, mitaines, pantalons, bottes — à partir de notre propre image foule.webp
import numpy as np,colorsys
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as ndi
A=np.asarray(Image.open('jeu-essai/m/piste/foule.webp').convert('RGBA')).astype(float)/255
W,H=A.shape[1]//16,A.shape[0]//4;O=np.zeros_like(A)
hexs=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)])
MANT=['#b3231c','#1d3b6b','#2f5d3a','#23262b','#c9762b','#7a2a55','#2a7f8c','#d8c23a','#c14c7a','#4a3b2c','#5a6470','#1f4fa0','#8c2f2a','#33553a','#e0e2e4','#30343c']
TUQ=['#e9e9e9','#c4231c','#1d1f24','#f2c500','#2f8bff','#c4231c','#e9e9e9','#23262b','#6a3fb0','#e07b1a','#c4231c','#3ddc84','#1d3b6b','#e9e9e9','#b3231c','#f2c500']
PANT=['#1b1d22','#2b3340','#15171b','#2a2622','#20252e','#1d1f24','#262d3a','#30343c']
lum=lambda c:c@np.array([.3,.59,.11])
for i in range(16):
  for r in range(4):
    c=A[r*H:(r+1)*H,i*W:(i+1)*W].copy();a=c[...,3];m=a>.4
    if not m.any():continue
    ys,xs=np.where(m);y1=ys.max();L=ys if True else 0
    # le dessus de la tête : au milieu du corps, pas la main levée
    bas=(ys>y1-(8 if r else 20));cx=np.median(xs[bas]) if r else np.median(xs)
    col=m[:,int(cx)-4:int(cx)+5].any(1);y0=np.where(col)[0].min();h=y1-y0
    tt=(ys<y0+.10*h)&(np.abs(xs-cx)<13)&(ys>=y0);cx=np.median(xs[tt]) if tt.any() else cx
    if r==0:h_=h/.72
    else:h_=h
    Y,X=np.mgrid[0:H,0:W];l=lum(c[...,:3])
    cou=y0+.145*h_;han=y0+(.52*h_ if r else .40*h_);tete=(Y<cou)&(np.abs(X-cx)<.062*h_)
    corps=m&~tete&(Y<han);jam=m&(Y>=han)
    # le manteau est plus gros que le chandail
    big=ndi.binary_dilation(corps,iterations=1)&(Y<han+4)&~tete
    fond=ndi.gaussian_filter(np.where(corps,l,0),1.2)/(ndi.gaussian_filter(corps.astype(float),1.2)+1e-3)
    med=np.median(l[corps]) if corps.any() else .5;sh=np.clip(.55+.55*fond/(med+1e-3),.45,1.35)
    # des coutures de doudoune, un zip
    sh=sh*(1-.13*((Y-y0)%5==0))*(1-.25*(np.abs(X-cx)<.7)*(Y>cou+2)*(Y<han))
    o=np.zeros((H,W,4));mt=hexs(MANT[i]);o[big,:3]=np.clip(mt*sh[big][:,None],0,1);o[big,3]=1
    dj=ndi.binary_dilation(jam,iterations=1)&(Y>=han)&(Y<=y1)if r else jam
    fj=ndi.gaussian_filter(np.where(jam,l,0),1.)/(ndi.gaussian_filter(jam.astype(float),1.)+1e-3);mj=np.median(l[jam]) if jam.any() else .5
    p=hexs(PANT[(i*3+1)%8]);sj=np.clip(.75+.28*fj/(mj+1e-3),.6,1.25);k=dj&~big;o[k,:3]=np.clip(p*1.5*sj[k][:,None],0,1);o[k,3]=1
    bt=k&(Y>y1-.075*h_);o[bt,:3]=np.array([.10,.085,.075])*sj[bt][:,None]
    # la tête, comme avant
    t=m&tete;o[t]=c[t]
    # mitaines : le bout des bras (peau claire ou foncée, loin du centre ou en l'air)
    teinte=c[...,0]-c[...,2];peau=m&~tete&(Y<han)&(teinte>.10)&(np.abs(X-cx)>.03*h_)
    lab,n=ndi.label(peau)
    for q in range(1,n+1):
        z=lab==q
        if z.sum()>6:
            yy,xx=np.where(z);t0=yy.min() if r>1 else yy.max();d=np.abs(yy-t0)<.05*h_;zz=np.zeros_like(z);zz[yy[d],xx[d]]=1;zz=ndi.binary_dilation(zz,iterations=1)&~tete;o[zz,:3]=hexs(TUQ[(i+5)%16])*.8;o[zz,3]=1
    im=Image.fromarray((o*255).astype(np.uint8)).resize((W*4,H*4),Image.LANCZOS);d=ImageDraw.Draw(im);S=4;w=.058*h_;tq=tuple((hexs(TUQ[i])*235).astype(int))+(255,);tf=tuple((hexs(TUQ[i])*165).astype(int))+(255,)
    top=y0-.012*h_;d.pieslice([(cx-w)*S,top*S,(cx+w)*S,(top+.115*h_)*S],180,360,fill=tq);d.rounded_rectangle([(cx-w-.3)*S,(top+.043*h_)*S,(cx+w+.3)*S,(top+.066*h_)*S],3,fill=tf)
    if i%3!=1:d.ellipse([(cx-.02*h_)*S,(top-.028*h_)*S,(cx+.02*h_)*S,(top+.012*h_)*S],fill=(238,238,238,255))
    # le foulard
    if i%2==0:d.rounded_rectangle([(cx-w*.95)*S,(cou-.018*h_)*S,(cx+w*.95)*S,(cou+.014*h_)*S],6,fill=tf)
    O[r*H:(r+1)*H,i*W:(i+1)*W]=np.asarray(im.resize((W,H),Image.LANCZOS)).astype(float)/255
o=Image.fromarray((O*255).astype(np.uint8));o.save('jeu-essai/m/piste/foule_hiver.webp',quality=84,method=6)
b=Image.new('RGB',o.size,(205,215,225));b.paste(o,(0,0),o);b.save('/tmp/im/pl.jpg',quality=90)

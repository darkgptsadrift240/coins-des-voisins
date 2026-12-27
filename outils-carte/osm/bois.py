# à travers bois : le chemin le moins dur à pied, sans suivre de route (pente, densité du bois, eau) ; traverser une rivière coûte cher mais c'est permis
import sys;sys.path.insert(0,'/home/claude/osm')
import json,math,numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.graph import MCP_Geometric
Image.MAX_IMAGE_PIXELS=None
Q='/home/claude/drift/jeu-essai/q/';D=json.load(open(Q+'carte2.json'));N=np.array(Image.open(Q+'nature.png')).astype(float);h,w=N.shape[:2]
NX,NZ,x0,z0,pas,base,ech=D['relief'][:7];R=np.array(Image.open(Q+'relief.png'));H=(R[...,0].astype(int)*256+R[...,1])/20.+150
X=np.arange(w)*8-4200+4;Z=np.arange(h)*8-12900+4;gi=(X-x0)/pas;gj=(Z-z0)/pas;HH=nd.map_coordinates(H,np.meshgrid(gj,gi,indexing='ij'),order=1,mode='nearest')
gz,gx=np.gradient(HH,8.);pente=np.hypot(gx,gz);bois=N[...,2]/8;eau=(N[...,0]-128)/2
# lacs : grosses taches d'eau larges ; rivière : le reste
E=eau<0;larg=nd.distance_transform_edt(E)*8*2;lab,n=nd.label(E);lac=np.zeros_like(E)
large=nd.maximum(larg,lab,index=np.arange(n+1));lac=E&(nd.binary_opening(E,iterations=6))
cout=1/(np.exp(-3.5*np.abs(pente+.05))*1.1)            # Tobler : secondes par mètre, à peu près
cout*=1+np.clip(bois/14,0,1)*.9                          # bois dense : presque deux fois plus lent
cout*=np.where(pente>.62,6,1)                            # trop à pic
cout=np.where(E,cout*0+14,cout);cout=np.where(lac,400,cout)
# près des maisons : on évite de couper dans les cours
M=np.zeros((h,w),bool)
for m in D['maisons']:
    i,j=int((m[0]/10+4200)/8),int((m[1]/10+12900)/8)
    if 0<=i<w and 0<=j<h:M[j,i]=True
cout*=np.where(nd.distance_transform_edt(~M)*8<28,2.2,1)
P=lambda x,z:(int((z+12900)/8),int((x+4200)/8));dep=P(-74,-45)
mcp=MCP_Geometric(cout);C,_=mcp.find_costs([dep])
def simp(p,e=9):
    if len(p)<3:return p
    a,b=p[0],p[-1];l=math.hypot(b[0]-a[0],b[1]-a[1]) or 1;m,k=0,0
    for i in range(1,len(p)-1):
        d=abs((b[0]-a[0])*(a[1]-p[i][1])-(a[0]-p[i][0])*(b[1]-a[1]))/l if l>.5 else math.hypot(p[i][0]-a[0],p[i][1]-a[1])
        if d>m:m,k=d,i
    return simp(p[:k+1],e)[:-1]+simp(p[k:],e) if m>e else [a,b]
B={'E':[(j,w-4) for j in range(P(0,-3600)[0],P(0,3600)[0])],'O':[(j,3) for j in range(P(0,-3000)[0],P(0,3600)[0])],'N':[(4,i) for i in range(40,w-40)],'S':[(h-4,i) for i in range(40,w-40)]};F=[]
for k,L in B.items():
    f=min(L,key=lambda q:C[q]);t=mcp.traceback(f);pts=[(X[i],Z[j]) for j,i in t];alt=[HH[j,i] for j,i in t]
    km=sum(math.hypot(a[0]-b[0],a[1]-b[1]) for a,b in zip(pts,pts[1:]))/1000;up=0;s=nd.gaussian_filter1d(alt,3);up=sum(max(0,b-a) for a,b in zip(s,s[1:]))
    g=[];i=0
    while i<len(t):
        if E[t[i]]:
            j=i
            while j<len(t) and E[t[j]]:j+=1
            g.append([round(pts[(i+j)//2][0]),round(pts[(i+j)//2][1]),round((j-i)*8.5)]);i=j
        i+=1
    F.append(dict(id='B'+k,km=round(km,1),monte=round(up),haut=round(max(alt)),h=round(C[f]*8/3600*1.0,1),gues=g,p=[[round(a),round(b)] for a,b in simp(pts)]));print(F[-1]['id'],F[-1]['km'],'km +',F[-1]['monte'],'haut',F[-1]['haut'],'heures',F[-1]['h'],'gués',g,'fin',F[-1]['p'][-1],len(F[-1]['p']))
json.dump(F,open('/home/claude/osm/bois.json','w'))

import sys,io,json
exec(open('/home/claude/ez/cuisson/voir.py').read().split("if __name__")[0])
from PIL import Image;import numpy as np
from scipy import ndimage as nd
OUT='/home/claude/drift/jeu-essai/m/arbres/';import os;os.makedirs(OUT,exist_ok=True)
def reduire(im,w,h):
    a=np.asarray(im).astype(np.float32)/255;a[...,:3]*=a[...,3:];H,W=a.shape[:2];fy,fx=H//h,W//w;a=a[:h*fy,:w*fx].reshape(h,fy,w,fx,4).mean((1,3));return a
def saigner(p,s=.12):
    m=p[...,3]>s
    if not m.any():return p
    i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);o=p.copy();o[...,:3]=p[i[0],i[1],:3];return o
async def main():
    async with async_playwright() as pw:
        b,p=await page(pw,9302)
        for s in map(int,sys.argv[1]):
            print(s,await p.evaluate('s=>__c.preparer(s)',s),flush=True);A=np.zeros((1536,2304,4),np.float32);N=np.zeros((768,1152,4),np.float32);PX=1536 if s==0 else 1024
            for k in range(6):
                co=k>=3;cw=128 if co else 256;x0=1536 if co else 0;q=k%3
                for e in(0,1):
                    for i in range(6):
                        y,x=(q*2+e)*256,x0+i*cw
                        for mode in(1,2):
                            d=await p.evaluate('([k,i,e,m,px])=>__c.vue(k,i,e,m,px)',[k,i,e,mode,PX]);im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA')
                            if mode==1:
                                c=reduire(im,cw,256);c[...,:3]/=np.maximum(c[...,3:],1e-4);A[y:y+256,x:x+cw]=saigner(c)
                            else:
                                c=reduire(im,cw//2,128);c[...,:3]/=np.maximum(c[...,3:],1e-4);n=saigner(c);v=n[...,:3]*2-1;v/=np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-3);n[...,:3]=v*.5+.5;N[y//2:y//2+128,x//2:x//2+cw//2]=n
            al=(np.clip(A,0,1)*255+.5).astype(np.uint8);Image.fromarray(al,'RGBA').save(OUT+f'vues_{s}.webp',quality=80,alpha_quality=88,method=6,exact=True);Image.fromarray((np.clip(N[...,:3],0,1)*255+.5).astype(np.uint8),'RGB').save(OUT+f'normales_{s}.webp',quality=82,method=6)
            if s==2:
                for k in range(3):open(OUT+f'feuillu_{k}.bin','wb').write(base64.b64decode(await p.evaluate('k=>__c.bin(k)',k)))
            f=Image.new('RGBA',(2304,1536),(150,175,205,255));f.alpha_composite(Image.fromarray(al,'RGBA'));f.convert('RGB').resize((1536,1024)).save(f'/tmp/vues_{s}.jpg',quality=88);print('atlas',s,flush=True)
        await b.close()
asyncio.run(main())

# panneau Admin : l'image du signalement s'affiche, une fausse image non
exec(open('/home/claude/drift/t.py').read().split("async def main")[0].replace("directory='/home/claude/drift'","directory='/home/claude/complet/coins-des-voisins'"))
import json,base64,io
from PIL import Image
f=io.BytesIO();Image.new('RGB',(200,120),'#335577').save(f,'WEBP',quality=20);IMG='data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
async def main():
    servir(8885)
    async with async_playwright() as pw:
        b=await pw.chromium.launch();c=await b.new_context(viewport={'width':900,'height':800});p=await c.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)[:200]))
        rows=[{'id':'bogue_1_a','payload':{'t':1766480000000,'sorte':'bogue','txt':'La table flotte','nom':'Essai','ou':'Jeu · bord de l’eau (2406, -1)','app':'Windows','err':[],'img':IMG}},{'id':'bogue_2_b','payload':{'t':1766480000000,'sorte':'bogue','txt':'Vilain','nom':'X','ou':'','app':'','err':[],'img':'data:image/svg+xml;base64,PHN2Zz4=" onerror="window.PIRATE=1'}}]
        async def r_(r):
            u=r.request.url
            if 'supabase.co' in u:return await r.fulfill(status=200,content_type='application/json',body=json.dumps(rows if 'bogue' in u else []),headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'})
            if '127.0.0.1' in u:return await r.continue_()
            await r.abort()
        await c.route('**/*',r_);await p.goto('http://127.0.0.1:8885/index.html',wait_until='domcontentloaded');await p.wait_for_timeout(3000)
        r=await p.evaluate("""async()=>{window.getCurrentUser=()=>({id:'u-fred',role:'admin',name:'Fred'});try{getCurrentUser=window.getCurrentUser}catch(e){}renderAll();await new Promise(r=>setTimeout(r,500));const d=document.getElementById('bg-box');if(!d)return'pas de boite';d.open=true;await new Promise(r=>setTimeout(r,900));return[d.querySelectorAll('.bg-item').length,d.querySelectorAll('.bg-img').length,!!window.PIRATE,d.querySelector('.bg-img')?.naturalWidth]}""");print(r);print('ok' if r==[2,1,False,200] else 'ÉCHEC','admin',err[:3]);await b.close()
asyncio.run(main())

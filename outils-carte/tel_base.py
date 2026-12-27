# tour complet au format téléphone (doigt)
import sys
exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def ouvrir(pw,port,larg=390,haut=760):
    servir(port);b=await pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=await b.new_context(viewport={'width':larg,'height':haut},device_scale_factor=1,has_touch=True,is_mobile=True);base=route_pour('jeu')
    async def route(r):
        u=r.request.url
        if 'cdn.jsdelivr.net' in u and 'three' in u:return await r.fulfill(path=R+('three.module.js' if u.endswith('three.module.js') else 'jsm/'+u.split('/jsm/')[1]),content_type='text/javascript')
        await base(r)
    await ctx.route('**/*',route);p=await ctx.new_page();await p.goto(f'http://127.0.0.1:{port}/jeu-essai/index.html',wait_until='domcontentloaded');await p.wait_for_function('!!window.__j && __j.items.dehors.length>5',timeout=90000,polling=500);await p.wait_for_function('!!__j.persos.dehors.reel',timeout=120000,polling=500);return b,p

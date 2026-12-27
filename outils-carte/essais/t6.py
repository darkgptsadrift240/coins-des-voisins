exec(open('/home/claude/drift/t.py').read().split("async def main")[0])
async def main():
    async with async_playwright() as pw:
        b,p=await ouvrir(pw,8874);ev=p.evaluate;er=[];p.on('pageerror',lambda e:er.append(str(e)[:300]))
        n=await ev("()=>{for(let i=0;i<10;i++)__j.ajouter('bbq');const c=k=>__j.items.dehors.filter(g=>g.userData.cle===k).length;const a=c('bbq');for(let i=0;i<30;i++)__j.ajouter('adirondack');const t={bbq:a,chaises:c('adirondack')};for(const k in __j.defs)if(!__j.defs[k].mur)for(let i=0;i<4;i++)__j.ajouter(k);t.total=__j.items.dehors.length;return t}");ok('2 BBQ, 8 chaises, 90 en tout',n['bbq']==2 and n['chaises']==8 and n['total']<=90,n);print(n)
        await ev("async()=>{await __j.visite}");ok('aucune erreur',not er,er);print(f'{sum(B)}/{len(B)}');await b.close()
asyncio.run(main())

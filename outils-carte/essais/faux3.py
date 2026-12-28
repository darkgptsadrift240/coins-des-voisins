# Fausse Supabase adossée à un vrai PostgreSQL local : les règles RLS s'appliquent pour vrai.
import asyncio,urllib.request,urllib.error,subprocess,json,re,uuid,urllib.parse,datetime,threading,http.server,functools
B='/usr/lib/postgresql/16/bin'; D='/tmp/pgcomptes'
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=__import__('os').environ.get('SITE','/tmp/site2'));H.log_message=lambda *a:None
TW=open('/opt/npm-tools/node_modules/@zenuml/core/dist/vendor/tailwindcss/tailwindcss.js','rb').read()
JOURNAL=[]; POIDS={}; JETONS={}; RENOUV={}
def servir(port):
    s=http.server.ThreadingHTTPServer(('127.0.0.1',port),H);threading.Thread(target=s.serve_forever,daemon=True).start()
def sql(q,uid=None,role=None):
    tete=''
    if role: tete=f"set role {role}; set request.jwt.claim.sub='{uid or ''}'; "
    r=subprocess.run(['psql','-X','-q','-t','-A','-U','postgres','-h',D,'-p','5498','-d','postgres','-v','ON_ERROR_STOP=1','-f','-'],input=tete+q,capture_output=True,text=True)
    return r.returncode,r.stdout.strip(),r.stderr.strip()
def lit(v): return 'null' if v is None else "'"+str(v).replace("'","''")+"'"
def demarrer(avec_comptes=True):
    subprocess.run(f"su postgres -c '{B}/pg_ctl -D {D}/d stop -m immediate' >/dev/null 2>&1; rm -rf {D}; mkdir {D}; chown postgres {D}; su postgres -c '{B}/initdb -D {D}/d -E UTF8 -A trust' >/dev/null && su postgres -c \"{B}/pg_ctl -D {D}/d -o '-k {D} -p 5498 -c listen_addresses=' -l {D}/log -w start\" >/dev/null",shell=True,check=True,cwd='/tmp')
    base=open('/home/claude/garde/sql/essai_comptes.sql').read().split('create role anon;',1)[1].split('insert into voisins_state')[0]
    base='create role anon;'+base
    open('/tmp/base.sql','w').write(base)
    subprocess.run(['psql','-X','-q','-U','postgres','-h',D,'-p','5498','-d','postgres','-v','ON_ERROR_STOP=1','-f','/tmp/base.sql'],check=True,capture_output=True)
    sql("create table auth.courriels(courriel text primary key, id uuid)")
    sql("insert into public.voisins_state values('riviere_montmorency_main','{\"users\":[]}',now()) on conflict do nothing")
    appliquer('refus.sql')
    if avec_comptes: appliquer('comptes.sql')
def appliquer(nom):
    subprocess.run(['psql','-X','-q','-U','postgres','-h',D,'-p','5498','-d','postgres','-v','ON_ERROR_STOP=1','-f','/home/claude/garde/sql/'+nom],check=True,capture_output=True)
def arreter():
    subprocess.run(f"su postgres -c '{B}/pg_ctl -D {D}/d stop -m immediate' >/dev/null 2>&1",shell=True,cwd='/tmp')
def jetons(uid):
    a='jeton-'+uuid.uuid4().hex; r='renouv-'+uuid.uuid4().hex; JETONS[a]=uid; RENOUV[r]=uid
    return {'access_token':a,'refresh_token':r,'expires_in':3600,'user':{'id':uid}}
def erreur(err,uid):
    if 'permission denied' in err: return (401 if not uid else 403),{'code':'42501','message':err}
    if 'row-level security' in err: return 403,{'code':'42501','message':err}
    if 'duplicate key' in err: return 409,{'code':'23505','message':err}
    if 'does not exist' in err and 'relation' in err: return 404,{'code':'PGRST205','message':err}
    return 400,{'message':err}
def filtres(qs,cols):
    w=[]
    for k,v in qs.items():
        if k not in cols: continue
        if v.startswith('eq.'): w.append(f"{k}={lit(v[3:])}")
        elif v.startswith('like.'): w.append(f"{k} like {lit(v[5:].replace('*','%'))}")
    return ' where '+' and '.join(w) if w else ''
def rest(table,methode,qs,corps,uid,prefer):
    role='authenticated' if uid else 'anon'
    cols={'voisins_state':['id','payload','updated_at'],'membres':['id','code','nom','statut','role','porte','rue','cree'],'messages_prives':['id','de','a','contenu','lu','cree']}[table]
    if methode=='GET':
        sel=re.sub(r'(\w+):(\w+)->>(\w+)',r"\2->>'\3' as \1",qs.get('select','*')); ordre=''
        if 'order' in qs: c,_,s=qs['order'].partition('.'); ordre=f" order by {c} {'desc' if s=='desc' else 'asc'}"
        lim=f" limit {int(qs['limit'])}" if 'limit' in qs else ''
        rc,out,err=sql(f"select coalesce(json_agg(t),'[]') from (select {sel} from public.{table}{filtres(qs,cols)}{ordre}{lim}) t",uid,role)
        if rc: return erreur(err,uid)
        return 200,json.loads(out)
    if methode=='DELETE': q=f"delete from public.{table}{filtres(qs,cols)}"
    elif methode=='PATCH':
        sets=','.join(f"{k}={lit(json.dumps(v) if isinstance(v,(dict,list)) else v)}" for k,v in corps.items())
        q=f"update public.{table} set {sets}{filtres(qs,cols)}"
    else:
        lignes=corps if isinstance(corps,list) else [corps]; q=''
        for x in lignes:
            k=list(x); vals=','.join(lit(json.dumps(x[c]) if isinstance(x[c],(dict,list)) else x[c]) for c in k)
            q+=f"insert into public.{table}({','.join(k)}) values({vals})"
            if 'merge-duplicates' in prefer: q+=' on conflict (id) do update set '+','.join(f"{c}=excluded.{c}" for c in k if c!='id')
            q+=';'
    rc,out,err=sql(q,uid,role)
    if rc: return erreur(err,uid)
    if methode=='POST' and 'return=representation' in prefer:
        rc,out,err=sql(f"select coalesce(json_agg(t),'[]') from (select {qs.get('select','*')} from public.{table} where id in ({','.join(lit(x['id']) for x in lignes)})) t",uid,role);return 201,json.loads(out or '[]')
    return (201 if methode=='POST' else 204),None
def authentifier(chemin,methode,qs,corps,uid):
    if chemin=='signup':
        u=str(uuid.uuid4()); e=corps['email']
        rc,out,err=sql(f"select 1 from auth.courriels where courriel={lit(e)}")
        if out: return 422,{'msg':'User already registered'}
        rc,out,err=sql(f"begin; insert into auth.users(id,raw_user_meta_data,encrypted_password) values('{u}',{lit(json.dumps(corps.get('data') or {}))},extensions.crypt({lit(corps['password'])},extensions.gen_salt('bf'))); insert into auth.courriels values({lit(e)},'{u}'); commit")
        if rc: return 500,{'msg':'Database error saving new user'}
        return 200,jetons(u)
    if chemin=='token' and qs.get('grant_type')=='password':
        rc,out,err=sql(f"select u.id from auth.users u join auth.courriels c on c.id=u.id where c.courriel={lit(corps['email'])} and u.encrypted_password=extensions.crypt({lit(corps['password'])},u.encrypted_password)")
        if not out: return 400,{'error':'invalid_grant'}
        return 200,jetons(out)
    if chemin=='token':
        u=RENOUV.pop(corps.get('refresh_token'),None)
        return (200,jetons(u)) if u else (400,{'error':'invalid_grant'})
    if chemin=='user' and methode=='PUT' and uid:
        sql(f"update auth.users set encrypted_password=extensions.crypt({lit(corps['password'])},extensions.gen_salt('bf')) where id='{uid}'")
        return 200,{'id':uid}
    return 404,{}
def rpc(nom,corps,uid,role):
    def v(x):
        if x is None: return 'null'
        if isinstance(x,bool): return str(x).lower()
        if isinstance(x,list): return 'array['+','.join(lit(y) for y in x)+']::text[]'
        if isinstance(x,dict): return lit(json.dumps(x))+'::jsonb'
        return lit(x)
    rc,out,err=sql(f"select to_json(public.{nom}({','.join(k+' => '+v(x) for k,x in corps.items())}))",uid,role)
    if rc: return erreur(err,uid)
    return (200,json.loads(out)) if out else (204,None)
FONCTION={'port':0}
ENTETES={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
def route_pour(nom):
    async def route(r):
        q=r.request; u=q.url
        if '127.0.0.1' in u: return await r.continue_()
        if 'cdn.tailwindcss.com' in u: return await r.fulfill(body=TW,content_type='application/javascript')
        p=urllib.parse.urlsplit(u); qs=dict(urllib.parse.parse_qsl(p.query))
        if p.path.startswith('/functions/v1/'):
            if not FONCTION['port']: JOURNAL.append((nom,q.method,p.path[1:],'',404,False)); return await r.fulfill(status=404,json={'code':'NOT_FOUND'},headers=ENTETES)
            h={k:v for k,v in (await q.all_headers()).items() if k in('authorization','apikey','content-type')}; h['origin']='https://darkgptsadrift240.github.io'
            def aller():
                try:
                    with urllib.request.urlopen(urllib.request.Request(f"http://127.0.0.1:{FONCTION['port']}/",data=q.post_data.encode() if q.post_data else None,method=q.method,headers=h),timeout=20) as x: return x.status,x.read()
                except urllib.error.HTTPError as e: return e.code,e.read()
            code,rep=await asyncio.get_event_loop().run_in_executor(None,aller)
            JOURNAL.append((nom,q.method,p.path[1:],(q.post_data or '')[:120],code,'authorization' in h))
            return await r.fulfill(status=code,body=rep,headers={**ENTETES,'content-type':'application/json'})
        if not (p.path.startswith('/rest/v1/') or p.path.startswith('/auth/v1/')): return await r.abort()
        if q.method=='OPTIONS': return await r.fulfill(status=200,headers=ENTETES)
        bearer=(await q.all_headers()).get('authorization','')[7:]
        uid=JETONS.get(bearer)
        corps=q.post_data_json if q.post_data else None
        if p.path.startswith('/auth/v1/'):
            code,rep=authentifier(p.path[9:],q.method,qs,corps or {},uid)
        elif p.path.startswith('/rest/v1/rpc/push_'):
            code,rep=rpc(p.path[13:],corps or {},uid,'authenticated' if uid else 'anon')
        elif p.path.startswith('/rest/v1/rpc/mot_de_passe_temporaire'):
            rc,out,err=sql(f"select public.mot_de_passe_temporaire({lit(corps['qui'])},{lit(corps['nouveau'])})",uid,'authenticated' if uid else 'anon')
            code,rep=erreur(err,uid) if rc else (204,None)
        else:
            table=p.path[9:]
            code,rep=rest(table,q.method,qs,corps,uid,(await q.all_headers()).get('prefer',''))
        JOURNAL.append((nom,q.method,p.path[1:],p.query[:80],code,bool(uid)))
        if code>=400 and q.method=='POST' and 'voisins_state' in p.path:
            x=corps if isinstance(corps,list) else [corps]
            print('REFUS',nom,[r.get('id') for r in x],str(rep)[:200],'statut:',sql(f"select m.statut from public.membres m where m.id='{uid}'")[1],flush=True)
        POIDS[nom]=POIDS.get(nom,0)+(len(json.dumps(rep)) if rep is not None else 0)
        if rep is None: return await r.fulfill(status=code,body='',headers=ENTETES)
        return await r.fulfill(status=code,json=rep,headers=ENTETES)
    return route

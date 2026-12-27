# q/reserve.bin = tout ce qui est réservé à l'administrateur, chiffré (AES-256-GCM). La clé va seulement dans la base, rangée « bogue_carte_admin ».
import json,os,gzip,base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
K='/home/claude/nature/cle.bin'
if not os.path.exists(K):open(K,'wb').write(AESGCM.generate_key(256));os.chmod(K,0o600)
k=open(K,'rb').read();a=json.load(open('/home/claude/nature/admin.json'));c=json.load(open('/home/claude/osm/admin.json'))['carte'];p=json.load(open('/home/claude/osm/plan.json'))
d=gzip.compress(json.dumps({'chasse':a['chasse'],'usages':a['usages'],'survie':a['survie'],'plan':p,'carte':c},ensure_ascii=False,separators=(',',':')).encode(),9);iv=os.urandom(12)
b=iv+AESGCM(k).encrypt(iv,d,b'chezmoi');open('/home/claude/drift/jeu-essai/q/reserve.bin','wb').write(b);print('réserve',len(b),'octets')

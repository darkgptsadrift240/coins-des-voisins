#!/bin/bash
# cherche les noms jamais définis dans tout le jeu (index.html compris)
D=${1:-/home/claude/drift/jeu-essai}; T=/tmp/noms; rm -rf $T; mkdir -p $T; cp $D/*.js $T/
python3 - "$D" <<'P'
import re,sys
s=open(sys.argv[1]+'/index.html').read()
for i,m in enumerate(re.findall(r'<script type="module">(.*?)</script>',s,re.S)): open('/tmp/noms/_index%d.js'%i,'w').write(m)
P
cd /home/claude/npm3 && npx eslint --no-eslintrc -c .eslintrc.json --resolve-plugins-relative-to . --ext .js $T -f unix 2>&1 | grep -v "^$" | sed 's#/tmp/noms/##' | cut -c1-170 | head -${2:-30}

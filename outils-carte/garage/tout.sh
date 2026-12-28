#!/bin/bash
# tous les essais, à la file ; résultat dans /tmp/tout.txt
cd /home/claude/drift; : > /tmp/tout.txt
for t in ${@:-gar_t ver dy2 li es me va2 fumee}; do echo "== $t" >> /tmp/tout.txt; timeout 420 ./va.sh $t.py 400 2>&1 | grep -v "^  ok\|agent-proxy\|accounts.google\|Allowed domains\|If a host\|README" >> /tmp/tout.txt; done; echo FINI >> /tmp/tout.txt

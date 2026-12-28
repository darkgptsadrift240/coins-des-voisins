#!/bin/bash
cd /home/claude/drift; : > /tmp/tg.txt
for t in gar_t ver dy2 li; do echo "== $t" >> /tmp/tg.txt; timeout 150 ./va.sh $t.py 140 2>&1 | grep -v "^  ok" >> /tmp/tg.txt; done; echo FINI >> /tmp/tg.txt

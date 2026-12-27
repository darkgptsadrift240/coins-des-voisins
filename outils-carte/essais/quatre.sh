#!/bin/bash
# quatre.sh sortie "saison qualité heure" ×N -- vues… : photos deux par deux, pis un montage
O=$1; shift; C=(); while [ "$1" != "--" ]; do C+=("$1"); shift; done; shift
cd /home/claude/drift; i=0
for c in "${C[@]}"; do set -- $c "$@" ; a=$1; b=$2; h=$3; shift 3; (timeout 290 python3 /tmp/vp4.py $a $b $h "$@" 2>&1 | grep -v "HTTP/1" | grep -v "code 404" | tail -4 | sed "s/^/$a$b$h /") & i=$((i+1)); [ $((i%2)) = 0 ] && wait; done; wait
python3 - "$O" "${C[@]}" -- "$@" <<'P'
import sys
from PIL import Image
a=sys.argv[1:];o=a[0];k=a.index('--');C=a[1:k];V=[v.split('@')[0] for v in a[k+1:]]
F=[f'/tmp/v_{n}_{c.split()[0]}{c.split()[2][0]}{c.split()[1]}.jpg' for c in C for n in V]
w=2 if len(F)>1 else 1;h=(len(F)+w-1)//w
m=Image.new('RGB',(960*w,540*h))
for i,f in enumerate(F):m.paste(Image.open(f).resize((960,540)),(i%w*960,i//w*540))
m.save(o,quality=90)
P

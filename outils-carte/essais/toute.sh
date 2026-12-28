# roule une liste de tests un par un, garde un résumé
cd /home/claude/drift; for t in "$@"; do f=t$t.py; [ -f $f ] || continue; r=$(timeout 420 python3 $f 2>&1 | grep -a -v "HTTP/1\|code 404\|^C \|^CON" | grep -a "CHEC\|Error\|^[0-9]* \?/ \?[0-9]*$" | cut -c1-260 | head -8); echo "=== $t ${r:-rien à redire}"; done >> /tmp/w/tous_$SUF.txt; echo FINI >> /tmp/w/tous_$SUF.txt

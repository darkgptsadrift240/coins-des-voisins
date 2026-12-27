cd /home/claude/drift; for t in "$@"; do echo "== $t"; timeout 900 python3 $t.py 2>&1 | grep -v "HTTP/1.1\|code 404\|  ok"; done; echo TERMINE

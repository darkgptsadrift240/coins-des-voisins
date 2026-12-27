cd /home/claude/osm; for s in faire relief carte fusion fusion2 relief final eau; do echo "== $s"; python3 $s.py || { echo RATÉ $s; exit 1; }; done; echo FINI

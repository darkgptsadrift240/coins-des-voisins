#!/bin/bash
# publier.sh "message" : vérifie que personne d'autre a envoyé quelque chose, note le retour en arrière, met en ligne
set -e; cd /home/claude/coins-des-voisins; git fetch -q origin main
if [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then echo "QUELQU'UN D'AUTRE A ENVOYÉ :"; git log --oneline HEAD..origin/main | head; exit 1; fi
echo "$(date '+%F %T') $(git rev-parse HEAD)" >> /home/claude/drift/retour_arriere.txt
bash /home/claude/drift/mettre_en_ligne.sh "$1"

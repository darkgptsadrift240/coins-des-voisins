#!/bin/bash
# copie le jeu dans le site, marque la version (pour que le navigateur prenne tout neuf), pousse, pis attend GitHub
set -e
cd /home/claude/coins-des-voisins; cp -a "${SRC:-/home/claude/drift/jeu-essai}/." jeu-essai/; V=$(date +%y%m%d%H%M)
sed -i -E "s#from '\./([a-z0-9_]+)\.js(\?v=[0-9]+)?'#from './\1.js?v=$V'#g" jeu-essai/*.js jeu-essai/index.html
sed -i -E "s#import\('\./([a-z0-9_]+)\.js(\?v=[0-9]+)?'\)#import('./\1.js?v=$V')#g" jeu-essai/*.js jeu-essai/index.html
sed -i -E "s#src=\"([a-z0-9_]+)\.js\?v=[0-9]+\"#src=\"\1.js?v=$V\"#g" jeu-essai/telescope.html
grep -c "?v=$V" jeu-essai/index.html
git add -A; git -c user.name="$(git log -1 --format=%an)" -c user.email="$(git log -1 --format=%ae)" commit -qm "$1"; git push -q origin main; H=$(git rev-parse --short=7 HEAD); echo "poussé $H"
for i in $(seq 40); do s=$(gh api repos/darkgptsadrift240/coins-des-voisins/actions/runs?per_page=1 --jq '.workflow_runs[0]|.status+" "+(.conclusion//"")+" "+.head_sha[0:7]' 2>&1); case "$s" in "completed "*"$H") break;; esac; sleep 6; done; echo "$s"

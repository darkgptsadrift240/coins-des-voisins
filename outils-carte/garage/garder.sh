#!/bin/bash
# garder.sh "message" : sauvegarde de mon travail sur la branche garage-wip (rien en ligne)
set -e; W=/home/claude/wt_garage; cd /home/claude/coins-des-voisins
if [ ! -d $W ]; then if git ls-remote --exit-code origin refs/heads/garage-wip >/dev/null 2>&1; then git fetch -q --depth 1 origin garage-wip; git worktree add -q -B garage-wip $W FETCH_HEAD; else git worktree add -q -b garage-wip $W; fi; fi
cd $W; rm -rf /home/claude/wt_garage/jeu-essai; cp -a /home/claude/drift/jeu-essai jeu-essai; mkdir -p outils-carte/garage; cp /home/claude/drift/*.py /home/claude/drift/*.sh /home/claude/g3d/fb/base.py outils-carte/garage/
git add -A; git -c user.name="$(git log -1 --format=%an)" -c user.email="$(git log -1 --format=%ae)" commit -qm "$1" || true; git push -q origin garage-wip 2>&1 | tail -3; git log --oneline -1; git status -sb | head -1

#!/bin/bash
# va.sh essai.py [secondes] : roule un essai, sans le bruit
timeout "${2:-105}" python3 "$1" "${@:3}" 2>&1 | grep -v "agent-proxy\|accounts.google\|If a host that\|Allowed domains\|README.md\|^  File\|^    [~^]*$" | cut -c1-${LARGE:-420} | tail -${LIGNES:-60}

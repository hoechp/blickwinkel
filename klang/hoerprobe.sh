#!/bin/sh
# Baut die Hörprobe: das ganze Spiel mit den Klängen aus ~/arbeit/blickwinkel-klang, getrennt von der App, mit eigenem Spielstand. sh klang/hoerprobe.sh
cd "$(dirname "$0")/.." && Z=$HOME/apps/blickwinkel-hoerprobe && mkdir -p "$Z" && KLANG=$HOME/arbeit/blickwinkel-klang WEB=$Z PROBE=1 python3 bau.py && ls "$Z"

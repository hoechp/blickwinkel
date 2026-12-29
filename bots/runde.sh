#!/bin/sh
# Ein ganzer Messdurchgang (rund 30 s): Leiter, Bauarten, Karten und Regeln. sh bots/runde.sh
cd "$(dirname "$0")/.." && { python3 bots/bericht.py 160 GUT saat=20000 roh=bau/roh_gut.json; python3 bots/bericht.py 60 BAU_R BAU_G BAU_K BAU_W BAU_L BAU_S saat=7000 roh=bau/roh_bau.json; python3 bots/bericht.py 60 ANFAENGER MITTEL saat=5000; } | grep -v '^Bot\| s$'
cat bau/roh_gut.json bau/roh_bau.json > bau/roh_alle.json; python3 bots/bau.py bau/roh_gut.json; python3 bots/bau.py bau/roh_alle.json | tail -1

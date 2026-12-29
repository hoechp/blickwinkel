#!/bin/sh
# Baut und prüft alles. sh test/alles.sh · mit Zahl zusätzlich die ruhende SNES-Fassung: sh test/alles.sh 8
# Höchstens vier Prüfungen zugleich (für vier Kerne), die langen zuerst; farbige Welten voll in Handygröße in beiden Lagen, dann nur Maße auf kleinerem Schirm und Tablet
cd "$(dirname "$0")/.." && python3 bau.py || exit 1
rm -f bau/t[0-9]*
[ -n "$1" ] && { python3 snes/bau.py || exit 1; python3 test/snes.py $1 > bau/t30 2>&1 || touch bau/t30.f; }
L=bau/liste; nl -w2 -nrz -s' ' <<LISTE > $L
kern.py
geschichte.py
zaeh.py finger 1
zaeh.py lang
klang.py
skins.py
worte.py gelb
worte.py transparent
worte.py rot
worte.py gruen erklaerung
worte.py blau
welten.py gruen
bildlage.py
blick.py
bau.py transparent rot gruen
bau.py gelb blau
fallen.py
klappen.py transparent gelb
klappen.py rot blau
klappen.py gruen
welten.py rot
welten.py blau
welten.py gelb
welten.py rot 360 740
welten.py gelb 360 740
welten.py gruen 740 360
welten.py blau 740 360
hoch.py 740
hoch.py 640
handy.py
app.py
start.py
anzeige.py
warnung.py
probespiel.py
quer.py
platz.py
zaeh.py speicher
welten.py gruen 360 640 mass
welten.py gelb 720 330 mass
welten.py blau 360 640 mass
welten.py rot 720 330 mass
welten.py rot 360 640 mass
welten.py gelb 360 640 mass
welten.py gruen 640 330 mass
welten.py blau 640 330 mass
welten.py rot 800 1280 mass
welten.py gelb 800 1280 mass
welten.py blau 1280 800
LISTE
xargs -P4 -L1 sh -c 'n=$1; shift; python3 test/$* > bau/t$n 2>&1 || touch bau/t$n.f' x < $L
# Was unter Last durchfiel, bekommt allein eine zweite Gelegenheit; ein echter Fehler fällt wieder durch
while read -r n p; do [ -e bau/t$n.f ] && { echo "zweiter Versuch: $p"; python3 test/$p > bau/t$n 2>&1 < /dev/null && rm bau/t$n.f; }; done < $L
for i in $(cut -d' ' -f1 $L); do [ -s bau/t$i ] || { echo "FEHLT Prüfung $i ist nicht gelaufen"; touch bau/t$i.f; }; done
for i in bau/t[0-9]*; do case $i in *.f) ;; *) grep -hv 'HiROM\|^ *$' $i;; esac; done
F=$(ls bau/t*.f 2>/dev/null | tr '\n' ' '); [ -n "$F" ] && { echo "FEHLER in $F"; exit 1; }; echo 'ALLES GUT'

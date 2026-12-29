#!/bin/sh
# Prüft und stellt die App bereit (~/apps/blickwinkel). Das Handy holt sie sich beim nächsten Öffnen selbst. sh veroeffentliche.sh
cd "$(dirname "$0")" && sh test/alles.sh || { echo 'nicht veröffentlicht'; exit 1; }
Z=$HOME/apps/blickwinkel; mkdir -p "$Z"; i() { sed 's/.*"inhalt": "\([^"]*\)".*/\1/' "$1" 2>/dev/null; }
[ "$(i bau/web/fassung.json)" = "$(i "$Z/fassung.json")" ] && { echo 'nichts Neues'; exit 0; }
# Bilder und Klänge zuerst, sie heißen nach ihrem Inhalt; nicht mehr gebrauchte verschwinden am Ende
for o in b k; do mkdir -p "$Z/$o"; for d in bau/web/$o/*.*; do [ -e "$d" ] || continue; n=$(basename "$d"); [ -e "$Z/$o/$n" ] || { cp "$d" "$Z/$o/.$n" && mv "$Z/$o/.$n" "$Z/$o/$n"; } || exit 1; done; done
# fassung.json zuletzt: erst wenn alles andere liegt, bemerkt das Handy die neue Fassung
for d in symbol-192.png symbol-512.png symbol-voll-192.png symbol-voll-512.png manifest.json sw.js index.html fassung.json; do cp "bau/web/$d" "$Z/.$d" && mv "$Z/.$d" "$Z/$d" || exit 1; done
for o in b k; do for d in "$Z/$o"/*.*; do [ -e "$d" ] && [ ! -e "bau/web/$o/$(basename "$d")" ] && rm "$d"; done; done; echo "veröffentlicht: $(cat "$Z/fassung.json")"

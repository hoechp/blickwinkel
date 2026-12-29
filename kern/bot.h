/* Computerspieler als Teil des Spiels. Jeder Bot spielt auf einem eigenen Zustand mit den Mitteln eines Menschen:
   Er sieht Absichten, Angebote und Chancen, aber nie den kommenden Zufall. Ein Skin kann beliebig viele nebenher laufen lassen.
   Benutzung: ZP auf seinen Zustand setzen, bot_start(), dann je Aufruf von bot_zug() eine Entscheidung (im Kampf: eine Karte oder Rundenende). */
#ifndef BOT_H
#define BOT_H
#include "kern.h"
typedef struct { BotArt a; u32 r; i16 dpt; i16 plan_n, plan_i, blind, gefragt; unsigned char plan[24]; } Bot;
void bot_setze(Bot *b, const BotArt *a, u16 saat);        /* Charakter geben, Würfel stellen */
void bot_start(Bot *b, u16 art, u16 s1, u16 s2);          /* dazu eine neue Partie beginnen */
void bot_zug(Bot *b);
void bot_runde(Bot *b);                                   /* im Kampf gleich die ganze Runde */
void bot_bis(Bot *b, u16 begegnungen);                    /* spielen, bis so viele Begegnungen überstanden sind (oder zum Ende) */
extern const BotArt BOTS[]; 
#endif

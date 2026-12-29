; SNES-Technik der Textansicht: Start, Bildtakt, Textholen, Kopieren. Code läuft in Bank $C0 (HiROM), Daten kommen über Bank $80.
.p816
.smart off
.importzp sp
.import _haupt, __BSS_RUN__, __BSS_SIZE__
.export _t_warte, _t_hole, _t_kopie, _schirm, _txt
.exportzp _bildnr, _tasten, _k_von, _k_vb, _k_nach, _k_nb, _k_len
.segment "ZEROPAGE"
_bildnr: .res 2
_tasten: .res 2
z_fertig: .res 1
_k_von:  .res 2
_k_vb:   .res 2
_k_nach: .res 2
_k_nb:   .res 2
_k_len:  .res 2
.segment "BSS"
_schirm: .res 1792
_txt:    .res 256
.segment "TECHNIK"                      ; obere Hälfte, damit Start und Bildtakt in Bank 0 erreichbar sind
start:  sei
        clc
        xce
        rep #$38
        .a16
        .i16
        ldx #$01FF
        txs
        lda #$0000
        tcd
        sep #$30
        .a8
        .i8
        lda #$80
        pha
        plb
        lda #$01
        sta $420D                       ; schnelles ROM
        lda #$8F
        sta $2100
        stz $4200
        stz $420B
        stz $420C
        ldx #$01                        ; Bildregister auf null
:       stz $2100,x
        inx
        cpx #$34
        bne :-
        ldx #$0D
:       stz $2100,x                     ; Verschiebungen brauchen zwei Schreibzugriffe
        inx
        cpx #$15
        bne :-
        lda #$80
        sta $2115
        rep #$30
        .a16
        .i16
        lda #$0000                      ; unteres RAM leeren (Seite 1 = Stapel bleibt)
        ldx #$00FE
:       sta $0000,x
        dex
        dex
        bpl :-
        ldx #$1DFE
:       sta $0200,x
        dex
        dex
        bpl :-
        stz $2116                       ; Zeichen: 256 mal 8 Bytes, zweite Ebene leer
        sep #$20
        .a8
        ldx #$0000
:       lda f:$C1F800,x
        sta $2118
        stz $2119
        inx
        cpx #$0800
        bne :-
        ldx #$0000                      ; dieselben Zeichen weiß auf schwarz: zweite Ebene voll
:       lda f:$C1F800,x
        sta $2118
        lda #$FF
        sta $2119
        inx
        cpx #$0800
        bne :-
        sep #$30
        .a8
        .i8
        stz $2121                       ; 4 Paletten: normal, gewählt, blass, Karo
        ldx #$00
:       lda f:farben,x
        sta $2122
        inx
        cpx #$20
        bne :-
        stz $2105                       ; Modus 0, Ebene 1
        lda #$10                        ; Karte bei Wort $1000
        sta $2107
        stz $210B
        lda #$FF
        sta $210E
        lda #$03
        sta $210E
        lda #$01
        sta $212C
        lda #$00
        sta sp
        lda #$20
        sta sp+1
        lda #$81
        sta $4200
        cli
        jml f:$C00000 + dann
.segment "CODE"
        .a8
        .i8
dann:   lda #$0F
        pha
        jsr _t_warte0
        pla
        sta $2100
        jsr _haupt
:       bra :-
_t_warte0:
        lda _bildnr
:       cmp _bildnr
        beq :-
        rts
; void t_warte(u8 neu): neu = Schirmpuffer übertragen; kehrt nach dem nächsten Bildtakt zurück
_t_warte:
        sta z_fertig
        bra _t_warte0
; void t_hole(u16 nr): Text nr aus Bank $C1 nach txt
_t_hole:
        phx
        pha
        rep #$30
        .a16
        .i16
        pla
        asl
        tax
        lda f:$C10000,x
        tax
        ldy #$0000
        sep #$20
        .a8
:       lda f:$C10000,x
        sta _txt,y
        beq :+
        inx
        iny
        cpy #$00FF
        bne :-
        lda #$00
        sta _txt,y
:       sep #$30
        .a8
        .i8
        rts
; void t_kopie(void): k_len Bytes (gerade) von k_vb:k_von nach k_nb:k_nach
_t_kopie:
        rep #$30
        .a16
        .i16
        ldy _k_len
:       dey
        dey
        lda [_k_von],y
        sta [_k_nach],y
        cpy #$0000
        bne :-
        sep #$30
        .a8
        .i8
        rts
.segment "TECHNIK"
        .a8
        .i8
nmi:    rep #$30
        .a16
        .i16
        pha
        phx
        phy
        phb
        sep #$20
        .a8
        lda #$80
        pha
        plb
        lda $4210
        lda z_fertig
        beq :+
        rep #$20
        .a16
        lda #$1000
        sta $2116
        lda #$1801                      ; zwei Register abwechselnd: $2118/$2119
        sta $4300
        lda #_schirm
        sta $4302
        lda #1792
        sta $4305
        sep #$20
        .a8
        stz $4304
        lda #$01
        sta $420B
        stz z_fertig
:       lda $4212
        and #$01
        bne :-
        rep #$20
        .a16
        lda $4218
        sta _tasten
        inc _bildnr
        plb
        ply
        plx
        pla
        rti
leer:   rti
farben: .word $7FFF, $0000, $0000, $7FFF,  $7FFF, $0000, $0000, $7FFF,  $7FFF, $4A52, $0000, $0000,  $7FFF, $6318, $0000, $0000
.segment "KOPF"
        .byte "TRANSPARENT PROTOTYP "
        .byte $31, $02, $08, $03, $01, $00, $00     ; HiROM schnell; ROM+RAM+Batterie; 256 KB; 8 KB; NTSC
        .word $FFFF, $0000
        .word 0, 0
        .addr leer, leer, leer, nmi, 0, leer
        .word 0, 0
        .addr leer, 0, leer, leer, start, leer

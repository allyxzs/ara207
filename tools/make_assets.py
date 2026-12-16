#!/usr/bin/env python3
"""Gera print.png e demo.gif do ARA 207 (PIL) refletindo a UI lima neon."""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ASSETS = os.path.join(ROOT, "assets")
W, H = 1200, 750
BG, LIMA, SOFT, MUTED, CARD = (5,7,2), (163,230,53), (247,254,231), (190,242,100), (18,32,6)

def fonte(tam, bold=False):
    p = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    return ImageFont.truetype(p, tam) if os.path.exists(p) else ImageFont.load_default()

def pill(d, x, y, texto, on=False):
    f = fonte(17, on); tw = d.textlength(texto, font=f)
    d.rounded_rectangle([x, y, x+tw+36, y+38], 19, fill=LIMA if on else (26,46,5),
                        outline=None if on else (90,140,30))
    d.text((x+18, y+8), texto, font=f, fill=(26,46,5) if on else (217,249,157))
    return x + tw + 48

def desenhar(segundos=45*60, progresso=1.0):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img, "RGBA")
    for r in range(420, 0, -20):
        d.ellipse([W-200-r, -320-r, W-200+r, -320+r], fill=(163,230,53,4))
    x = 56
    for i, t in enumerate(["ARA 207", "Pauta · Tempo · Decisões", "Local · 127.0.0.1:2070"]):
        x = pill(d, x, 42, t, on=(i == 0))
    d.text((56, 108), "Reuniões ", font=fonte(56, True), fill=SOFT)
    d.text((56 + d.textlength("Reuniões ", font=fonte(56, True)), 108), "Produtivas", font=fonte(56, True), fill=LIMA)
    d.text((56, 182), "Pauta, tempo e decisões registradas — o relógio manda.", font=fonte(20), fill=MUTED)
    # cronômetro herói
    d.rounded_rectangle([56, 248, 500, 656], 26, fill=CARD, outline=(70,120,25))
    d.text((278, 282), "CRONÔMETRO DA REUNIÃO", font=fonte(15, True), fill=LIMA, anchor="ma")
    relogio = f"{segundos//60}:{segundos%60:02d}"
    d.text((278, 330), relogio, font=fonte(104, True), fill=SOFT, anchor="ma")
    d.text((278, 478), "100/100 · Reunião enxuta e decidível", font=fonte(19, True), fill=(217,249,157), anchor="ma")
    d.text((278, 514), "6 pessoas · custo 4,5 h · folga 5 min", font=fonte(17), fill=MUTED, anchor="ma")
    d.rounded_rectangle([158, 566, 398, 620], 27, fill=LIMA)
    d.text((278, 579), "▶ Começar", font=fonte(20, True), fill=(26,46,5), anchor="ma")
    # linha do tempo
    d.rounded_rectangle([532, 248, 1144, 656], 26, fill=CARD, outline=(70,120,25))
    d.text((564, 274), "LINHA DO TEMPO DA PAUTA", font=fonte(15, True), fill=LIMA)
    itens = [("0–5 MIN · INFORME", "Abertura e objetivo", "Ana", 0.11),
             ("5–20 MIN · DECISÃO", "Prioridades da semana", "Bruno", 0.33),
             ("20–35 MIN · DECISÃO", "Bloqueio do lançamento", "Carla", 0.33),
             ("35–40 MIN · DISCUSSÃO", "Riscos e próximos passos", "Ana", 0.11)]
    d.line([592, 330, 592, 600], fill=(90,140,30), width=3)
    for i, (quando, tema, quem, frac) in enumerate(itens):
        y = 326 + i * 74
        d.ellipse([584, y+4, 600, y+20], fill=LIMA)
        d.text((620, y), quando, font=fonte(13, True), fill=LIMA)
        d.text((620, y+18), tema, font=fonte(20, True), fill=SOFT)
        d.text((980, y+20), quem, font=fonte(16), fill=MUTED)
        d.rounded_rectangle([620, y+48, 1090, y+58], 5, fill=(26,46,5))
        d.rounded_rectangle([620, y+48, 620+int(470*frac*progresso), y+58], 5, fill=LIMA)
    d.text((56, 700), "ARA 207 · local e privado · nenhuma ata sai da sua máquina", font=fonte(16), fill=(132,204,22))
    return img

os.makedirs(ASSETS, exist_ok=True)
desenhar().save(os.path.join(ASSETS, "print.png"))
tempos = [45*60, 44*60+32, 43*60+58, 42*60+15, 40*60, 38*60+45, 38*60+45]
quadros = [desenhar(t, p) for t, p in zip(tempos, (0.2, 0.4, 0.6, 0.8, 0.95, 1.0, 1.0))]
quadros[0].save(os.path.join(ASSETS, "demo.gif"), save_all=True, append_images=quadros[1:],
                duration=420, loop=0)
print("assets gerados: print.png, demo.gif")

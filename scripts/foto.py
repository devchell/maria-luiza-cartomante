"""Recorta e trata a foto da Maria Luiza para a seção "Quem eu sou".

Uso: python scripts/foto.py "<foto original>" <pasta de saída>

O script tira o fundo, dá nitidez e muda a cor. Ele não redesenha o rosto, o cabelo nem o corpo.
Os contornos abaixo valem só para a foto de 720 x 1280 px. Outra foto exige contornos novos.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

TAMANHO = (720, 1280)
ALTURA = 960  # A parte de baixo da foto fica fora.
LARGURAS = (480, 720, 1080)  # 1080 é a foto ampliada, para celular com tela densa.

# Dentro desta linha tudo é Maria Luiza.
DENTRO = [
    (0, ALTURA), (0, 670), (50, 652), (110, 636), (150, 616), (166, 598), (170, 575), (175, 560), (184, 545),
    (188, 525), (184, 505), (178, 485), (169, 460), (163, 440), (160, 412), (150, 401), (142, 396), (135, 380),
    (132, 350), (131, 320), (131, 296), (137, 284), (140, 272), (133, 250), (127, 230), (127, 208), (130, 195),
    (137, 185), (138, 165), (144, 146), (154, 130), (167, 113), (177, 97), (192, 86), (203, 72), (224, 57),
    (230, 38), (250, 30), (272, 32), (287, 14), (312, 7), (360, 8), (380, 4), (398, 8), (412, 27), (427, 34),
    (445, 33), (457, 48), (469, 72), (488, 92), (503, 107), (522, 116), (532, 132), (534, 146), (529, 160),
    (538, 182), (550, 197), (552, 212), (543, 226), (546, 242), (541, 256), (528, 270), (518, 288), (508, 308),
    (501, 330), (496, 350), (489, 375), (483, 395), (478, 415), (471, 440), (461, 458), (450, 478), (441, 498),
    (430, 518), (416, 536), (404, 552), (408, 566), (430, 583), (458, 585), (478, 595), (510, 599), (550, 604),
    (600, 610), (640, 620), (672, 642), (692, 668), (708, 696), (719, 722), (719, ALTURA),
]
# Fora desta linha tudo é fundo. Entre as duas linhas, o script calcula a transparência.
FORA = [
    (0, ALTURA), (0, 645), (40, 632), (92, 620), (132, 602), (136, 570), (154, 566), (160, 548), (170, 530), (172, 512),
    (164, 490), (154, 466), (148, 448), (146, 418), (132, 408), (122, 388), (118, 340), (108, 334), (108, 308),
    (117, 298), (117, 278), (112, 250), (104, 226), (104, 190), (106, 142), (126, 134), (134, 106), (142, 90),
    (136, 78), (158, 54), (182, 48), (184, 24), (214, 4), (222, 0), (440, 0), (452, 12), (486, 20), (490, 56),
    (508, 72), (512, 92), (545, 108), (556, 128), (566, 160), (572, 200), (568, 262), (556, 296), (532, 312),
    (522, 340), (520, 384), (540, 408), (556, 430), (552, 450), (532, 456), (506, 492), (470, 498), (454, 498), (442, 522),
    (428, 542), (420, 558), (442, 570), (464, 570), (486, 580), (512, 584), (552, 589), (602, 595), (638, 608),
    (656, 616), (686, 640), (708, 660), (719, 684), (719, ALTURA),
]
# Vão da lente, onde só se vê o fundo.
LENTE = [(491, 411), (516, 419), (521, 430), (508, 453), (492, 471), (468, 476), (480, 456), (487, 436)]

SOMBRA = np.array([0x1D, 0x03, 0x05], np.float32) / 255  # entre --fundo e --vinho
LUZ = np.array([1.0, 0.85, 0.79], np.float32)  # luz de vela, sem puxar a pele para o verde
PESOS = np.array([0.2126, 0.7152, 0.0722], np.float32)


def suave(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def soma(a, r):
    """Soma de cada janela quadrada de raio r."""
    if r == 1:  # Caminho rápido: o cálculo do recorte usa só este raio.
        for eixo in (0, 1):
            a = np.moveaxis(a, eixo, 0)
            b = a.copy()
            b[1:] += a[:-1]
            b[:-1] += a[1:]
            a = np.moveaxis(b, 0, eixo)
        return a
    for eixo in (0, 1):
        p = [(0, 0)] * a.ndim
        p[eixo] = (r + 1, r)
        c = np.cumsum(np.pad(a, p), axis=eixo)
        n = a.shape[eixo]
        c = np.moveaxis(c, eixo, 0)
        a = np.moveaxis(c[2 * r + 1:2 * r + 1 + n] - c[:n], 0, eixo)
    return a


def recortar(img, voltas=400, r=1, eps=1e-5):
    """Calcula a transparência fio a fio (closed-form matting, Levin e outros, 2008)."""
    h, w = img.height, img.width

    def area(pontos):
        m = Image.new('L', (w, h))
        ImageDraw.Draw(m).polygon(pontos, fill=1)
        return np.asarray(m, bool)

    dentro, lente = area(DENTRO), area(LENTE)
    fundo = ~area(FORA) | lente
    certo = dentro | fundo
    I = np.asarray(img, np.float64) / 255
    n = soma(np.ones((h, w)), r)
    media = soma(I, r) / n[..., None]
    cov = soma(I[..., :, None] * I[..., None, :], r) / n[..., None, None]
    cov -= media[..., :, None] * media[..., None, :]
    inv = np.linalg.inv(cov + eps / n[..., None, None] * np.eye(3))

    def L(p):
        mp = soma(p, r) / n
        a = np.einsum('...ij,...j', inv, soma(I * p[..., None], r) / n[..., None] - media * mp[..., None])
        b = mp - (a * media).sum(-1)
        return n * p - (soma(a, r) * I).sum(-1) - soma(b, r)

    peso = 100.0 * certo
    A = lambda p: L(p) + peso * p
    x = np.where(dentro, 1.0, 0.0)
    x[~certo] = 0.5
    res = peso * dentro - A(x)
    d, rr = res.copy(), (res * res).sum()
    for _ in range(voltas):
        Ad = A(d)
        passo = rr / (d * Ad).sum()
        x += passo * d
        res -= passo * Ad
        novo = (res * res).sum()
        if novo < 1e-7:
            break
        d, rr = res + novo / rr * d, novo
    x = np.where(dentro, 1, np.where(fundo, 0, np.clip(x, 0, 1)))
    # Tira o véu escuro entre os fios e fecha o que já é quase opaco. O fio claro e os óculos ficam.
    corte = 0.06 + 0.16 * (1 - suave(I @ PESOS, 0.2, 0.42))
    return np.clip((x - corte) / (0.94 - corte), 0, 1)


def cor_propria(img, alfa):
    """Tira do contorno a cor do fundo antigo, para não sobrar um halo cinza."""
    I = np.asarray(img, np.float64) / 255
    F, a = I, alfa[..., None]
    for r in (20, 3):
        pf, pb = soma(a, r) + 1e-5, soma(1 - a, r) + 1e-5
        f = soma(F * a, r) / pf
        b = soma(I * (1 - a), r) / pb
        F = np.clip(f + a * (I - a * f - (1 - a) * b), 0, 1)
    return np.where(a > 0.995, I, F)


def nitidez(img, sigma=1.2, voltas=10):
    """Desfaz o borrão da luz (Richardson-Lucy). Usa só o que já está na foto, sem criar detalhe."""
    y, cb, cr = img.convert('YCbCr').split()
    cb, cr = (c.filter(ImageFilter.GaussianBlur(0.8)) for c in (cb, cr))
    k = np.exp(-np.arange(-4, 5) ** 2 / (2 * sigma**2))
    k /= k.sum()

    def borrar(a, k=k):
        r = len(k) // 2
        for _ in range(2):
            b = np.pad(a, ((r, r), (0, 0)), 'edge')
            a = sum(p * b[i:i + a.shape[0]] for i, p in enumerate(k)).T
        return a

    y0 = np.asarray(y, np.float64) + 1
    y1 = y0
    for _ in range(voltas):
        y1 = y1 * borrar(y0 / borrar(y1))
    # Nas áreas lisas a pele fica como na foto. Assim o JPEG não ganha blocos nem ruído.
    detalhe = np.abs(y0 - borrar(y0))
    peso = 0.15 + 0.85 * suave(borrar(detalhe), 0.8, 3.2)
    y1 = y0 + np.clip(y1 - y0, -34, 34) * peso
    # Contraste local: tira o véu que deixava a foto lavada.
    largo = np.exp(-np.arange(-36, 37) ** 2 / (2 * 14.0**2))
    y1 = y1 + 0.22 * (y0 - borrar(y0, largo / largo.sum()))
    y = Image.fromarray(np.clip(y1 - 1, 0, 255).astype(np.uint8))
    return Image.merge('YCbCr', (y, cb, cr)).convert('RGB')


def colorir(a):
    """Leva a foto para a luz do site: sombra vinho e luz de vela."""
    h, w = a.shape[:2]
    luz = (a @ PESOS)[..., None]
    a = a ** 0.8  # Clareia os tons médios. O branco e o preto ficam no lugar.
    a = a * (1 - 0.72 * (1 - LUZ))
    # O reflexo verde da parede no contorno do rosto e do cabelo vira luz quente.
    r, g, b = np.moveaxis(a, -1, 0)
    a = np.stack([np.maximum(r, g * 1.07), g, np.minimum(b, g * 0.95)], -1)
    a = a + SOMBRA * (1 - suave(luz, 0.0, 0.25)) * 0.4
    # O busto escurece aos poucos. O rosto fica fora do efeito.
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    peso = suave(y, 0.74, 1.0) * 0.45
    a = a * (1 - peso) + SOMBRA * peso
    return np.clip(a, 0, 1)


def esmaecer(alfa, luz):
    """Dissolve os lados e a base do busto, e a ponta do cabelo que a foto original cortou."""
    h, w = alfa.shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float64)
    lado = np.abs(x - 345) / 345
    fim = 950 - 150 * lado**2.2  # A base termina em curva leve, mais alta nos ombros.
    alfa = alfa * (1 - suave(y, fim - 230, fim))
    ombro = suave(y, 540, 640)
    alfa = alfa * (1 - ombro * suave(lado + (y - 640) / 1600, 0.76, 1.04))
    # No topo, os fios claros vão mais longe que a sombra entre eles.
    topo = 2 + 9 * np.clip(np.abs(x - 345) / 80, 0, 1) ** 2 - 12 * (luz - 0.35)
    return alfa * np.where(y < 40, suave(y, topo, topo + 13), 1)


def main(origem, saida):
    img = ImageOps.exif_transpose(Image.open(origem)).convert('RGB')
    if img.size != TAMANHO:
        sys.exit(f'Os contornos valem só para {TAMANHO}. Esta foto tem {img.size}.')
    corte = img.crop((0, 0, img.width, ALTURA))
    alfa = recortar(corte)
    limpa = nitidez(corte)
    cor = colorir(cor_propria(limpa, alfa))
    luz = np.asarray(corte.convert('L').filter(ImageFilter.GaussianBlur(1)), np.float64) / 255
    alfa = esmaecer(alfa, luz)
    final = Image.fromarray((np.dstack([cor, alfa]) * 255 + 0.5).astype(np.uint8))
    saida = Path(saida)
    saida.mkdir(parents=True, exist_ok=True)
    for largura in LARGURAS:
        altura = round(largura * final.height / final.width)
        f = final.resize((largura, altura), Image.Resampling.LANCZOS)
        # A nitidez final compensa a mudança de tamanho. A transparência não muda.
        nitida = f.convert('RGB').filter(ImageFilter.UnsharpMask(0.7 * max(1, largura / 720), 55, 1))
        nitida.putalpha(f.getchannel('A'))
        f = nitida
        # O arquivo novo sai sem os dados EXIF da foto original.
        f.save(saida / f'maria-luiza-{largura}.webp', quality=90, method=6)
        f.save(saida / f'maria-luiza-{largura}.avif', quality=78)
        print(largura, altura)
    # Folha de conferência: original à esquerda, recorte sobre o vinho do site à direita.
    folha = Image.new('RGB', (final.width * 2, final.height), (0x2B, 0x04, 0x07))
    folha.paste(corte, (0, 0))
    folha.paste(final, (final.width, 0), final)
    folha.save(Path(origem).parent / 'antes-e-depois.png')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])

# QR-код на сайт: python instrumenty/qr.py  (нужны segno и Pillow)
# Кладёт в qr/: qr-sajt.svg (вектор для печати), qr-sajt.png (1200 px), qr-s-podpisyu.png (карточка с подписью).
import os
import segno
from PIL import Image, ImageDraw, ImageFont

ADRES = 'https://welut-cor.github.io/akusticheskaya-energoterapiya/'
TEMNYJ = '#3d3735'          # цвет текста сайта
KOREN = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAPKA = os.path.join(KOREN, 'qr')
os.makedirs(PAPKA, exist_ok=True)

qr = segno.make(ADRES, error='h', micro=False)   # уровень H: читается, даже если часть кода стёрта или помята
qr.save(os.path.join(PAPKA, 'qr-sajt.svg'), scale=10, border=4, dark=TEMNYJ, light='#ffffff')
png = os.path.join(PAPKA, 'qr-sajt.png')
modulej = qr.symbol_size(border=4)[0]
qr.save(png, scale=max(1, 1200 // modulej), border=4, dark=TEMNYJ, light='#ffffff')

# карточка: QR, под ним название и адрес шрифтом сайта
kod = Image.open(png).convert('RGB').resize((1000, 1000), Image.NEAREST)
W, H = 1200, 1480
karta = Image.new('RGB', (W, H), '#ffffff')
karta.paste(kod, ((W - 1000) // 2, 90))
d = ImageDraw.Draw(karta)

def shrift(razmer, zhirnyj=False):
    for put in (os.path.join(KOREN, 'fonts', 'Noah-Bold.woff' if zhirnyj else 'Noah-Regular.woff'),
                'C:/Windows/Fonts/georgia.ttf'):
        try:
            return ImageFont.truetype(put, razmer)
        except OSError:
            pass
    return ImageFont.load_default()

def po_centru(tekst, y, f, cvet):
    w = d.textlength(tekst, font=f)
    d.text(((W - w) / 2, y), tekst, font=f, fill=cvet)

po_centru('АКУСТИЧЕСКАЯ ЭНЕРГОТЕРАПИЯ', 1130, shrift(64), TEMNYJ)
po_centru('гонг-медитация и энерготерапия', 1225, shrift(44), '#8a8785')
po_centru('Наведите камеру телефона', 1330, shrift(40), '#8a8785')
karta.save(os.path.join(PAPKA, 'qr-s-podpisyu.png'))
print('готово:', PAPKA, '| модулей в коде:', modulej)

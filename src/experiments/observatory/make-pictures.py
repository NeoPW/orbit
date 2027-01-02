"""Makes pictures/*.webp from assets/space (needs Pillow): python3 src/experiments/observatory/make-pictures.py

Each photograph is cropped and its luminance compressed so that no pixel, not even a star, is brighter than CAP. That is
what keeps text readable everywhere (see contrast.test.ts); the hue stays. Prints the measured maximum of the written
file and the accent colour sampled from the photograph, which observatory.css uses.
"""
import colorsys
import pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[3]
OUT = pathlib.Path(__file__).resolve().parent / 'pictures'
CAP = 0.06  # relative luminance; WebP overshoots a little, contrast.test.ts allows 0.08
CURVE = 0.5  # below 1 lifts the faint parts against the bright ones
SATURATION = 1.25
FLOOR = 0.012  # the curve fades out around here, so that the grain of the black sky is not lifted

# destination: (photograph, its crop, the spot the accent is taken from); boxes are left, top, right, bottom in parts
PICTURES = {
    'home': ('westerlund_2', (0, 0, 1, 1), (0.13, 0.2, 0.3, 0.5)),
    'plan': ('pillars_of_creation', (0, 0.05, 1, 0.8), (0.35, 0.05, 0.6, 0.35)),
    'review': ('light_echo', (0, 0.1, 1, 0.86), (0.5, 0.25, 0.7, 0.6)),
    'stats': ('ultra_deep_field', (0, 0.2, 1, 0.95), (0, 0, 1, 1)),
    'settings': ('lagoon_nebula', (0, 0.16, 1, 0.76), (0.2, 0.45, 0.38, 0.65)),
}

LINEAR = [c / 255 / 12.92 if c / 255 <= 0.04045 else ((c / 255 + 0.055) / 1.055) ** 2.4 for c in range(256)]


def encode(x):
    x = min(1, max(0, x))
    return round(255 * (12.92 * x if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055))


ENCODED = [encode(i / 4096) for i in range(4097)]


def luminance(r, g, b):
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def darken(pixel):
    r, g, b = (LINEAR[c] for c in pixel)
    light = luminance(r, g, b)
    if light == 0:
        return (0, 0, 0)
    target = CAP * light**CURVE * light / (light + FLOOR)
    rgb = [max(0, light + (c - light) * SATURATION) * target / light for c in (r, g, b)]
    # Clipping a channel at 0 adds light; scale it back.
    scale = target / luminance(*rgb)
    return tuple(ENCODED[int(min(1, c * scale) * 4096)] for c in rgb)


def accent(image):
    """The mean colour (weighted by saturation and brightness), lightened until it reads on the brightest part of a picture."""
    image.thumbnail((200, 200))
    total = [0, 0, 0, 0]
    data = image.tobytes()
    for i in range(0, len(data), 3):
        _, s, v = colorsys.rgb_to_hsv(*(c / 255 for c in data[i : i + 3]))
        for channel in range(3):
            total[channel] += data[i + channel] * s * v
        total[3] += s * v
    hue, _, s = colorsys.rgb_to_hls(*(c / total[3] / 255 for c in total[:3]))
    lightness = 0.7
    while True:
        rgb = [round(255 * c) for c in colorsys.hls_to_rgb(hue, lightness, max(s, 0.8))]
        if luminance(*(LINEAR[c] for c in rgb)) >= 0.55:
            return '#%02x%02x%02x' % tuple(rgb)
        lightness += 0.01


def part(image, box):
    w, h = image.size
    return image.crop((round(box[0] * w), round(box[1] * h), round(box[2] * w), round(box[3] * h)))


for name, (photo, crop, spot) in PICTURES.items():
    image = part(Image.open(ROOT / 'assets/space' / f'{photo}.jpg').convert('RGB'), crop)
    dark = Image.new('RGB', image.size)
    data = image.tobytes()
    dark.putdata([darken(data[i : i + 3]) for i in range(0, len(data), 3)])
    path = OUT / f'{name}.webp'
    dark.save(path, quality=95, method=6)
    written = Image.open(path).convert('RGB').tobytes()
    brightest = max(luminance(*(LINEAR[c] for c in written[i : i + 3])) for i in range(0, len(written), 3))
    print(f'{name}: {image.size} {path.stat().st_size // 1024} KB, brightest pixel {brightest:.4f}, accent {accent(part(image, spot))}')

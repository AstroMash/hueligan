"""Roughs up Hueligan's logo: python3 brush.py print.png under.png paint.png stroke.png ../src

Each layer becomes a see-through mask, and the page fills it with whatever color the wall needs.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

random = np.random.default_rng(7)
*sources, folder = sys.argv[1:]
size = Image.open(sources[0]).size


def noise(across, down=None):
    """Soft noise, longer one way than the other."""
    down = down or across
    small = (max(int(size[0] / across), 2), max(int(size[1] / down), 2))
    grain = random.integers(0, 256, (small[1], small[0]), dtype=np.uint8)
    soft = np.asarray(Image.fromarray(grain).resize(size, Image.BICUBIC), np.float32)
    return (soft - soft.mean()) / soft.std()


def turn(field, degrees):
    """The same noise, running at an angle."""
    low, high = field.min(), field.max()
    picture = Image.fromarray(((field - low) / (high - low) * 255).astype(np.uint8))
    wide = picture.resize((size[0] * 2, size[1] * 3)).rotate(degrees, Image.BICUBIC)
    left, top = size[0] // 2, size[1]
    part = np.asarray(wide.crop((left, top, left + size[0], top + size[1])), np.float32)
    return (part - part.mean()) / part.std()


def read(name, soften):
    shape = Image.open(name).convert("L").filter(ImageFilter.GaussianBlur(soften))
    return 1 - np.asarray(shape, np.float32) / 255


def cut(field, sharpness=14):
    return 1 / (1 + np.exp(-(field - 0.5) * sharpness))


def printed(name, wear):
    """Ink from a tired photocopier: chewed edges and pinholes."""
    shape = read(name, 3)
    holes = np.clip(noise(2.2) * 0.55 + noise(60) * 0.75 - 2.05, 0, 1) * wear
    return cut(shape + (noise(5) * 0.07 + noise(14) * 0.05) * (shape > 0.02), 18) * (1 - np.clip(holes * 3, 0, 1))


def brushed(name, angle, dry):
    """Paint from a wide, nearly dry brush, with the bristles showing."""
    shape = read(name, 5)
    bristles = turn(noise(260, 1.6), angle) + turn(noise(200, 4), angle) * 0.6
    edges = turn(noise(60, 3), angle)
    body = cut(shape + (edges * 0.1 + noise(6) * 0.04) * (shape > 0.02), 18)
    gaps = np.clip(bristles * 0.7 + noise(190) * 0.8 - dry, 0, 1)
    return body * (1 - np.clip(gaps * 2.6, 0, 1))


layers = {
    "print": printed(sources[0], 1),
    "under": printed(sources[1], 1.2),
    "paint": brushed(sources[2], 62, 1.45),
    "stroke": brushed(sources[3], 6, 1.35),
}
seen = np.max(list(layers.values()), axis=0) > 0.2
rows, columns = np.where(seen.any(1))[0], np.where(seen.any(0))[0]
box = (columns[0] - 6, rows[0] - 6, columns[-1] + 6, rows[-1] + 6)
for name, layer in layers.items():
    alpha = Image.fromarray((np.clip(layer * 1.06 - 0.03, 0, 1) * 255).astype(np.uint8)).crop(box)
    alpha = alpha.resize((1500, round(1500 * alpha.height / alpha.width)), Image.LANCZOS)
    mask = Image.new("RGBA", alpha.size, (0, 0, 0, 0))
    mask.putalpha(alpha)
    mask.save(f"{folder}/hueligan-{name}.webp", quality=60, alpha_quality=70, method=6)
print(alpha.size)

"""Splits the crowd picture so the scarf can be any color: python3 scarf.py picture.png 0.142 0.866 ../src

The picture is black and white except for a plain red scarf, which is how it's found. The two
numbers are where the flat part of the scarf starts and ends, as shares of the picture's width.
"""
import json
import sys
import numpy as np
from PIL import Image, ImageFilter

name, left, right, folder = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
WIDTH = 2000
picture = Image.open(name).convert("RGB")
picture = picture.resize((WIDTH, round(WIDTH * picture.height / picture.width)), Image.LANCZOS)
red, green, blue = (np.asarray(part, np.float32) for part in picture.split())

# How red each spot is for how bright it is, so shadows in the wool count too
redness = (red - np.maximum(green, blue)) / np.maximum(red, 24)
found = Image.fromarray((np.clip((redness - 0.3) / 0.3, 0, 1) * 255).astype(np.uint8))
closed = found.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))
mask = closed.filter(ImageFilter.GaussianBlur(0.7))
wool = np.asarray(mask) > 128

# The wool's own light and shade, with its brighter stitches as white
shade = np.clip(red / np.percentile(red[wool], 68), 0, 1) ** 0.7

# The top and bottom edges of the flat part, for bending the lettering along
columns = np.arange(round(left * WIDTH), round(right * WIDTH))
inner = columns[(columns > columns[0] + 90) & (columns < columns[-1] - 90)]
edges = []
for x in inner:
    rows = np.where(wool[:, x])[0]
    gaps = np.where(np.diff(rows) > 12)[0]
    edges.append((rows[0], rows[gaps[0]] if len(gaps) else rows[-1]))
middle = (columns[0] + columns[-1]) / 2
fit = lambda heights: np.polyfit((inner - middle) / 1000, heights, 4)
curve = lambda heights: np.polyval(fit(heights), (columns[::20] - middle) / 1000).round(1).tolist()
top, bottom = curve([e[0] for e in edges]), curve([e[1] for e in edges])

gray = np.asarray(picture.convert("L"), np.float32)
paper = np.percentile(gray[: picture.height // 3], 70)
scene = np.where(np.asarray(mask) > 8, 60, np.clip(gray / paper, 0, 1) * 255)
Image.fromarray(scene.astype(np.uint8)).save(f"{folder}/crowd.webp", quality=62, method=6)
layer = Image.fromarray((shade * 255).astype(np.uint8))
Image.merge("RGBA", (layer, layer, layer, mask)).save(f"{folder}/wool.webp", quality=66, method=6)
shape = {"width": WIDTH, "height": picture.height, "left": int(columns[0]), "step": 20, "top": top, "bottom": bottom}
with open(f"{folder}/wool.json", "w") as file:
    json.dump(shape, file)
print(shape["height"], len(top), min(top), max(bottom))

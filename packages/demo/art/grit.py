"""Prints the clean drawing in rough ink: python3 grit.py drawing.png train.webp"""
import sys
import numpy as np
from PIL import Image, ImageFilter

drawing = Image.open(sys.argv[1]).convert("RGBA")
height, width = drawing.height, drawing.width
random = np.random.default_rng(4)


def noise(blur):
    grain = random.normal(128, 90, (height, width)).clip(0, 255).astype(np.uint8)
    soft = np.asarray(Image.fromarray(grain).filter(ImageFilter.GaussianBlur(blur)), np.float32)
    return (soft - soft.mean()) / soft.std()


light = np.asarray(drawing.convert("L").filter(ImageFilter.GaussianBlur(0.6)), np.float32) / 255
rough = light + noise(1.1) * 0.13 + noise(24) * 0.05
# Mostly one ink on bare steel, with a little shading left between
ink = 1 / (1 + np.exp((rough - 0.5) * 9))
steel, black = np.array([214, 210, 202]), np.array([20, 18, 17])
shade = ink[..., None]
color = steel * (1 - shade) + black * shade
result = np.dstack([color, np.asarray(drawing.getchannel("A"))]).clip(0, 255).astype(np.uint8)
Image.fromarray(result, "RGBA").save(sys.argv[2], quality=82, method=6)

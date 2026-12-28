// Black or white for each piece of text on the gradient, by what's right behind it.

import { makeReadable } from './canvas.js';
import { paintGradient } from './paint.js';

const SAMPLES = 200; // across the page
const linear = Float32Array.from({ length: 256 }, (_, i) => {
    const part = i / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
});

/** A small copy of what's behind an element, which gives the lightness at any spot. */
function readWall(wall, gradient) {
    const box = wall.getBoundingClientRect();
    const scale = SAMPLES / box.width;
    const [width, height] = [SAMPLES, Math.max(Math.round(box.height * scale), 1)];
    const context = makeReadable(width, height).getContext('2d');
    // See-through colors show the page
    context.fillStyle = getComputedStyle(document.body).backgroundColor;
    context.fillRect(0, 0, width, height);
    paintGradient(context, gradient, width, height);
    const { data } = context.getImageData(0, 0, width, height);
    return (left, top) => {
        const x = Math.min(Math.max(Math.floor((left - box.left) * scale), 0), width - 1);
        const y = Math.min(Math.max(Math.floor((top - box.top) * scale), 0), height - 1);
        const i = (y * width + x) * 4;
        return (
            0.2126 * linear[data[i]] + 0.7152 * linear[data[i + 1]] + 0.0722 * linear[data[i + 2]]
        );
    };
}

/** The lines of text and the pictures in an element. */
function findBoxes(element) {
    if (element.matches('img')) return [element.getBoundingClientRect()];
    const range = document.createRange();
    range.selectNodeContents(element);
    return [...range.getClientRects()];
}

const onBlack = (light) => (light + 0.05) / 0.05;
const onWhite = (light) => 1.05 / (light + 0.05);

function choose(lightest, darkest) {
    // How well each reads where it reads worst
    const [black, white] = [onBlack(darkest), onWhite(lightest)];
    if (black >= 3.9) return 'black';
    if (Math.max(black, white) < 3) return 'outlined';
    return black > white ? 'black' : 'white';
}

/** Sets data-ink on everything in the wall that's marked with it, and colors its line. */
export function setInk(wall, gradient) {
    const lightAt = readWall(wall, gradient);
    const step = wall.clientWidth / SAMPLES;
    const inks = [...wall.querySelectorAll('[data-ink]')].map((element) => {
        let [lightest, darkest] = [0, 1];
        for (const { left, right, top, bottom } of findBoxes(element)) {
            for (let y = top; y <= bottom; y += step) {
                for (let x = left; x <= right; x += step) {
                    const light = lightAt(x, y);
                    lightest = Math.max(lightest, light);
                    darkest = Math.min(darkest, light);
                }
            }
        }
        return [element, choose(lightest, darkest)];
    });
    for (const [element, ink] of inks) element.dataset.ink = ink;

    // The line crosses the whole page, so it changes along the way
    const line = wall.querySelector('hr');
    if (!line) return;
    const { left, top, width } = line.getBoundingClientRect();
    const stops = Array.from({ length: 41 }, (_, i) => {
        const light = lightAt(left + (width * i) / 40, top);
        return `${choose(light, light) === 'black' ? '#0d0c0c' : '#fff'} ${i * 2.5}%`;
    });
    line.style.background = `linear-gradient(90deg, ${stops})`;
}

// The scarf in the crowd: any color, any name, in the picture's own wool.

import { makeCanvas, makeReadable } from './canvas.js';
import shape from './wool.json';

const FONT = "900 100px 'Archivo Variable', Archivo, sans-serif";
const STITCH = 5; // Lettering is knitted, so its edges come in steps this big
const length = (shape.top.length - 1) * shape.step;
const width = Math.ceil(length / STITCH) * STITCH;
const deep = Math.max(...shape.bottom.map((bottom, i) => bottom - shape.top[i]));
const height = Math.ceil(deep / STITCH) * STITCH;

// Each end's stripes, as shares of the flat part's width
const STRIPES = [
    [0.035, 0.024],
    [0.08, 0.036],
];
const NAME = [0.262, 0.738];
const BADGE = 0.189;
// The round part of the football's picture: its middle, and how far it reaches from there
const RIM = [0.501, 0.534, 0.482, 0.438];

const load = async (url) => {
    const picture = new Image();
    picture.src = url;
    await picture.decode();
    return picture;
};
/** Only the black parts of a black and white picture. */
function getLines(picture) {
    const canvas = makeReadable(picture.naturalWidth, picture.naturalHeight);
    const context = canvas.getContext('2d');
    context.drawImage(picture, 0, 0);
    const image = context.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < image.data.length; i += 4) {
        image.data[i + 3] = (image.data[i + 3] * (255 - image.data[i])) / 255;
    }
    context.putImageData(image, 0, 0);
    return canvas;
}
const readLight = (hex) => {
    const [red, green, blue] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
    return red * 0.3 + green * 0.59 + blue * 0.11;
};
const mix = (values, x) => {
    const at = Math.min(x / shape.step, values.length - 1.001);
    const i = Math.floor(at);
    return values[i] + (values[i + 1] - values[i]) * (at - i);
};

export class Scarf {
    #canvas;
    #pictures;
    #look = { text: '', wool: '#e4002b', stripe: '#111111', letters: '#ffffff' };
    #waiting = false;

    constructor(canvas) {
        this.#canvas = Object.assign(canvas, { width: shape.width, height: shape.height });
    }

    async load() {
        const urls = [
            new URL('./crowd.webp', import.meta.url).href,
            new URL('./wool.webp', import.meta.url).href,
            new URL('./ball.webp', import.meta.url).href,
        ];
        const [crowd, wool, ball] = await Promise.all([
            ...urls.map(load),
            document.fonts.load(FONT, 'A'),
        ]);
        this.#pictures = { crowd, wool, ball, lines: getLines(ball) };
        this.#paint();
    }

    /** @param {{ text?: string, wool?: string, stripe?: string, letters?: string }} changes */
    set(changes) {
        Object.assign(this.#look, changes);
        if (this.#waiting || !this.#pictures) return;
        this.#waiting = true;
        requestAnimationFrame(() => {
            this.#waiting = false;
            this.#paint();
        });
    }

    /** The whole picture, or the scarf with nothing behind it. */
    save(what) {
        let canvas = this.#knit();
        if (what === 'picture') {
            const page = makeCanvas(shape.width, shape.height);
            const context = page.getContext('2d');
            context.drawImage(this.#canvas, 0, 0);
            context.globalCompositeOperation = 'multiply';
            context.fillStyle = '#f7efe2';
            context.fillRect(0, 0, page.width, page.height);
            canvas = page;
        }
        return new Promise((done) => canvas.toBlob(done));
    }

    #paint() {
        const context = this.#canvas.getContext('2d');
        context.drawImage(this.#pictures.crowd, 0, 0);
        context.drawImage(this.#knit(), 0, 0);
    }

    /** The name in stitches, as wide as it can be. */
    #letter() {
        const { text, letters } = this.#look;
        const name = text.toUpperCase();
        const small = makeCanvas(width / STITCH, height / STITCH);
        const context = small.getContext('2d', { willReadFrequently: true });
        context.font = FONT;
        const room = (NAME[1] - NAME[0]) * small.width;
        const box = context.measureText(name);
        if (!box.width) return small;
        const tall = (small.height * 0.62) / 72; // A capital is about 72 of the font's 100
        const wide = Math.min(room / box.width, tall * 1.25);
        context.setTransform(wide, 0, 0, tall, small.width / 2, small.height / 2);
        context.textAlign = 'center';
        context.fillStyle = letters;
        context.fillText(name, 0, 36 * 0.97);
        // A stitch is one color or the other
        const image = context.getImageData(0, 0, small.width, small.height);
        for (let i = 3; i < image.data.length; i += 4)
            image.data[i] = image.data[i] > 110 ? 255 : 0;
        context.putImageData(image, 0, 0);
        return small;
    }

    #knit() {
        const { wool, stripe, letters } = this.#look;
        const flat = makeCanvas(width, height);
        const flatly = flat.getContext('2d');
        flatly.fillStyle = wool;
        flatly.fillRect(0, 0, width, height);
        flatly.fillStyle = stripe;
        for (const [from, size] of STRIPES) {
            flatly.fillRect(from * width, 0, size * width, height);
            flatly.fillRect((1 - from - size) * width, 0, size * width, height);
        }
        flatly.imageSmoothingEnabled = false;
        flatly.drawImage(this.#letter(), 0, 0, width, height);
        flatly.imageSmoothingEnabled = true;
        // The face needs two colors that stand apart
        const gap = (color) => Math.abs(readLight(color) - readLight(letters));
        const dark = gap(stripe) >= gap(wool) * 0.6 ? stripe : wool;
        for (const at of [BADGE, 1 - BADGE])
            this.#pin(flatly, at * width, letters, dark, dark === wool);

        const scarf = makeCanvas(shape.width, shape.height);
        const context = scarf.getContext('2d');
        context.fillStyle = wool;
        context.fillRect(0, 0, scarf.width, scarf.height);
        for (let x = 0; x < length; x += 2) {
            const [top, bottom] = [mix(shape.top, x), mix(shape.bottom, x)];
            context.drawImage(flat, x, 0, 2, height, shape.left + x, top, 2.5, bottom - top);
        }
        const { wool: fibers } = this.#pictures;
        context.globalCompositeOperation = 'screen'; // So black wool still shows its stitches
        context.globalAlpha = 0.1;
        context.drawImage(fibers, 0, 0);
        context.globalAlpha = 1;
        context.globalCompositeOperation = 'multiply';
        context.drawImage(fibers, 0, 0);
        context.globalCompositeOperation = 'destination-in';
        context.drawImage(fibers, 0, 0);
        return scarf;
    }

    /** The football, in two of the scarf's colors. */
    #pin(target, x, light, dark, rim) {
        const { ball } = this.#pictures;
        const size = height * 0.46;
        const tall = (size * ball.naturalHeight) / ball.naturalWidth;
        const badge = makeCanvas(Math.ceil(size), Math.ceil(tall));
        const context = badge.getContext('2d');
        context.drawImage(ball, 0, 0, size, tall);
        context.globalCompositeOperation = 'source-atop';
        context.fillStyle = light;
        context.fillRect(0, 0, size, tall);
        context.globalCompositeOperation = 'source-over';
        const lines = makeCanvas(badge.width, badge.height);
        const ink = lines.getContext('2d');
        ink.drawImage(this.#pictures.lines, 0, 0, size, tall);
        ink.globalCompositeOperation = 'source-in';
        ink.fillStyle = dark;
        ink.fillRect(0, 0, size, tall);
        context.drawImage(lines, 0, 0);
        if (rim) {
            // Black on black would lose its shape, so it gets an outline
            const [left, top, wide, high] = RIM;
            context.strokeStyle = light;
            context.lineWidth = size * 0.05;
            context.beginPath();
            context.ellipse(left * size, top * tall, wide * size, high * tall, 0, 0, 2 * Math.PI);
            context.stroke();
        }
        target.drawImage(badge, x - size / 2, (height - tall) / 2);
    }
}

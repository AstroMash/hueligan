// Sprays any words on the subway car, in any gradient. It's all on a canvas, so
// what's on the page is exactly what gets saved.

import { makeCanvas, makeRandom, makeReadable, soften } from './canvas.js';
import { HEIGHT, LEDGE, WIDTH } from './car.js';
import { placeDrips, readShape, traceDrip } from './drips.js';
import { paintGradient } from './paint.js';
import { readSurface } from './surface.js';
import trainPicture from './train.webp';

// Where the tag can go
const TAG = { x: 1190, y: 276, width: 1420, height: 350 };
const PAPER = '#f7efe2';
const INK = '#171513';
const CREAM = '#fbf6ea';
const FONT = "'Sedgwick Ave Display'";

// ---------------------------------------------------------------- the lettering

function layOut(text, random) {
    const context = makeCanvas(1, 1).getContext('2d');
    context.font = `400 100px ${FONT}`;
    const letters = Array.from(new Intl.Segmenter().segment(text), ({ segment }) => segment).map(
        (letter, i, all) => {
            const edge = i === 0 || i === all.length - 1;
            const scale = (edge ? 1.12 : 1) * random(0.95, 1.07);
            const { width, actualBoundingBoxAscent, actualBoundingBoxDescent } =
                context.measureText(letter);
            return {
                letter,
                scale,
                above: actualBoundingBoxAscent * scale,
                below: actualBoundingBoxDescent * scale,
                width: (letter === ' ' ? 30 : width * 0.98) * scale,
                turn: random(-0.07, 0.07),
                lift: random(-4, 4),
            };
        },
    );
    const total = letters.reduce((sum, { width }) => sum + width, 0);
    // Letters like p and y hang low, so it's centered on what's really there
    const above = Math.max(...letters.map((letter) => letter.above));
    const below = Math.max(...letters.map((letter) => letter.below));
    const size = Math.min(TAG.width / total, TAG.height / (above + below), 3.4);
    let x = TAG.x - (total * size) / 2;
    for (const each of letters) {
        each.x = x + (each.width * size) / 2;
        // Uphill, the way they always are
        each.y = TAG.y + size * ((above - below) / 2 + each.lift) - (each.x - TAG.x) * 0.045;
        each.size = 100 * size * each.scale;
        x += each.width * size;
    }
    return { letters: letters.filter(({ letter }) => letter !== ' '), size };
}

function forLetter(context, { letter, x, y, size, turn }, run) {
    context.save();
    context.translate(x, y);
    context.rotate(turn);
    context.font = `400 ${size}px ${FONT}`;
    context.textAlign = 'center';
    context.lineJoin = 'round';
    run(letter, context);
    context.restore();
}

function star(context, x, y, size) {
    context.beginPath();
    for (let i = 0; i < 8; i++) {
        const reach = i % 2 ? size * 0.2 : size * (i % 4 ? 0.72 : 1);
        const angle = (i * Math.PI) / 4 - Math.PI / 2;
        context.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
    }
    context.closePath();
    context.lineJoin = 'round';
    context.lineWidth = size * 0.24;
    context.strokeStyle = INK;
    context.stroke();
    context.fillStyle = CREAM;
    context.fill();
}

// Specks, to rough up flat paint
function addSpecks(context, random) {
    for (let i = 0; i < 16000; i++) {
        context.fillStyle =
            random() > 0.45
                ? `rgba(255,255,255,${random(0.1, 0.5)})`
                : `rgba(0,0,0,${random(0.08, 0.4)})`;
        const size = random(1, 3.4);
        context.fillRect(random(0, WIDTH), random(0, HEIGHT), size, size);
    }
}

/** Specks of paint that missed, thick near a shape and thinning out. At half size. */
function mist(shape, random, reaches) {
    const [width, height] = [WIDTH / 2, Math.ceil(HEIGHT / 2)];
    const canvas = makeCanvas(width, height);
    const context = canvas.getContext('2d');
    const image = context.createImageData(width, height);
    for (const [reach, amount] of reaches) {
        const { data } = soften(shape, reach, width, height)
            .getContext('2d')
            .getImageData(0, 0, width, height);
        for (let i = 3; i < data.length; i += 4) {
            if (data[i] && random(0, 255) < data[i] * amount) image.data[i] = random(120, 255);
        }
    }
    context.putImageData(image, 0, 0);
    return canvas;
}

const tint = (shape, color) => {
    const canvas = makeCanvas(shape.width, shape.height);
    const context = canvas.getContext('2d');
    context.drawImage(shape, 0, 0);
    context.globalCompositeOperation = 'source-in';
    context.fillStyle = color;
    context.fillRect(0, 0, canvas.width, canvas.height);
    return canvas;
};

/**
 * Draws all of a tag but its colors, as layers. The gradient then only has to be
 * cut to shape and laid between them, which keeps up with a drag. The drips stop at `floor`.
 */
function drawLayers(text, take, floor) {
    const { letters, size } = layOut(text, makeRandom(text));
    const random = makeRandom(`${text} ${take}`);
    const [haze, back, face, shine] = Array.from({ length: 4 }, () =>
        makeReadable(WIDTH, HEIGHT).getContext('2d'),
    );

    // The block shadow and the two outlines
    const outline = (color, width, shift = 0) => {
        for (const each of letters) {
            forLetter(back, { ...each, x: each.x + shift, y: each.y + shift }, (letter) => {
                back.strokeStyle = color;
                back.lineWidth = width * size;
                back.strokeText(letter, 0, 0);
            });
        }
    };
    for (let i = 9; i >= 0; i--) outline(INK, 21, i * 0.6 * size);
    // Black runs from under the outline
    const outside = readShape(back.canvas);
    const runs = placeDrips(outside.edge, {
        random,
        size: size * 1.3,
        count: Math.round(letters.length * 0.4 + 1),
        floor,
    });
    outline(CREAM, 14.5);
    outline(INK, 8.4);

    // The letters, each lying on the one before
    for (const each of letters) {
        forLetter(face, each, (letter) => {
            face.globalCompositeOperation = 'destination-out';
            face.lineWidth = 8.4 * size;
            face.strokeText(letter, 0, 0);
            face.globalCompositeOperation = 'source-over';
            face.lineWidth = 3.4 * size;
            face.strokeText(letter, 0, 0);
            face.fillText(letter, 0, 0);
        });
    }
    const { edge, box } = readShape(face.canvas);

    // Paint that missed: the color, then the black
    haze.imageSmoothingEnabled = false;
    haze.drawImage(
        mist(back.canvas, random, [
            [16, 0.7],
            [64, 0.6],
        ]),
        0,
        0,
        WIDTH,
        HEIGHT + 1,
    );
    for (let i = 0; i < letters.length * 16; i++) {
        const { x, y } = letters[Math.floor(random(0, letters.length))];
        const angle = random(0, Math.PI * 2);
        const reach = size * (42 + 50 * random() ** 1.6);
        haze.globalAlpha = random(0.6, 1);
        haze.beginPath();
        haze.arc(
            x + Math.cos(angle) * reach,
            y - size * 34 + Math.sin(angle) * reach,
            random() ** 3 * size * 2 + 1.2,
            0,
            7,
        );
        haze.fill();
    }
    const soot = tint(
        mist(back.canvas, random, [
            [8, 0.32],
            [32, 0.07],
        ]),
        INK,
    );

    // Light from the top left, along the edge of each letter
    shine.drawImage(tint(face.canvas, CREAM), 0, 0);
    shine.globalCompositeOperation = 'destination-out';
    shine.drawImage(face.canvas, 1.1 * size, 1.3 * size);
    shine.globalCompositeOperation = 'source-over';

    // Thinner toward the end, where there's less paint left
    const fillRun = (context, drip, color) => {
        const fade = context.createLinearGradient(0, drip.y, 0, drip.y + drip.length);
        fade.addColorStop(0, color);
        fade.addColorStop(0.35, color);
        fade.addColorStop(0.75, `${color}d9`);
        fade.addColorStop(1, color);
        context.fillStyle = fade;
        context.fill(traceDrip(drip));
    };
    back.globalCompositeOperation = 'destination-over';
    for (const drip of runs) fillRun(back, drip, INK);
    back.imageSmoothingEnabled = false;
    back.drawImage(soot, 0, 0, WIDTH, HEIGHT + 1);
    back.globalCompositeOperation = 'source-over';

    // A few runs of color, over the outline
    const drips = placeDrips(edge, {
        random,
        size: size * 1.3,
        count: Math.round(letters.length * 0.3 + 1),
        floor,
    });
    for (const drip of drips) fillRun(face, drip, '#000000');

    // See-through colors go over white
    back.drawImage(tint(face.canvas, CREAM), 0, 0);

    addSpecks(shine, random);
    shine.globalCompositeOperation = 'destination-in';
    shine.drawImage(face.canvas, 0, 0);
    shine.globalCompositeOperation = 'source-over';
    // Still wet at the tip
    shine.lineCap = 'round';
    shine.strokeStyle = `${CREAM}d9`;
    for (const { x, y, width, length } of [...drips, ...runs]) {
        shine.lineWidth = width * 0.4;
        shine.beginPath();
        shine.moveTo(x - width * 0.42, y + length - width * 1.5);
        shine.lineTo(x - width * 0.5, y + length - width * 0.5);
        shine.stroke();
    }
    const [first, last] = [letters[0], letters.at(-1)];
    star(shine, first.x - size * 12, first.y - size * 78, size * 13);
    star(shine, first.x - size * 34, first.y - size * 12, size * 8);
    star(shine, last.x + size * 34, last.y - size * 46, size * 12);

    return { haze: haze.canvas, back: back.canvas, face: face.canvas, shine: shine.canvas, box };
}

/** One piece of train, on a canvas in the page. */
export class Train {
    #canvas;
    #context;
    #train = null;
    #surface = null;
    #text = '';
    #gradient = null;
    #take = 0;
    #layers = null; // Everything that only depends on the text
    #waiting = 0;
    #drafts = [makeCanvas(WIDTH, HEIGHT), makeCanvas(WIDTH, HEIGHT)];

    constructor(canvas) {
        this.#canvas = Object.assign(canvas, { width: WIDTH, height: HEIGHT });
        this.#context = canvas.getContext('2d');
    }

    async load() {
        const picture = new Image();
        picture.src = trainPicture;
        await Promise.all([picture.decode(), document.fonts.load(`400 100px ${FONT}`)]);
        this.#train = picture;
        this.#surface = readSurface(picture);
        this.#layers = null;
        this.#later();
    }

    /** @param {{ text?: string, gradient?: object }} changes */
    set({ text = this.#text, gradient = this.#gradient }) {
        if (text !== this.#text) this.#layers = null;
        this.#text = text;
        this.#gradient = gradient;
        this.#later();
    }

    /** The same words, with fresh drips and overspray. */
    respray() {
        this.#take++;
        this.#layers = null;
        this.#later();
    }

    /** A picture of the whole train, or of the lettering with nothing behind it. */
    async save(what) {
        let canvas = makeCanvas(WIDTH, HEIGHT);
        const context = canvas.getContext('2d');
        if (what === 'train') {
            context.fillStyle = PAPER;
            context.fillRect(0, 0, WIDTH, HEIGHT);
            this.#draw(context);
        } else {
            // As it was before it met the train, with room for the drips to run
            const { box, ...layers } = drawLayers(this.#text.trim(), this.#take, HEIGHT - 20);
            const tag = this.#color(layers, box);
            const around = readShape(tag).box;
            canvas = makeCanvas(around.right - around.left + 1, around.bottom - around.top + 1);
            canvas.getContext('2d').drawImage(tag, -around.left, -around.top);
        }
        return new Promise((done) => canvas.toBlob(done, 'image/png'));
    }

    // At most once a frame, however fast the gradient changes
    #later() {
        if (!this.#train || !this.#gradient || this.#waiting) return;
        this.#waiting = requestAnimationFrame(() => {
            this.#waiting = 0;
            this.#context.clearRect(0, 0, WIDTH, HEIGHT);
            this.#draw(this.#context);
        });
    }

    #getLayers() {
        if (!this.#layers) {
            const { box, ...flat } = drawLayers(this.#text.trim(), this.#take, LEDGE);
            const bent = Object.entries(flat).map(([name, layer]) => [
                name,
                this.#surface.bend(layer),
            ]);
            this.#layers = { ...Object.fromEntries(bent), box };
        }
        return this.#layers;
    }

    #draw(context) {
        context.drawImage(this.#train, 0, 0, WIDTH, HEIGHT);
        if (!this.#text.trim()) return;
        const { box, ...layers } = this.#getLayers();
        const tag = this.#color(layers, box);
        const paint = tag.getContext('2d');
        paint.globalCompositeOperation = 'destination-in';
        paint.drawImage(this.#surface.grip, 0, 0);
        paint.globalCompositeOperation = 'source-atop';
        paint.drawImage(this.#surface.relief, 0, 0);
        context.drawImage(tag, 0, 0);
    }

    /** Puts the layers together, with the gradient in between. */
    #color({ haze, back, face, shine }, box) {
        const [tag, cut] = this.#drafts.map((canvas) => {
            const context = canvas.getContext('2d');
            context.globalCompositeOperation = 'source-over';
            context.clearRect(0, 0, WIDTH, HEIGHT);
            return context;
        });
        const paint = (shape) => {
            cut.globalCompositeOperation = 'source-over';
            cut.save();
            cut.translate(box.left, box.top);
            paintGradient(cut, this.#gradient, box.right - box.left, box.bottom - box.top);
            cut.restore();
            cut.globalCompositeOperation = 'destination-in';
            cut.drawImage(shape, 0, 0);
            tag.drawImage(cut.canvas, 0, 0);
            cut.clearRect(0, 0, WIDTH, HEIGHT);
        };
        paint(haze);
        tag.drawImage(back, 0, 0);
        paint(face);
        tag.drawImage(shine, 0, 0);
        return tag.canvas;
    }
}

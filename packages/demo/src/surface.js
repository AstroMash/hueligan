// What the train does to paint that's sprayed on it: metal shows through, seams
// break it up, ridges bend it, and years of weather wear it away.

import { makeCanvas, makeRandom, makeReadable, soften } from './canvas.js';
import { BODY, DOORS, HEIGHT, LEDGE, RIDGES, SEAMS, WIDTH, WINDOWS } from './car.js';

const COUNT = WIDTH * HEIGHT;
const clamp = (value, low, high) => Math.min(Math.max(value, low), high);
const readPixels = (canvas) => canvas.getContext('2d').getImageData(0, 0, WIDTH, HEIGHT).data;

/** Soft blotches about that many pixels across, from 0 to 255. */
function makeBlotches(size, random) {
    const small = makeCanvas(Math.ceil(WIDTH / size) + 1, Math.ceil(HEIGHT / size) + 1);
    const context = small.getContext('2d');
    const image = context.createImageData(small.width, small.height);
    for (let i = 0; i < image.data.length; i += 4) {
        image.data[i] = random(0, 256);
        image.data[i + 3] = 255;
    }
    context.putImageData(image, 0, 0);
    const large = makeReadable(WIDTH, HEIGHT);
    large.getContext('2d').drawImage(small, 0, 0, small.width * size, small.height * size);
    return readPixels(large);
}

/** The train's own lines, dirt and shine, as black and white to lay over the paint. */
function drawRelief(train) {
    const canvas = makeReadable(WIDTH, HEIGHT);
    const context = canvas.getContext('2d');
    context.drawImage(train, 0, 0, WIDTH, HEIGHT);
    const around = readPixels(soften(canvas, 32));
    // Without the finest grit, which would dull the color
    const lines = readPixels(soften(canvas, 2));
    const image = context.getImageData(0, 0, WIDTH, HEIGHT);
    const { data } = image;
    for (let i = 0; i < COUNT * 4; i += 4) {
        // Only what stands out from what's around it, so a dark window isn't a black hole
        const difference = lines[i] - around[i];
        const isDark = difference < 0;
        data[i] = data[i + 1] = data[i + 2] = isDark ? 20 : 240;
        data[i + 3] = isDark ? clamp((-difference - 36) * 0.85, 0, 135) : difference * 0.16;
    }
    context.putImageData(image, 0, 0);

    context.fillStyle = '#0d0c0c14';
    for (const [x, width] of WINDOWS) context.fillRect(x, 138, width, 146);
    for (const x of DOORS)
        for (const leaf of [x + 18, x + 115]) context.fillRect(leaf, 146, 57, 168);
    const shade = context.createLinearGradient(0, 44, 0, LEDGE);
    shade.addColorStop(0, '#0d0c0c80');
    shade.addColorStop(0.16, '#0d0c0c00');
    shade.addColorStop(0.62, '#0d0c0c00');
    shade.addColorStop(1, '#0d0c0c26');
    context.fillStyle = shade;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    return canvas;
}

/** Where paint sticks, and how well. */
function drawGrip(random) {
    const canvas = makeCanvas(WIDTH, HEIGHT);
    const context = canvas.getContext('2d');
    const image = context.createImageData(WIDTH, HEIGHT);
    const [fine, broad] = [makeBlotches(5, random), makeBlotches(60, random)];
    for (let i = 0; i < COUNT * 4; i += 4) {
        const wear = fine[i] * 0.62 + broad[i] * 0.38 + random(-26, 26);
        image.data[i + 3] = clamp(253 - Math.max(wear - 200, 0) * 6, 60, 253);
    }
    context.putImageData(image, 0, 0);

    context.globalCompositeOperation = 'destination-out';
    context.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
        const [x, y] = [random(60, 2340), random(90, LEDGE)];
        context.lineWidth = random(0.8, 1.8);
        context.globalAlpha = random(0.2, 0.7);
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + random(-26, 26), y + random(6, 54));
        context.stroke();
    }
    // Paint doesn't bridge a gap
    const gap = (x, y, width, height, alpha) => {
        context.globalAlpha = alpha;
        context.fillRect(x, y, width, height);
    };
    for (const x of DOORS) {
        gap(x + 91, 120, 8, 400, 1);
        for (const side of [x - 16, x + 200]) gap(side, 110, 6, 400, 0.85);
        for (const side of [x - 2, x + 188]) gap(side, 120, 4, 400, 0.6);
    }
    for (const x of SEAMS) gap(x - 1.5, 106, 3, 400, 0.75);
    gap(0, 326, WIDTH, 3, 0.7);
    gap(0, 82, WIDTH, 8, 0.8);
    context.globalAlpha = 1;
    context.globalCompositeOperation = 'destination-in';
    context.fill(new Path2D(BODY));
    context.clearRect(0, LEDGE + 5, WIDTH, HEIGHT);
    return canvas;
}

/** For each pixel, the pixel its paint comes from. */
function mapBends(random) {
    const [across, down] = [makeBlotches(22, random), makeBlotches(22, random)];
    const grain = Float32Array.from({ length: 4096 }, () => random(-1, 1));
    const sources = new Int32Array(COUNT);
    // Doors and windows are set back a little
    const setBack = new Uint8Array(WIDTH);
    for (const x of DOORS) setBack.fill(1, x, x + 190);
    const [top, bottom, spacing] = RIDGES;
    for (let y = 0, i = 0; y < HEIGHT; y++) {
        const ridge =
            y > top && y < bottom ? Math.sin(((y - top) / spacing) * Math.PI * 2) * 1.1 : 0;
        for (let x = 0; x < WIDTH; x++, i++) {
            const speck = ((x >> 1) * 73 + (y >> 1) * 1579 + (((x >> 1) * (y >> 1)) % 911)) & 4095;
            const dx = (across[i * 4] - 128) / 50 + grain[speck] * 0.7 + ridge + setBack[x] * 4;
            const dy =
                (down[i * 4] - 128) / 55 + grain[(speck + 1777) & 4095] * 0.6 + setBack[x] * 3;
            const [fromX, fromY] = [Math.round(x + dx), Math.round(y + dy)];
            sources[i] = clamp(fromY, 0, HEIGHT - 1) * WIDTH + clamp(fromX, 0, WIDTH - 1);
        }
    }
    return sources;
}

export function readSurface(train) {
    const random = makeRandom('surface');
    const sources = mapBends(random);
    return {
        relief: drawRelief(train),
        grip: drawGrip(random),
        /** A copy of a layer, bent to the shape of the train, down to the ledge. */
        bend(canvas) {
            const from = canvas.getContext('2d').getImageData(0, 0, WIDTH, HEIGHT);
            const to = new ImageData(WIDTH, LEDGE + 5);
            const [read, write] = [
                new Uint32Array(from.data.buffer),
                new Uint32Array(to.data.buffer),
            ];
            for (let i = 0; i < write.length; i++) write[i] = read[sources[i]];
            const bent = makeCanvas(WIDTH, HEIGHT);
            bent.getContext('2d').putImageData(to, 0, 0);
            return bent;
        },
    };
}

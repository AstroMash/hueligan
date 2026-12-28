// Paint runs down from wherever the painted shape really ends, so a drip is always
// joined to what's above it.

/** Where the paint on a canvas is: its box, and its lowest pixel in each column, or -1. */
export function readShape(canvas) {
    const { width, height } = canvas;
    const { data } = canvas.getContext('2d').getImageData(0, 0, width, height);
    const isPainted = (x, y) => data[(y * width + x) * 4 + 3] >= 128;
    const box = { left: width, right: 0, top: height, bottom: 0 };
    const edge = Int16Array.from({ length: width }, (_, x) => {
        let bottom = height - 1;
        while (bottom >= 0 && !isPainted(x, bottom)) bottom--;
        if (bottom < 0) return -1;
        let top = 0;
        while (!isPainted(x, top)) top++;
        box.left = Math.min(box.left, x);
        box.right = x;
        box.top = Math.min(box.top, top);
        box.bottom = Math.max(box.bottom, bottom);
        return bottom;
    });
    return { edge, box };
}

/**
 * Picks places along the edge for paint to run from.
 * @param {Int16Array} edge
 * @param {{ random: Function, size: number, count: number, floor: number, from?: number, to?: number }} options size is how big a unit is, in pixels, and floor is the ledge they stop at
 */
export function placeDrips(edge, { random, size, count, floor, from = 0, to = edge.length }) {
    // Where a drip that wide has edge to hang from on both sides, without a corner or a gap
    const fits = (x, reach) => {
        for (let i = -reach; i <= reach; i++) {
            const y = edge[x + i];
            if (!(y >= 0) || Math.abs(y - edge[x]) > reach * 0.7) return false;
        }
        return true;
    };
    // Paint gathers at the low points
    const isLow = (x) => {
        for (let i = Math.round(-9 * size); i <= 9 * size; i++) {
            if (edge[x + i] > edge[x] + 3 * size) return false;
        }
        return true;
    };
    const drips = [];
    const add = (x, long) => {
        const width = size * (long ? random(1.15, 1.6) : random(1.7, 2.5));
        const reach = Math.ceil(width * 2.2);
        if (!fits(x, reach) || !isLow(x)) return null;
        const room = floor - edge[x];
        const wanted = size * (long ? random(24, 46) : random(11, 20));
        if (room < 10 * size) return null;
        const pooled = wanted > room;
        const length = pooled ? room : wanted;
        const drip = {
            x,
            y: edge[x],
            width,
            reach,
            length,
            pooled,
            left: edge[x - reach],
            right: edge[x + reach],
        };
        drips.push(drip);
        return drip;
    };
    for (let tries = 0; drips.length < count && tries < 600; tries++) {
        const x = Math.round(random(from, to));
        if (drips.some((other) => Math.abs(other.x - x) < 16 * size)) continue;
        const long = random() > 0.45;
        if (!add(x, long) || random() > 0.3) continue;
        // Now and then, a smaller one beside it
        add(x + Math.round(random(7, 9) * size * (random() > 0.5 ? 1 : -1)), !long);
    }
    return drips;
}

/** Its outline, from one shoulder to the other. */
export function traceDrip({ x, y, width, reach, length, pooled, left, right }) {
    const end = y + length;
    const neck = y + reach * 0.9;
    const [thin, bulb] = [width * 0.72, width * 1.12];
    const path = new Path2D();
    // Starts a little way up inside, so there's no seam
    path.moveTo(x - reach, left - 3);
    path.lineTo(x - reach, left);
    path.quadraticCurveTo(x - width, y + 1, x - width * 0.9, neck);
    path.bezierCurveTo(
        x - thin,
        neck + length * 0.2,
        x - thin,
        end - bulb * 3,
        x - thin,
        end - bulb * 2.2,
    );
    path.quadraticCurveTo(x - bulb, end - bulb, x - bulb, end - bulb * 0.4);
    path.bezierCurveTo(x - bulb, end + bulb, x + bulb, end + bulb, x + bulb, end - bulb * 0.4);
    path.quadraticCurveTo(x + bulb, end - bulb, x + thin, end - bulb * 2.2);
    path.bezierCurveTo(
        x + thin,
        end - bulb * 3,
        x + thin,
        neck + length * 0.2,
        x + width * 0.9,
        neck,
    );
    path.quadraticCurveTo(x + width, y + 1, x + reach, right);
    path.lineTo(x + reach, right - 3);
    path.closePath();
    // It spreads out on a ledge
    if (pooled) path.ellipse(x, end, width * 3, width * 0.9, 0, 0, Math.PI * 2, true);
    return path;
}

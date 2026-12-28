export const makeCanvas = (width, height) =>
    Object.assign(document.createElement('canvas'), { width, height });

/** One that gets read back, which is slow without the hint. */
export function makeReadable(width, height) {
    const canvas = makeCanvas(width, height);
    canvas.getContext('2d', { willReadFrequently: true });
    return canvas;
}

/** Random, but the same every time for the same words. */
export function makeRandom(text) {
    let seed =
        [...text].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)) % 99991, 17) + 1;
    return (low = 0, high = 1) => {
        seed = (seed * 16807) % 2147483647;
        return low + (seed / 2147483647) * (high - low);
    };
}

/** A blurred copy, by shrinking it and stretching it back. */
export function soften(source, reach, width = source.width, height = source.height) {
    let small = source;
    for (let scale = 2; scale <= reach; scale *= 2) {
        const next = makeCanvas(Math.ceil(source.width / scale), Math.ceil(source.height / scale));
        next.getContext('2d').drawImage(small, 0, 0, next.width, next.height);
        small = next;
    }
    const soft = makeReadable(width, height);
    const context = soft.getContext('2d');
    context.imageSmoothingQuality = 'high';
    context.drawImage(small, 0, 0, width, height);
    return soft;
}

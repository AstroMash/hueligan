import { rgbToString } from './colorHelpers';

export function getGradientString(type, angle, points) {
    let gradientString =
        type === 'linear-gradient'
            ? `${type}(${angle}deg, `
            : `${type}(circle, `;

    gradientString += points
        .map((point) => {
            const colorString = rgbToString(point.color);
            return `${colorString} ${point.position}%`;
        })
        .join(', ');

    return gradientString + ')';
}

export function pickHex(color1, color2, weight) {
    const w1 = weight;
    const w2 = 1 - w1;
    return [
        Math.round(color1[0] * w1 + color2[0] * w2),
        Math.round(color1[1] * w1 + color2[1] * w2),
        Math.round(color1[2] * w1 + color2[2] * w2),
    ];
}

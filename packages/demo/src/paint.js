import { colorAt } from 'blendalism';

// A canvas can't blend in oklch, so each blend becomes a run of in-between colors
function listStops(gradient) {
    let { stops } = gradient;
    const [first, last] = [stops[0].position, stops.at(-1).position];
    if (gradient.repeating && last - first >= 1) {
        const turns = [];
        for (let i = Math.floor(-last / (last - first)); first + i * (last - first) < 100; i++) {
            turns.push(
                ...stops.map((stop) => ({ ...stop, position: stop.position + i * (last - first) })),
            );
        }
        stops = turns;
    }
    const whole = { ...gradient, stops };
    const list = [[0, colorAt(whole, 0)]];
    stops.forEach((stop, i) => {
        if (stop.position >= 0 && stop.position <= 100) list.push([stop.position, stop.color]);
        const next = stops[i + 1];
        const pair = next && { ...gradient, stops: [stop, next] };
        for (let k = 1; next && next.position > stop.position && k < 16; k++) {
            const position = stop.position + ((next.position - stop.position) * k) / 16;
            if (position > 0 && position < 100) list.push([position, colorAt(pair, position)]);
        }
    });
    list.push([100, colorAt(whole, 100)]);
    return list;
}

/** Fills a box the way CSS would fill an element of that size. */
export function paintGradient(context, gradient, width, height) {
    const x = (gradient.x / 100) * width;
    const y = (gradient.y / 100) * height;
    const turn = ((gradient.angle - 90) * Math.PI) / 180;
    let fill;
    context.save();
    if (gradient.type === 'linear') {
        const half = (Math.abs(width * Math.cos(turn)) + Math.abs(height * Math.sin(turn))) / 2;
        const [across, down] = [Math.cos(turn) * half, Math.sin(turn) * half];
        const [middle, center] = [width / 2, height / 2];
        fill = context.createLinearGradient(
            middle - across,
            center - down,
            middle + across,
            center + down,
        );
    } else if (gradient.type === 'conic') {
        fill = context.createConicGradient(turn, x, y);
    } else {
        const pick = gradient.size.startsWith('closest') ? Math.min : Math.max;
        const sides = [
            pick(Math.abs(x), Math.abs(width - x)),
            pick(Math.abs(y), Math.abs(height - y)),
        ];
        const corner = !gradient.size.endsWith('side');
        let radius;
        if (gradient.shape === 'circle') {
            radius = corner ? Math.hypot(...sides) : pick(...sides);
        } else {
            // Drawn as a circle, then squashed
            radius = sides[0] * (corner ? Math.SQRT2 : 1);
            context.translate(0, y);
            context.scale(1, (sides[1] || 1) / (sides[0] || 1));
            context.translate(0, -y);
        }
        fill = context.createRadialGradient(x, y, 0, x, y, Math.max(radius, 1));
    }
    for (const [position, { r, g, b, a }] of listStops(gradient)) {
        fill.addColorStop(position / 100, `rgba(${r}, ${g}, ${b}, ${a})`);
    }
    context.fillStyle = fill;
    context.fillRect(-width * 50, -height * 50, width * 100, height * 100);
    context.restore();
}

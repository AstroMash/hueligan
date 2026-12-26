/**
 * The picking area is the part of the picker above the number fields: a wheel or a square.
 *
 * An area is a class:
 *   new Area(host, { size, color, alpha, debug, onInput, onCommit, ...containers })
 *     onInput({ h?, s?, v?, a? })  while the user drags, with only the parts that changed
 *     onCommit()                   once, when they let go
 *   setColor({ h, s, v, a }), setSize(pixels), setAlpha(shown), focus(), dispose()
 */
const areas = new Map();

// Areas that aren't built in are fetched the first time a picker asks for them
const loaders = {
    square: () => import('./square.js'),
};

export function registerArea(name, Area) {
    areas.set(name, Area);
}

export function getArea(name) {
    return areas.get(name);
}

export function canLoadArea(name) {
    return Object.hasOwn(loaders, name);
}

export async function loadArea(name) {
    await loaders[name]();
    return areas.get(name);
}

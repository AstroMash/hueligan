// What Hueligan's and Blendalism's pages share.

export const $ = (id) => document.getElementById(id);

export const make = (tag, props = {}, ...children) => {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...children);
    return element;
};

export const title = (name) =>
    name.replace(/(^|-)(\w)/g, (_, dash, letter) => (dash ? ' ' : '') + letter.toUpperCase());

export const toFileName = (words) =>
    words
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-|-$/g, '') || 'blank';

export function download(file, name) {
    const url = URL.createObjectURL(file);
    make('a', { href: url, download: name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

// ---------------------------------------------------------------- code

const tokens =
    /(?<string>'[^']*'|"[^"]*")|(?<tag><\/?[\w-]+|\/?(?<!=)>)|\b(?<word>import|from|const)\b/g;

/** Lines of code, with their numbers and colors. */
export function highlight(code) {
    return code.split('\n').map((text, i, all) => {
        const line = make('span', { className: 'line' });
        let end = 0;
        for (const match of text.matchAll(tokens)) {
            const [kind] = Object.entries(match.groups).find(([, found]) => found);
            line.append(text.slice(end, match.index), make('span', { className: kind }, match[0]));
            end = match.index + match[0].length;
        }
        line.append(text.slice(end) + (i < all.length - 1 ? '\n' : ''));
        return line;
    });
}

// ---------------------------------------------------------------- copying

let timer;
export function say(text) {
    $('toast').textContent = text;
    $('toast').classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(() => $('toast').classList.remove('on'), 1800);
}

/** Makes every button with data-copy work. `praise` gives what to say, by what was copied. */
export function setUpCopying(praise) {
    document.addEventListener('click', async (event) => {
        const button = event.target.closest('[data-copy]');
        if (!button) return;
        const id = button.dataset.copy;
        try {
            await navigator.clipboard.writeText($(id).textContent);
            say(praise(id));
        } catch {
            say('Couldn’t copy. Select it and press Ctrl+C.');
        }
    });
}

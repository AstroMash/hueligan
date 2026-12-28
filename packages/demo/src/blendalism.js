import { formatGradient } from 'blendalism';
import { ThemeManager } from 'hueligan';
import { setInk } from './ink.js';
import { $, download, highlight, make, setUpCopying, title, toFileName } from './page.js';
import { Train } from './train.js';

const editor = $('editor');

// ---------------------------------------------------------------- the train

const train = new Train($('train'));
const getWords = () => $('words').value.trim();

function write() {
    const words = getWords();
    train.set({ text: words });
    $('train').ariaLabel = words
        ? `A subway car with “${words}” sprayed on it in your gradient`
        : 'A subway car with nothing on it yet';
    document.querySelector('[data-save="lettering"]').disabled = !words;
    $('respray').disabled = !words;
}
// Once the typing pauses, since a new word takes a moment to spray
let pause;
$('words').addEventListener('input', () => {
    clearTimeout(pause);
    pause = setTimeout(write, 140);
});
$('train').addEventListener('click', () => $('words').select());
$('spray').addEventListener('submit', (event) => {
    event.preventDefault();
    $('words').blur();
});
$('respray').addEventListener('click', () => train.respray());
$('spray').addEventListener('click', async ({ target }) => {
    const what = target.dataset.save;
    if (!what) return;
    clearTimeout(pause);
    write();
    download(await train.save(what), `${toFileName(getWords())}-${what}.png`);
});

// ---------------------------------------------------------------- the four ways to blend

const blends = {
    '': 'Standard',
    oklab: 'Smooth',
    oklch: 'Vivid',
    'oklch longer hue': 'Rainbow',
};
for (const [blend, name] of Object.entries(blends)) {
    const button = make('button', { type: 'button' }, name, make('i'));
    button.dataset.blend = blend;
    button.addEventListener('click', () => {
        editor.setGradient({ blend });
        paint();
    });
    $('blends').append(button);
}

// ---------------------------------------------------------------- the code

const snippets = {
    HTML: (css) => `<script
    type="module"
    src="https://cdn.jsdelivr.net/npm/blendalism/dist/browser.mjs"
></script>

<blendalism-editor
    value="${css}"
></blendalism-editor>

<script>
    document
        .querySelector('blendalism-editor')
        .addEventListener('blendalism:input', (event) => {
            document.body.style.background = event.detail.value;
        });
</script>`,
    JavaScript: (css) => `import { createEditor } from 'blendalism';

createEditor('#background', {
    value: '${css}',
    onInput: (gradient) => {
        document.body.style.background = gradient.value;
    },
});`,
    React: (css) => `import { useState } from 'react';
import { GradientEditor } from 'blendalism/react';

const [css, setCss] = useState(
    '${css}'
);

<GradientEditor
    value={css}
    onInput={(gradient) => setCss(gradient.value)}
/>`,
    Vue: (css) => `<script setup>
import { ref } from 'vue';
import { GradientEditor } from 'blendalism/vue';

const css = ref(
    '${css}'
);
</script>

<template>
    <GradientEditor v-model:value="css" />
</template>`,
};
let language = 'HTML';
for (const name of Object.keys(snippets)) {
    const button = make('button', { type: 'button', textContent: name });
    button.addEventListener('click', () => {
        language = name;
        paint();
    });
    $('tabs').append(button);
}

// ---------------------------------------------------------------- painting the page

const walls = document.querySelectorAll('.wall');
function pickInks() {
    for (const wall of walls) setInk(wall, editor.gradient);
}

function paint() {
    const { value, gradient } = editor;
    document.documentElement.style.setProperty('--gradient', value);
    pickInks();
    train.set({ gradient });
    $('snippet').replaceChildren(...highlight(snippets[language](value)));
    for (const button of $('tabs').children) {
        button.setAttribute('aria-pressed', button.textContent === language);
    }
    for (const button of $('blends').children) {
        const { blend } = button.dataset;
        const strip = { ...gradient, type: 'linear', repeating: false, angle: 90, blend };
        button.querySelector('i').style.background = formatGradient(strip);
        button.setAttribute('aria-pressed', blend === gradient.blend);
    }
}

editor.addEventListener('blendalism:input', paint);
editor.addEventListener('blendalism:change', paint);
editor.value = 'linear-gradient(100deg in oklch, #0B5FFF 0%, #FF3D81 55%, #FFD400 100%)';
paint();
// Things move when the page changes size, or a font arrives
const sizes = new ResizeObserver(pickInks);
for (const wall of walls) sizes.observe(wall);
document.fonts.ready.then(pickInks);
write();
train.load();

// ---------------------------------------------------------------- the options

// Its own two first, then the rest of Hueligan's
const themes = new Set([editor.theme, 'carbon-copy', ...ThemeManager.getThemeNames()]);
for (const name of themes) {
    $('theme').append(make('option', { value: name, textContent: title(name) }));
}
$('theme').value = editor.theme;
// The small picker is for when the editor shares a row that isn't very wide
const tight = matchMedia('(min-width: 1081px) and (max-width: 1560px)');
const fit = () => editor.setAttribute('size', tight.matches ? 'small' : 'medium');
tight.addEventListener('change', fit);
fit();
$('dress').addEventListener('change', ({ target }) =>
    editor.setAttribute(target.name, target.value),
);
$('dress').addEventListener('submit', (event) => event.preventDefault());

setUpCopying(() => 'Evidence copied.');

import { ThemeManager } from 'hueligan';
import 'hueligan/element';
import { hue } from '@hueligan/huetils';
import { $, download, highlight, make, setUpCopying, title, toFileName } from './page.js';
import { Scarf } from './scarf.js';

const root = document.documentElement;
const picker = $('main');

// ---------------------------------------------------------------- the options

const options = [
    { name: 'shape', label: 'Shape', choices: { wheel: 'Wheel', square: 'Square' } },
    {
        name: 'mode',
        label: 'Opens',
        choices: { inline: 'Inline', swatch: 'Swatch', input: 'Field' },
    },
    { name: 'size', label: 'Size', choices: { small: 'S', medium: 'M', large: 'L' } },
    { name: 'alpha', label: 'Opacity', choices: { '': 'Off', on: 'On' } },
];
const defaults = { shape: 'wheel', mode: 'inline', size: 'medium', alpha: '', theme: 'home-kit' };
const state = { ...defaults, format: 'hex' };

for (const { name, label, choices } of options) {
    const pills = Object.entries(choices).map(([value, text]) =>
        make(
            'label',
            { className: 'pill' },
            make('input', { type: 'radio', name, value, checked: value === state[name] }),
            text,
        ),
    );
    $('options').append(
        make('fieldset', {}, make('legend', { textContent: label }), make('div', {}, ...pills)),
    );
}

const format = make('select', { id: 'format', name: 'format' });
for (const value of ['hex', 'rgb', 'hsl', 'hsv']) {
    format.append(make('option', { value, textContent: value.toUpperCase() }));
}
$('options').append(
    make(
        'fieldset',
        {},
        make('legend', {}, make('label', { htmlFor: 'format', textContent: 'Output' })),
        make('div', {}, format),
    ),
);

const hints = {
    inline: '',
    swatch: 'Click the block to open it.',
    input: 'Click the field, or type a color in it.',
};

function set(name, value) {
    state[name] = value;
    if (name === 'theme') {
        for (const each of document.querySelectorAll('hueligan-picker')) {
            each.setAttribute('theme', value);
        }
    } else if (name === 'alpha') picker.toggleAttribute('alpha', !!value);
    else if (name !== 'format') picker.setAttribute(name, value);
    // rgba() and the others that end in "a" are for when there's opacity to write down
    picker.setAttribute('format', state.format + (state.alpha ? 'a' : ''));

    $('hint').textContent = hints[state.mode];
    $('hint').hidden = !hints[state.mode];
    const stage = document.querySelector('.stage');
    stage.classList.toggle('large', state.size === 'large' && state.mode === 'inline');
    stage.classList.toggle('tucked', state.mode !== 'inline');
    $('wearing').textContent = `Wearing ${title(state.theme)}`;
    for (const button of $('kits').children) {
        button.setAttribute('aria-pressed', button.dataset.theme === state.theme);
    }
    paint();
}

$('options').addEventListener('change', (event) => set(event.target.name, event.target.value));
$('options').addEventListener('submit', (event) => event.preventDefault());

// ---------------------------------------------------------------- the code

const snippets = {
    HTML: (used) =>
        `<script type="module" src="https://cdn.jsdelivr.net/npm/hueligan@1/dist/element.mjs"></script>\n\n<hueligan-picker${used
            .map(([name, value]) => `\n    ${name}${value === true ? '' : `="${value}"`}`)
            .join('')}\n></hueligan-picker>`,
    JavaScript: (used) =>
        `import { createPicker } from 'hueligan';\n\ncreatePicker('#colors', {${used
            .map(([name, value]) => `\n    ${name}: ${value === true ? value : `'${value}'`},`)
            .join('')}\n    onChange: (color) => {\n        console.log(color.value);\n    },\n});`,
    React: (used) =>
        `import { HueliganPicker }\n    from 'hueligan/react';\n\n<HueliganPicker${used
            .map(([name, value]) =>
                name === 'value'
                    ? '\n    value={color}'
                    : `\n    ${name}${value === true ? '' : `="${value}"`}`,
            )
            .join('')}\n    onChange={(picked) =>\n        setColor(picked.value)}\n/>`,
    Vue: (used) =>
        `import { HueliganPickerVue3\n    as HueliganPicker }\n    from 'hueligan/vue';\n\n<HueliganPicker${used
            .map(([name, value]) =>
                name === 'value'
                    ? '\n    v-model:value="color"'
                    : `\n    ${name}${value === true ? '' : `="${value}"`}`,
            )
            .join('')}\n/>`,
};
let language = 'HTML';

for (const name of Object.keys(snippets)) {
    const button = make('button', { type: 'button', textContent: name });
    button.addEventListener('click', () => {
        language = name;
        showCode(picker.getValue());
    });
    $('tabs').append(button);
}

function showCode(color) {
    const used = [['value', color.value]];
    for (const name of ['shape', 'mode', 'size', 'theme']) {
        if (state[name] !== defaults[name]) used.push([name, state[name]]);
    }
    if (color.format !== 'hex') used.push(['format', color.format]);
    if (state.alpha) used.push(['alpha', true]);

    $('snippet').replaceChildren(...highlight(snippets[language](used)));
    for (const button of $('tabs').children) {
        button.setAttribute('aria-pressed', button.textContent === language);
    }
}

// ---------------------------------------------------------------- painting the page

const formats = ['hex', 'rgb', 'hsl', 'hsv'];
for (const name of formats) {
    const text = make('span', { id: `value-${name}` });
    const button = make(
        'button',
        { type: 'button', title: 'Copy' },
        make('b', { textContent: name.toUpperCase() }),
        text,
    );
    button.dataset.copy = text.id;
    $('values').append(button);
}

function write(name, color) {
    if (name === 'hex') return state.alpha ? color.hexa : color.hex;
    const [first, second, third] = color[name];
    const unit = name === 'rgb' ? '' : '%';
    const body = `${first}, ${second}${unit}, ${third}${unit}`;
    return state.alpha
        ? `${name}a(${body}, ${Math.round(color.alpha * 100) / 100})`
        : `${name}(${body})`;
}

function paint() {
    const color = picker.getValue();
    // See-through colors go over the page's white
    const alpha = state.alpha ? color.alpha : 1;
    const [r, g, b] = color.rgb.map((part) => Math.round(part * alpha + 255 * (1 - alpha)));
    const wall = hue({ r, g, b });
    const black = { r: 17, g: 17, b: 17 };
    const white = { r: 255, g: 255, b: 255 };
    const dark = wall.getContrast(black) >= wall.getContrast(white);

    root.style.setProperty('--wall', `rgb(${r}, ${g}, ${b})`);
    root.style.setProperty('--ink', dark ? '#111' : '#fff');
    root.style.setProperty('--ink-flip', dark ? '#fff' : '#111');
    // The painted letters take the other one, unless that would vanish into the wall
    const other = dark ? white : black;
    root.style.setProperty(
        '--spray',
        wall.getContrast(other) >= 1.35 ? (dark ? '#fff' : '#111') : dark ? '#111' : '#fff',
    );
    document.querySelector('meta[name="theme-color"]').content = `rgb(${r}, ${g}, ${b})`;

    for (const name of formats) $(`value-${name}`).textContent = write(name, color);
    showCode(color);
}

// The one beside the kits is the same picker, seen from further down the page
const twin = $('fitting');
for (const [from, to] of [
    [picker, twin],
    [twin, picker],
]) {
    for (const event of ['hueligan:input', 'hueligan:change']) {
        from.addEventListener(event, () => {
            const { hex } = from.getValue();
            if (to.getValue().hex !== hex) to.setValue(hex);
            paint();
        });
    }
}

// ---------------------------------------------------------------- the scarf

const scarf = new Scarf($('scarf'));
const getTeam = () => $('words').value.trim();

function letter() {
    const team = getTeam();
    scarf.set({ text: team });
    $('scarf').ariaLabel = team
        ? `A football crowd holding up a knitted scarf that says “${team}”`
        : 'A football crowd holding up a knitted scarf with no name on it';
}
$('words').addEventListener('input', letter);
$('scarf').addEventListener('click', () => $('words').select());
$('club').addEventListener('submit', (event) => {
    event.preventDefault();
    $('words').blur();
});
$('club').addEventListener('click', async ({ target }) => {
    const what = target.dataset.save;
    if (what) download(await scarf.save(what), `${toFileName(getTeam())}-${what}.png`);
});
for (const part of document.querySelectorAll('[data-part]')) {
    for (const event of ['hueligan:input', 'hueligan:change']) {
        part.addEventListener(event, ({ detail }) =>
            scarf.set({ [part.dataset.part]: detail.hex }),
        );
    }
}
letter();
scarf.load();

// ---------------------------------------------------------------- the kits

const themes = ThemeManager.getThemeNames();
$('kit-count').textContent = themes.length;
for (const name of themes) {
    const vars = ThemeManager.getCSSVariables(name);
    const button = make('button', { type: 'button' }, make('span', {}, title(name)), make('i'));
    button.dataset.theme = name;
    for (const [short, long] of [
        ['bg', 'bg'],
        ['fg', 'text'],
        ['line', 'border'],
        ['ring', 'focus-ring'],
        ['raised', 'surface-raised'],
        ['stripe', 'stripe'],
        ['accent', 'accent'],
    ]) {
        button.style.setProperty(`--${short}`, vars[`--hg-${long}`]);
    }
    button.classList.toggle('striped', !!vars['--hg-stripe']);
    button.addEventListener('click', () => set('theme', name));
    $('kits').append(button);
}
$('own').replaceChildren(
    ...highlight(`import { ThemeManager } from 'hueligan';

ThemeManager.register('sunday-league', {
    extends: 'home-kit',
    colors: {
        bg: '#0b3d2e',
        selected: '#ff6b35',
        stripe: '#ff6b35',
    },
});`),
);

setUpCopying((id) =>
    id === 'snippet' || id === 'install'
        ? 'Copied. Up the Hues.'
        : 'Color copied. Consider it yours.',
);

set('mode', 'inline');

import { ThemeManager } from 'hueligan';
import 'hueligan/element';
import { hue } from '@hueligan/huetils';

const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const picker = $('main');

// ---------------------------------------------------------------- the options

const options = [
    { name: 'shape', label: 'Shape', choices: { wheel: 'Wheel', square: 'Square' } },
    {
        name: 'mode',
        label: 'Opens',
        choices: { inline: 'Always there', swatch: 'From a block', input: 'From a field' },
    },
    { name: 'size', label: 'Size', choices: { small: 'Small', medium: 'Medium', large: 'Large' } },
    { name: 'alpha', label: 'Opacity', choices: { '': 'Off', on: 'On' } },
];
const defaults = { shape: 'wheel', mode: 'inline', size: 'medium', alpha: '', theme: 'dark' };
const state = { ...defaults, format: 'hex' };

const make = (tag, props = {}, ...children) => {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...children);
    return element;
};

for (const { name, label, choices } of options) {
    const pills = Object.entries(choices).map(([value, text]) =>
        make(
            'label',
            { className: 'pill' },
            make('input', { type: 'radio', name, value, checked: value === state[name] }),
            text
        )
    );
    $('options').append(
        make('fieldset', {}, make('legend', { textContent: label }), make('div', {}, ...pills))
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
        make('legend', {}, make('label', { htmlFor: 'format', textContent: 'Gives you' })),
        make('div', {}, format)
    )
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
    for (const button of $('theme-list').children) {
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
                    : `\n    ${name}${value === true ? '' : `="${value}"`}`
            )
            .join('')}\n    onChange={(picked) =>\n        setColor(picked.value)}\n/>`,
    Vue: (used) =>
        `import { HueliganPickerVue3\n    as HueliganPicker }\n    from 'hueligan/vue';\n\n<HueliganPicker${used
            .map(([name, value]) =>
                name === 'value'
                    ? '\n    v-model:value="color"'
                    : `\n    ${name}${value === true ? '' : `="${value}"`}`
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

    $('snippet').textContent = snippets[language](used);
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
        text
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
        wall.getContrast(other) >= 1.35 ? (dark ? '#fff' : '#111') : dark ? '#111' : '#fff'
    );
    document.querySelector('meta[name="theme-color"]').content = `rgb(${r}, ${g}, ${b})`;

    for (const name of formats) $(`value-${name}`).textContent = write(name, color);
    showCode(color);
}

picker.addEventListener('hueligan:input', paint);
picker.addEventListener('hueligan:change', paint);

// ---------------------------------------------------------------- the scarf

const svg = (tag, attributes) => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    return element;
};

for (const x of [104, 160, 216, 960, 1016, 1072]) {
    $('stripes').append(svg('rect', { x: x - 2, y: 0, width: 28, height: 250 }));
}
for (let i = 0; i < 15; i++) {
    const y = 37 + i * 10;
    const length = 44 + ((i * 7) % 5) * 4;
    const kind = i % 2 ? 'a' : 'b';
    $('fringe').append(
        svg('rect', { x: 72 - length, y, width: length, height: 7.5, rx: 3.5, class: kind }),
        svg('rect', { x: 1128, y, width: length, height: 7.5, rx: 3.5, class: kind })
    );
}

for (const part of document.querySelectorAll('[data-part]')) {
    part.addEventListener('hueligan:input', ({ detail }) =>
        root.style.setProperty(`--${part.dataset.part}`, detail.hex)
    );
    part.addEventListener('hueligan:change', ({ detail }) =>
        root.style.setProperty(`--${part.dataset.part}`, detail.hex)
    );
}

// ---------------------------------------------------------------- the themes

const themes = ThemeManager.getThemeNames();
$('theme-count').textContent = themes.length;
for (const name of themes) {
    const vars = ThemeManager.getCSSVariables(name);
    const text = name.replaceAll('-', ' ');
    const button = make(
        'button',
        { type: 'button' },
        make('span', { textContent: text[0].toUpperCase() + text.slice(1) }),
        make('i')
    );
    button.dataset.theme = name;
    for (const [short, long] of [
        ['bg', 'bg'],
        ['fg', 'text'],
        ['line', 'border'],
        ['ring', 'focus-ring'],
        ['raised', 'surface-raised'],
    ]) {
        button.style.setProperty(`--${short}`, vars[`--hg-${long}`]);
    }
    button.addEventListener('click', () => {
        set('theme', name);
        say(`${text[0].toUpperCase() + text.slice(1)} is on every picker`);
    });
    $('theme-list').append(button);
}

// ---------------------------------------------------------------- copying

let timer;
function say(text) {
    $('toast').textContent = text;
    $('toast').classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(() => $('toast').classList.remove('on'), 1800);
}

document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy]');
    if (!button) return;
    const text = $(button.dataset.copy).textContent;
    try {
        await navigator.clipboard.writeText(text);
        say(button.dataset.copy === 'snippet' ? 'Copied the code' : `Copied ${text}`);
    } catch {
        say("Couldn't copy. Select it and press Ctrl+C.");
    }
});

set('mode', 'inline');

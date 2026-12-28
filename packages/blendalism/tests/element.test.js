import { ThemeManager } from 'hueligan';
import { createEditor } from '../src/index.js';

const VALUE = 'linear-gradient(90deg, #FF0000 0%, #00FF00 50%, #0000FF 100%)';
let editor;
let inputs;
let changes;
const $ = (selector) => editor.shadowRoot.querySelector(selector);
const $$ = (selector) => [...editor.shadowRoot.querySelectorAll(selector)];
const press = (target, key, more = {}) =>
    target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more }),
    );
const type = (field, value) => {
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
};

beforeAll(() => {
    globalThis.structuredClone ??= (value) => JSON.parse(JSON.stringify(value));
});
beforeEach(() => {
    document.body.innerHTML = '';
    inputs = [];
    changes = [];
    editor = createEditor(document.body, {
        value: VALUE,
        onInput: (gradient) => inputs.push(gradient.value),
        onChange: (gradient) => changes.push(gradient.value),
    });
});

test('shows the gradient it was given, and says nothing about it', () => {
    expect(editor.value).toBe(VALUE);
    expect($$('.stop')).toHaveLength(3);
    expect($$('[name=color]').map((field) => field.value)).toEqual([
        '#FF0000',
        '#00FF00',
        '#0000FF',
    ]);
    expect(changes).toEqual([]);
});

test('arrow keys move a stop, and past another one', () => {
    const [, green] = $$('.stop');
    green.focus();
    press(green, 'ArrowRight');
    expect(changes.at(-1)).toBe(VALUE.replace('50%', '51%'));
    press(green, 'End');
    press(green, 'Home');
    expect(editor.gradient.stops.map((stop) => stop.position)).toEqual([0, 0, 100]);
    expect(editor.shadowRoot.activeElement).toBe(green);
});

test('Delete takes a stop away, down to two', () => {
    press($$('.stop')[1], 'Delete');
    expect($$('.stop')).toHaveLength(2);
    press($$('.stop')[1], 'Delete');
    expect($$('.stop')).toHaveLength(2);
    expect($$('[data-do=remove]').every((button) => button.disabled)).toBe(true);
});

test('a hex typed in the list changes that color', () => {
    type($$('[name=color]')[0], 'ffcc00');
    expect(changes).toEqual([VALUE.replace('#FF0000', '#FFCC00')]);
    type($$('[name=color]')[0], 'nope');
    expect(changes).toHaveLength(1);
    expect($$('[name=color]')[0].getAttribute('aria-invalid')).toBe('true');
});

test('the picker changes the chosen stop, and choosing one is not a change', () => {
    const picker = $('hueligan-picker');
    $$('.swatch')[1].click();
    expect(picker.getValue().hex.toUpperCase()).toContain('00FF00');
    expect(changes).toEqual([]);
    picker.setValue('#123456');
    expect(changes).toEqual([VALUE.replace('#00FF00', '#123456')]);
    $$('.swatch')[2].click();
    expect(changes).toHaveLength(1);
});

test('buttons add, flip and space the stops', () => {
    $('[data-do=add]').click();
    expect(editor.gradient.stops).toHaveLength(4);
    $('[data-do=spread]').click();
    expect(editor.gradient.stops.map((stop) => stop.position)).toEqual([0, 33.33, 66.67, 100]);
    $('[data-do=flip]').click();
    expect(editor.value.startsWith('linear-gradient(90deg, #0000FF 0%')).toBe(true);
});

test('pasted CSS replaces it, or says why not', () => {
    type($('[name=css]'), 'background: radial-gradient(circle, #111, #eee);');
    expect(changes).toEqual(['radial-gradient(circle at 50% 50%, #111111 0%, #EEEEEE 100%)']);
    type($('[name=css]'), 'linear-gradient(#111)');
    expect($('.problem').hidden).toBe(false);
    expect(changes).toHaveLength(1);
});

test('the type decides which settings show', () => {
    const shown = () => $$('.field:not([hidden]) [name]').map((field) => field.name);
    expect(shown()).toEqual(['angle', 'blend']);
    editor.setGradient({ type: 'radial' });
    expect(shown()).toEqual(['shape', 'x', 'y', 'blend']);
    editor.setGradient({ type: 'conic' });
    expect(shown()).toEqual(['angle', 'x', 'y', 'blend']);
});

test('has a printed look, which themes made from it get too', () => {
    const printed = () => [
        $('.blendalism').classList.contains('printed'),
        $('hueligan-picker').shadowRoot.querySelector('[data-hueligan-look]') !== null,
    ];
    expect(editor.theme).toBe('wheatpaste');
    expect($('.blendalism').style.getPropertyValue('--hg-bg')).toBe('#f6f1e5');
    expect(printed()).toEqual([true, true]);
    editor.theme = 'light';
    expect(printed()).toEqual([false, false]);
    ThemeManager.register('mine', { extends: 'carbon-copy', colors: { bg: '#002233' } });
    editor.theme = 'mine';
    expect($('.blendalism').style.getPropertyValue('--hg-bg')).toBe('#002233');
    expect(printed()).toEqual([true, true]);
});

test('follows its attributes, and survives being moved', () => {
    editor.setAttribute('value', 'linear-gradient(0deg, #000000 0%, #FFFFFF 100%)');
    editor.setAttribute('theme', 'light');
    editor.setAttribute('disabled', '');
    expect($('.blendalism').style.getPropertyValue('--hg-bg')).toBe('#fafaf9');
    expect($('hueligan-picker').getAttribute('theme')).toBe('light');
    const box = document.createElement('div');
    document.body.append(box);
    box.append(editor);
    expect(editor.value).toBe('linear-gradient(0deg, #000000 0%, #FFFFFF 100%)');
    expect($$('hueligan-picker')).toHaveLength(1);
});

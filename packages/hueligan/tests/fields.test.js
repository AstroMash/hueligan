import { HueliganCore } from '../src/core.js';

let picker;
let container;
let seen;

beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    seen = [];
    picker = new HueliganCore({
        container,
        value: '#336699',
        alpha: true,
        onInput: (color) => seen.push(['input', color.hexa]),
        onChange: (color) => seen.push(['change', color.hexa]),
    });
});

afterEach(() => {
    picker.dispose();
    container.remove();
});

const field = (name) => picker.inputControls[name];

function type(name, text) {
    const input = field(name).hiddenInput;
    field(name).enterEditMode();
    input.value = text;
    input.dispatchEvent(new Event('input'));
}

test('typing a hex color changes the picker once it is a color', () => {
    type('hex', 'FF');
    expect(seen).toEqual([]);
    type('hex', 'FF0000');
    expect(seen).toEqual([['input', '#FF0000FF']]);
    expect(field('hex').hiddenInput.value).toBe('FF0000');
});

test('the other fields follow a typed color', () => {
    type('hex', 'FF0000');
    field('hex').hiddenInput.dispatchEvent(new Event('blur'));
    expect(seen.at(-1)).toEqual(['change', '#FF0000FF']);
    expect([field('red').value, field('green').value, field('hue').value]).toEqual([255, 0, 0]);
    expect(field('hexa').value).toBe('FF0000FF');
});

test('text that is not a color is put back', () => {
    type('hex', 'ZZZ');
    field('hex').hiddenInput.dispatchEvent(new Event('blur'));
    expect(seen).toEqual([]);
    expect(field('hex').value).toBe('336699');
    expect(picker.getValue().hex).toBe('#336699');
});

test('the other fields follow a slider', () => {
    field('red').root.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    expect(field('hex').value).toBe('FF6699');
    expect(field('hexa').value).toBe('FF6699FF');
    field('alpha').root.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    expect(field('hexa').value).toBe('FF669900');
});

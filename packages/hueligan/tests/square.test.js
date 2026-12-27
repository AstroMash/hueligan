import '../src/element.js';
import { createPicker } from '../src/factory.js';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

function sized(element, width, height) {
    element.getBoundingClientRect = () => ({ left: 0, top: 0, width, height });
    return element;
}

const pointer = (element, type, x, y = 0) =>
    element.dispatchEvent(
        new MouseEvent(type, { clientX: x, clientY: y, bubbles: true, cancelable: true })
    );

const press = (element, key, extra = {}) =>
    element.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })
    );

describe('Square shape', () => {
    let host;
    let picker;
    let onInput;
    let onChange;
    const $ = (selector) => host.querySelector(selector);

    async function make(options = {}) {
        onInput = jest.fn();
        onChange = jest.fn();
        picker = createPicker(host, {
            shape: 'square',
            value: '#ff0000',
            onInput,
            onChange,
            ...options,
        });
        await flush();
    }

    beforeEach(() => {
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    afterEach(() => {
        picker?.destroy();
        picker = null;
        host.remove();
    });

    test('shows the square and not the wheel', async () => {
        await make();
        expect($('.hueligan-square')).toBeTruthy();
        expect($('.hueligan-hue-slider')).toBeTruthy();
        expect($('canvas')).toBeNull();
    });

    test('dragging sends input as it moves and change once at the end', async () => {
        await make();
        const square = sized($('.hueligan-square'), 200, 100);
        pointer(square, 'pointerdown', 100, 0);
        pointer(square, 'pointermove', 100, 50);
        expect(onInput).toHaveBeenCalledTimes(2);
        expect(onChange).not.toHaveBeenCalled();
        pointer(square, 'pointerup', 100, 50);
        pointer(square, 'lostpointercapture', 100, 50);
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls[0][0].hsv).toEqual([0, 50, 50]);
    });

    test('dragging past the edge stops at the edge', async () => {
        await make();
        const square = sized($('.hueligan-square'), 200, 100);
        pointer(square, 'pointerdown', 100, 50);
        pointer(square, 'pointermove', 900, -900);
        pointer(square, 'pointerup', 900, -900);
        expect(picker.getValue().hsv).toEqual([0, 100, 100]);
    });

    test('clicking where the color already is sends nothing', async () => {
        await make();
        const square = sized($('.hueligan-square'), 200, 100);
        pointer(square, 'pointerdown', 200, 0);
        pointer(square, 'pointerup', 200, 0);
        expect(onInput).not.toHaveBeenCalled();
        expect(onChange).not.toHaveBeenCalled();
    });

    test('the hue stays put when the color goes to gray or black', async () => {
        await make({ value: '#0000ff' });
        const square = sized($('.hueligan-square'), 200, 100);
        pointer(square, 'pointerdown', 0, 100);
        pointer(square, 'pointermove', 200, 0);
        pointer(square, 'pointerup', 200, 0);
        expect(picker.getValue().hex.toLowerCase()).toBe('#0000ff');
    });

    test('hue and opacity sliders', async () => {
        await make({ alpha: true });
        const hue = sized($('.hueligan-hue-slider'), 360, 10);
        pointer(hue, 'pointerdown', 120);
        pointer(hue, 'pointerup', 120);
        expect(picker.getValue().hex.toLowerCase()).toBe('#00ff00');

        const alpha = sized($('.hueligan-alpha-slider'), 100, 10);
        pointer(alpha, 'pointerdown', 25);
        pointer(alpha, 'pointerup', 25);
        expect(picker.getValue().alpha).toBe(0.25);
        expect(onChange).toHaveBeenCalledTimes(2);
    });

    test('the opacity slider follows the alpha setting', async () => {
        await make();
        expect($('.hueligan-alpha-slider').hidden).toBe(true);
        picker.setAlpha(true);
        expect($('.hueligan-alpha-slider').hidden).toBe(false);
    });

    test('works from the keyboard', async () => {
        await make({ alpha: true });
        const square = $('.hueligan-square');
        press(square, 'ArrowLeft');
        press(square, 'ArrowDown', { shiftKey: true });
        expect(picker.getValue().hsv).toEqual([0, 99, 90]);
        press($('.hueligan-hue-slider'), 'End');
        expect(picker.getValue().hsv[0]).toBe(360);
        press($('.hueligan-hue-slider'), 'Home');
        press($('.hueligan-alpha-slider'), 'PageDown');
        expect(picker.getValue().alpha).toBeCloseTo(0.9);
        expect(onChange).toHaveBeenCalledTimes(5);

        // Already at the end, and a key it doesn't use
        press($('.hueligan-hue-slider'), 'Home');
        press(square, 'a');
        expect(onChange).toHaveBeenCalledTimes(5);
        expect(square.getAttribute('aria-valuetext')).toBe('Saturation: 99%, Brightness: 90%');
    });

    test('switching shape keeps the color and leaves nothing behind', async () => {
        await make({ shape: 'wheel', value: '#2563eb' });
        const before = picker.getValue().hex;
        expect($('.wheel-canvas')).toBeTruthy();
        picker.setShape('square');
        await flush();
        expect($('canvas')).toBeNull();
        picker.setShape('wheel');
        expect($('.hueligan-square')).toBeNull();
        expect(host.querySelectorAll('canvas')).toHaveLength(2);
        expect(picker.getValue().hex).toBe(before);
        expect(onChange).not.toHaveBeenCalled();
    });

    test('an unknown shape gives the wheel', async () => {
        await make({ shape: 'triangle' });
        expect($('.wheel-canvas')).toBeTruthy();
    });

    test('a disabled picker is closed to the keyboard too', async () => {
        await make({ disabled: true });
        expect($('.hueligan-container').hasAttribute('inert')).toBe(true);
        picker.setDisabled(false);
        expect($('.hueligan-container').hasAttribute('inert')).toBe(false);
    });

    test('works as an attribute on the web component', async () => {
        const element = document.createElement('hueligan-picker');
        element.setAttribute('shape', 'square');
        document.body.appendChild(element);
        await flush();
        expect(element.shape).toBe('square');
        expect(element.shadowRoot.querySelector('.hueligan-square')).toBeTruthy();
        element.shape = 'wheel';
        expect(element.shadowRoot.querySelector('.wheel-canvas')).toBeTruthy();
        element.remove();
    });
});

describe('Loading the square', () => {
    let host;

    beforeEach(() => {
        jest.resetModules();
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    afterEach(() => host.remove());

    test('a picker removed while it loads stays removed', async () => {
        const { createPicker: create } = await import('../src/factory.js');
        const picker = create(host, { shape: 'square' });
        expect(host.querySelector('.hueligan-square')).toBeNull();
        picker.destroy();
        await flush();
        expect(host.innerHTML).toBe('');
    });

    test('focus asked for early lands once it is ready', async () => {
        const { createPicker: create } = await import('../src/factory.js');
        const picker = create(host, { shape: 'square' });
        picker.focus();
        await flush();
        expect(document.activeElement).toBe(host.querySelector('.hueligan-square'));
        picker.destroy();
    });

    test('changing your mind while it loads leaves the last choice', async () => {
        const { createPicker: create } = await import('../src/factory.js');
        const picker = create(host, { shape: 'wheel' });
        picker.setShape('square');
        picker.setShape('wheel');
        await flush();
        expect(host.querySelector('.hueligan-square')).toBeNull();
        expect(host.querySelectorAll('.wheel-canvas')).toHaveLength(1);
        picker.destroy();
    });
});

test('removing a picker takes its theme menu listener with it', () => {
    const add = jest.spyOn(document, 'addEventListener');
    const remove = jest.spyOn(document, 'removeEventListener');
    const host = document.createElement('div');
    document.body.appendChild(host);
    createPicker(host, { showThemeSelector: true }).destroy();
    const count = (spy) => spy.mock.calls.filter(([type]) => type === 'click').length;
    expect(count(add)).toBe(1);
    expect(count(remove)).toBe(1);
    host.remove();
    add.mockRestore();
    remove.mockRestore();
});

import '../src/element.js';
import { createPicker } from '../src/factory.js';
import { readField } from '../src/opener.js';
import { ColorUtils } from '../src/utils/color.js';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const press = (element, key, extra = {}) => {
    const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        composed: true,
        cancelable: true,
        ...extra,
    });
    element.dispatchEvent(event);
    return event;
};
const fire = (element, type) =>
    element.dispatchEvent(new Event(type, { bubbles: true, composed: true, cancelable: true }));
const type = (field, text) => {
    field.value = text;
    fire(field, 'input');
};

describe('Ways to open the picker', () => {
    let host;
    let picker;
    let on;
    const $ = (selector) => host.querySelector(selector);

    async function make(options = {}) {
        on = { onInput: jest.fn(), onChange: jest.fn(), onOpen: jest.fn(), onClose: jest.fn() };
        picker = createPicker(host, { value: '#2563eb', ...on, ...options });
        await flush();
    }

    function onPage(html) {
        const holder = document.createElement('div');
        holder.innerHTML = html;
        document.body.appendChild(holder);
        return holder.firstElementChild;
    }

    beforeEach(() => {
        host = document.createElement('div');
        document.body.appendChild(host);
    });

    afterEach(() => {
        picker?.destroy();
        picker = null;
        document.body.innerHTML = '';
    });

    test('inline is the default, and always open', async () => {
        await make();
        expect($('.hueligan-popup')).toBeNull();
        expect($('.hueligan-container').hidden).toBe(false);
        expect($('.wheel-canvas')).toBeTruthy();
        expect(picker.isOpen()).toBe(true);
    });

    describe('swatch', () => {
        test('starts closed, without drawing the wheel yet', async () => {
            await make({ mode: 'swatch' });
            expect($('.hueligan-swatch')).toBeTruthy();
            expect($('.hueligan-field')).toBeNull();
            expect($('.hueligan-popup').hidden).toBe(true);
            expect($('canvas')).toBeNull();
            expect(picker.isOpen()).toBe(false);
            expect(picker.getValue().hex).toBe('#2563EB');
        });

        test('a click opens it and moves the focus in, and another closes it', async () => {
            await make({ mode: 'swatch' });
            const swatch = $('.hueligan-swatch');
            swatch.click();
            expect($('.hueligan-popup').hidden).toBe(false);
            expect(swatch.getAttribute('aria-expanded')).toBe('true');
            expect(document.activeElement).toBe($('.wheel-canvas'));
            expect(on.onOpen).toHaveBeenCalledTimes(1);
            swatch.click();
            expect($('.hueligan-popup').hidden).toBe(true);
            expect(swatch.getAttribute('aria-expanded')).toBe('false');
            expect(on.onClose).toHaveBeenCalledTimes(1);
        });

        test('Escape closes it, gives the focus back, and goes no further', async () => {
            await make({ mode: 'swatch' });
            const outer = jest.fn();
            document.body.addEventListener('keydown', outer);
            picker.open();
            press($('.wheel-canvas'), 'Escape');
            expect(picker.isOpen()).toBe(false);
            expect(document.activeElement).toBe($('.hueligan-swatch'));
            expect(outer).not.toHaveBeenCalled();
            document.body.removeEventListener('keydown', outer);
        });

        test('a press outside closes it, and one inside does not', async () => {
            await make({ mode: 'swatch' });
            picker.open();
            fire($('.hueligan-input-controls'), 'pointerdown');
            expect(picker.isOpen()).toBe(true);
            fire(document.body, 'pointerdown');
            expect(picker.isOpen()).toBe(false);
        });

        test('shows the color, in the button and to screen readers', async () => {
            await make({ mode: 'swatch' });
            picker.setValue('#ff0000');
            expect($('.hueligan-trigger').style.getPropertyValue('--hueligan-color')).toBe(
                'rgba(255, 0, 0, 1)'
            );
            expect($('.hueligan-swatch').getAttribute('aria-label')).toContain('#FF0000');
        });

        test('disabling closes it and keeps it closed', async () => {
            await make({ mode: 'swatch' });
            picker.open();
            picker.setDisabled(true);
            expect(picker.isOpen()).toBe(false);
            expect($('.hueligan-swatch').disabled).toBe(true);
            picker.open();
            expect(picker.isOpen()).toBe(false);
        });

        test('works with the square', async () => {
            await make({ mode: 'swatch', shape: 'square' });
            expect($('.hueligan-square')).toBeNull();
            picker.open();
            await flush();
            expect($('.hueligan-square')).toBeTruthy();
            expect(document.activeElement).toBe($('.hueligan-square'));
        });

        test('asked to open before it is ready, it opens once it is', async () => {
            picker = createPicker(host, { mode: 'swatch' });
            picker.open();
            await flush();
            expect(picker.isOpen()).toBe(true);
        });
    });

    describe('input', () => {
        test('typing a color picks it, and leaving the field commits once', async () => {
            await make({ mode: 'input' });
            const field = $('.hueligan-field');
            expect(field.value).toBe('#2563EB');
            type(field, 'f00');
            expect(on.onInput).toHaveBeenCalledTimes(1);
            expect(picker.getValue().hex).toBe('#FF0000');
            expect(field.value).toBe('f00');
            fire(field, 'change');
            expect(field.value).toBe('#FF0000');
            expect(on.onChange).toHaveBeenCalledTimes(1);
            fire(field, 'change');
            expect(on.onChange).toHaveBeenCalledTimes(1);
        });

        test('something that is not a color is marked, then put back', async () => {
            await make({ mode: 'input' });
            const field = $('.hueligan-field');
            type(field, 'blurple');
            expect(field.getAttribute('aria-invalid')).toBe('true');
            expect(on.onInput).not.toHaveBeenCalled();
            fire(field, 'change');
            expect(field.value).toBe('#2563EB');
            expect(field.getAttribute('aria-invalid')).toBe('false');
            expect(on.onChange).not.toHaveBeenCalled();
        });

        test('a click opens it but leaves the focus in the field; arrow down moves in', async () => {
            await make({ mode: 'input' });
            const field = $('.hueligan-field');
            field.focus();
            field.click();
            expect(picker.isOpen()).toBe(true);
            expect(document.activeElement).toBe(field);
            press(field, 'ArrowDown');
            expect(document.activeElement).toBe($('.wheel-canvas'));
        });

        test('follows the format, and shows opacity when there is some', async () => {
            await make({ mode: 'input', format: 'rgb', alpha: true });
            const field = $('.hueligan-field');
            expect(field.value).toBe('rgb(37, 99, 235)');
            picker.setValue('#2563eb80');
            expect(field.value).toBe('rgba(37, 99, 235, 0.5)');
            picker.setFormat('hex');
            expect(field.value).toBe('#2563EB80');
        });
    });

    describe('attach', () => {
        test('opens from a button on the page, and leaves it as it was', async () => {
            const button = onPage('<button id="mine">Color</button>');
            await make({ attach: '#mine' });
            expect($('.hueligan-swatch')).toBeNull();
            button.click();
            expect(picker.isOpen()).toBe(true);
            expect(button.getAttribute('aria-expanded')).toBe('true');
            picker.destroy();
            picker = null;
            expect(button.outerHTML.replace(' style=""', '')).toBe(
                '<button id="mine">Color</button>'
            );
            button.click();
        });

        test("a field's own color wins, and picking acts like typing in it", async () => {
            const field = onPage('<input id="mine" value="#00ff00" />');
            await make({ attach: field });
            expect(picker.getValue().hex).toBe('#00FF00');
            expect(field.value).toBe('#00ff00');
            expect(on.onChange).not.toHaveBeenCalled();

            const seen = [];
            ['input', 'change'].forEach((name) =>
                field.addEventListener(name, () => seen.push([name, field.value]))
            );
            picker.setValue('#ff0000');
            expect(seen).toEqual([
                ['input', '#FF0000'],
                ['change', '#FF0000'],
            ]);
            expect(on.onChange).toHaveBeenCalledTimes(1);
        });

        test('an empty field stays empty until something is picked', async () => {
            const field = onPage('<input id="mine" />');
            await make({ attach: field });
            picker.open();
            picker.close();
            expect(field.value).toBe('');
            type(field, '');
            fire(field, 'change');
            expect(field.value).toBe('');
            expect(field.getAttribute('aria-invalid')).toBe('false');
            picker.setValue('#ff0000');
            expect(field.value).toBe('#FF0000');
        });

        test("takes the place of the browser's own color picker", async () => {
            const field = onPage('<input type="color" id="mine" value="#00ff00" />');
            await make({ attach: field, format: 'rgb' });
            const click = new MouseEvent('click', { bubbles: true, cancelable: true });
            field.dispatchEvent(click);
            expect(click.defaultPrevented).toBe(true);
            expect(picker.isOpen()).toBe(true);
            picker.setValue('#FF0000');
            expect(field.value).toBe('#ff0000');
        });

        test('nothing there: says so, and gives a swatch', async () => {
            const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
            await make({ attach: '#nope' });
            expect(warn).toHaveBeenCalledWith(expect.stringContaining('#nope'));
            expect($('.hueligan-swatch')).toBeTruthy();
        });
    });

    test('switching between ways keeps the color and leaves nothing behind', async () => {
        await make({ mode: 'swatch' });
        picker.setValue('#ff0000');
        picker.setMode('input');
        await flush();
        expect($('.hueligan-field').value).toBe('#FF0000');
        expect(host.querySelectorAll('.hueligan-trigger')).toHaveLength(1);
        picker.setMode('inline');
        await flush();
        expect($('.hueligan-trigger')).toBeNull();
        expect($('.hueligan-popup')).toBeNull();
        expect($('.hueligan-container').hidden).toBe(false);
        expect(host.querySelectorAll('.wheel-canvas')).toHaveLength(1);
        expect(picker.getValue().hex).toBe('#FF0000');
    });

    test('removed while it loads, it stays removed', async () => {
        picker = createPicker(host, { mode: 'swatch' });
        picker.destroy();
        picker = null;
        await flush();
        expect(host.innerHTML).toBe('');
    });

    test('a button outside the web component can open it and hand over the focus', async () => {
        const button = onPage('<button id="mine">Color</button>');
        const element = document.createElement('hueligan-picker');
        element.setAttribute('attach', '#mine');
        document.body.appendChild(element);
        await flush();
        button.focus();
        button.click();
        expect(element.isOpen).toBe(true);
        expect(document.activeElement).toBe(element);
        element.remove();
    });

    test('works on the web component', async () => {
        const element = document.createElement('hueligan-picker');
        element.setAttribute('mode', 'swatch');
        const seen = [];
        ['open', 'close'].forEach((name) => element.on(name, () => seen.push(name)));
        document.body.appendChild(element);
        await flush();
        const inside = element.shadowRoot;
        inside.querySelector('.hueligan-swatch').click();
        expect(element.isOpen).toBe(true);
        expect(inside.activeElement).toBe(inside.querySelector('.wheel-canvas'));
        press(inside.querySelector('.wheel-canvas'), 'Escape');
        expect(element.isOpen).toBe(false);
        expect(seen).toEqual(['open', 'close']);
    });
});

test.each([
    ['#fff', '#FFFFFF'],
    ['2563eb', '#2563EB'],
    ['  #2563EB80 ', '#2563EB'],
    ['RGB(255, 0, 0)', '#FF0000'],
    ['rgba(255,0,0,.5)', '#FF0000'],
    ['hsl(120, 100%, 50%)', '#00FF00'],
    ['hsv(480deg, 100%, 100%)', '#00FF00'],
    ['rgb(255 0 0 / 50%)', '#FF0000'],
    ['rgb(100%, 0%, 0%)', '#FF0000'],
    ['hsl(-0.5turn 100% 50%)', '#00FFFF'],
])('reads %s', (text, hex) => {
    const { h, s, v } = readField(text);
    expect('#' + ColorUtils.hsvToHex(h, s, v)).toBe(hex);
});

test.each(['', '#', '#ff', '#fffff', '#zzz', 'rgb(1, 2)', 'rgb(300, 0, 0)', 'hsl(0, 200%, 50%)'])(
    'does not read "%s"',
    (text) => expect(readField(text)).toBeNull()
);

test('no opacity stays no opacity when written out', () => {
    expect(ColorUtils.formatColor({ h: 0, s: 100, v: 100, a: 0 }, 'rgba')).toBe(
        'rgba(255, 0, 0, 0)'
    );
    expect(ColorUtils.formatColor({ h: 0, s: 100, v: 100, a: 0 }, 'hexa')).toBe('#FF000000');
});

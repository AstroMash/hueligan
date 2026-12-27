import { describe, test, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { createPicker } from '../src/factory.js';
import '../src/element.js';

const mouse = (target, type, x, y) =>
    target.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, bubbles: true }));

describe('input while dragging, change when you let go', () => {
    let container, picker, events;

    beforeEach(() => {
        container = document.createElement('div');
        document.body.appendChild(container);
        events = [];
        picker = createPicker(container, {
            value: '#2563eb',
            onInput: (data) => events.push(['input', data.hex]),
            onChange: (data) => events.push(['change', data.hex]),
        });
    });

    afterEach(() => {
        picker.destroy();
        container.remove();
    });

    test.each([
        ['wheel', '.wheel-canvas'],
        ['brightness bar', '.brightness-canvas'],
    ])('%s: a quick click sends input, then change with the same color', (_, selector) => {
        const canvas = container.querySelector(selector);
        mouse(canvas, 'mousedown', 150, 60);
        mouse(document, 'mouseup', 150, 60);

        expect(events.map(([type]) => type)).toEqual(['input', 'change']);
        expect(events[1][1]).toBe(events[0][1]);
        expect(events[1][1]).toBe(picker.getValue().hex);
    });

    test('a drag sends one change, for where it ended', async () => {
        const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
        const canvas = container.querySelector('.wheel-canvas');
        mouse(canvas, 'mousedown', 150, 60);
        await frame();
        mouse(document, 'mousemove', 60, 60);
        await frame();
        expect(events.every(([type]) => type === 'input')).toBe(true);

        mouse(document, 'mousemove', 80, 150);
        mouse(document, 'mousemove', 107.5, 190); // Straight down from the middle: cyan
        mouse(document, 'mouseup', 107.5, 190);

        expect(events.filter(([type]) => type === 'change')).toHaveLength(1);
        expect(events.at(-1)[0]).toBe('change');
        expect(picker.getValue().hsv[0]).toBe(180);
    });

    test('letting go elsewhere on the page sends nothing', () => {
        mouse(document, 'mouseup', 10, 10);
        expect(events).toEqual([]);
    });

    test.each(['.wheel-canvas', '.brightness-canvas'])('arrow keys on %s send both', (selector) => {
        container
            .querySelector(selector)
            .dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
        expect(events.map(([type]) => type)).toEqual(['input', 'change']);
    });

    test('nothing is sent after the picker is destroyed', () => {
        const canvas = container.querySelector('.wheel-canvas');
        mouse(canvas, 'mousedown', 150, 60);
        picker.destroy();
        mouse(document, 'mouseup', 150, 60);
        expect(events).toEqual([]);
        picker = { destroy: jest.fn() };
    });
});

describe('<hueligan-picker>', () => {
    test('sends hueligan:change, and keeps working after it is moved', () => {
        const element = document.createElement('hueligan-picker');
        const onChange = jest.fn();
        element.addEventListener('hueligan:change', (e) => onChange(e.detail.hex));
        document.body.appendChild(element);

        const click = () => {
            const canvas = element.shadowRoot.querySelector('.wheel-canvas');
            mouse(canvas, 'mousedown', 150, 60);
            mouse(document, 'mouseup', 150, 60);
        };
        click();
        const picked = element.getValue().hex;
        expect(onChange).toHaveBeenLastCalledWith(picked);

        const parent = document.createElement('div');
        document.body.appendChild(parent);
        parent.appendChild(element);
        expect(element.getValue().hex).toBe(picked);

        element.setValue('#ff0000');
        click();
        expect(onChange).toHaveBeenLastCalledWith(element.getValue().hex);
        expect(element.getValue().hex).not.toBe('#FF0000');

        // Setting the same value again still works after a pick
        element.setValue('#ff0000');
        expect(element.getValue().hex).toBe('#FF0000');
        parent.remove();
    });

    test('a size in pixels reaches the wheel and the layout', () => {
        const element = document.createElement('hueligan-picker');
        element.setAttribute('size', '300');
        document.body.appendChild(element);
        const box = element.shadowRoot.querySelector('.hueligan-container');
        expect(element._hueligan.wheelControl.size).toBe(300);
        expect(box.style.getPropertyValue('--hg-wheel-size')).toBe('300px');
        element.size = 'small';
        expect(element._hueligan.wheelControl.size).toBe(160);
        expect(box.style.getPropertyValue('--hg-wheel-size')).toBe('160px');
        element.remove();
    });
});

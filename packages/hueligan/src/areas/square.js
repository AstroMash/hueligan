import { createElement } from '../utils/dom.js';
import { ColorUtils } from '../utils/color.js';
import { registerArea } from './registry.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/**
 * Something to drag on. Reports where the pointer is, from 0 to 1 each way.
 */
class DragSurface {
    constructor(element, { onStart, onMove, onEnd, onKey }) {
        this.element = element;
        this.dragging = false;

        element.addEventListener('pointerdown', (e) => {
            if (e.button) return;
            this.dragging = true;
            element.setPointerCapture?.(e.pointerId);
            element.focus({ preventScroll: true, focusVisible: false });
            e.preventDefault();
            onStart();
            onMove(...this.locate(e));
        });
        element.addEventListener('pointermove', (e) => {
            if (this.dragging) onMove(...this.locate(e));
        });
        const end = () => {
            if (!this.dragging) return;
            this.dragging = false;
            onEnd();
        };
        element.addEventListener('pointerup', end);
        element.addEventListener('pointercancel', end);
        element.addEventListener('lostpointercapture', end);

        element.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            if (!onKey(e.key, e.shiftKey ? 10 : 1)) return;
            e.preventDefault();
        });
    }

    locate(e) {
        const rect = this.element.getBoundingClientRect();
        return [
            clamp((e.clientX - rect.left) / (rect.width || 1), 0, 1),
            clamp((e.clientY - rect.top) / (rect.height || 1), 0, 1),
        ];
    }
}

/**
 * Slicker's look: a saturation and brightness square, with sliders for hue and transparency
 */
export class SquareArea {
    constructor(host, options) {
        this.options = options;
        this.color = { a: 1, ...options.color };

        this.root = createElement('div');
        this.root.className = 'hueligan-square-area';
        this.root.innerHTML = `
            <div class="hueligan-square"><div class="hueligan-thumb"></div></div>
            <div class="hueligan-square-row">
                <div class="hueligan-preview"><div class="hueligan-preview-color"></div></div>
                <div class="hueligan-sliders">
                    <div class="hueligan-slider hueligan-hue-slider"><div class="hueligan-thumb"></div></div>
                    <div class="hueligan-slider hueligan-alpha-slider"><div class="hueligan-thumb"></div></div>
                </div>
            </div>
        `;
        host.appendChild(this.root);

        this.square = this.root.querySelector('.hueligan-square');
        this.hue = this.root.querySelector('.hueligan-hue-slider');
        this.alpha = this.root.querySelector('.hueligan-alpha-slider');

        this.makeSlider(this.square, 'Color saturation and brightness selector', 100, {
            onMove: (x, y) => this.pick({ s: x * 100, v: (1 - y) * 100 }),
            onKey: (key, step) => {
                const { s, v } = this.color;
                const change = {
                    ArrowLeft: { s: s - step },
                    ArrowRight: { s: s + step },
                    ArrowUp: { v: v + step },
                    ArrowDown: { v: v - step },
                    PageUp: { v: v + 10 },
                    PageDown: { v: v - 10 },
                    Home: { s: 0 },
                    End: { s: 100 },
                }[key];
                return this.pickFromKey(change);
            },
        });
        this.makeSlider(this.hue, 'Hue', 360, {
            onMove: (x) => this.pick({ h: x * 360 }),
            onKey: (key, step) => this.pickFromKey(this.slide('h', key, step, 360)),
        });
        this.makeSlider(this.alpha, 'Opacity', 100, {
            onMove: (x) => this.pick({ a: x }),
            onKey: (key, step) => this.pickFromKey(this.slide('a', key, step / 100, 1)),
        });

        this.setAlpha(options.alpha);
        this.render();
    }

    makeSlider(element, label, max, { onMove, onKey }) {
        element.setAttribute('role', 'slider');
        element.setAttribute('tabindex', '0');
        element.setAttribute('aria-label', label);
        element.setAttribute('aria-valuemin', '0');
        element.setAttribute('aria-valuemax', String(max));

        let before;
        new DragSurface(element, {
            onStart: () => (before = this.color),
            onMove,
            onEnd: () => {
                const same = ['h', 's', 'v', 'a'].every((k) => this.color[k] === before[k]);
                if (!same) this.options.onCommit();
            },
            onKey,
        });
    }

    // Where a key moves a one-way slider to
    slide(part, key, step, max) {
        const now = this.color[part];
        const big = max / (part === 'h' ? 36 : 10);
        const next = {
            ArrowLeft: now - step,
            ArrowDown: now - step,
            ArrowRight: now + step,
            ArrowUp: now + step,
            PageUp: now + big,
            PageDown: now - big,
            Home: 0,
            End: max,
        }[key];
        return next === undefined ? undefined : { [part]: next };
    }

    pickFromKey(change) {
        if (!change) return false;
        if (this.pick(change)) this.options.onCommit();
        return true;
    }

    pick(change) {
        const limits = { h: 360, s: 100, v: 100, a: 1 };
        const next = {};
        Object.entries(change).forEach(([part, value]) => {
            next[part] = clamp(value, 0, limits[part]);
        });
        if (Object.entries(next).every(([part, value]) => this.color[part] === value)) {
            return false;
        }
        this.color = { ...this.color, ...next };
        this.render();
        this.options.onInput(next);
        return true;
    }

    setColor(color) {
        this.color = { ...color, a: color.a ?? 1 };
        this.render();
    }

    setSize() {
        // Sized by CSS, from --hg-wheel-size
    }

    setAlpha(shown) {
        this.alpha.hidden = !shown;
    }

    focus() {
        this.square.focus();
    }

    render() {
        const { h, s, v, a } = this.color;
        const { r, g, b } = ColorUtils.hsvToRgb(h, s, v);
        const style = this.root.style;
        style.setProperty('--hg-hue', `hsl(${h}, 100%, 50%)`);
        style.setProperty('--hg-color', `rgb(${r}, ${g}, ${b})`);
        style.setProperty('--hg-color-clear', `rgba(${r}, ${g}, ${b}, 0)`);
        style.setProperty('--hg-color-alpha', `rgba(${r}, ${g}, ${b}, ${a})`);

        this.place(this.square, s / 100, 1 - v / 100);
        this.place(this.hue, h / 360);
        this.place(this.alpha, a);

        this.describe(
            this.square,
            s,
            `Saturation: ${Math.round(s)}%, Brightness: ${Math.round(v)}%`
        );
        this.describe(this.hue, h, `${Math.round(h)}°`);
        this.describe(this.alpha, a * 100, `${Math.round(a * 100)}%`);
    }

    place(element, x, y) {
        const thumb = element.firstElementChild;
        thumb.style.left = `${x * 100}%`;
        if (y !== undefined) thumb.style.top = `${y * 100}%`;
    }

    describe(element, value, text) {
        element.setAttribute('aria-valuenow', String(Math.round(value)));
        element.setAttribute('aria-valuetext', text);
    }

    dispose() {
        this.root.remove();
    }
}

registerArea('square', SquareArea);

import 'hueligan/element';
import { ThemeManager } from 'hueligan';
import {
    colorAt,
    formatBar,
    formatColor,
    formatGradient,
    parseColor,
    parseGradient,
} from './gradient.js';
import { presets as defaultPresets } from './presets.js';
import { printedStyles } from './printed.js';
import { styles } from './styles.js';

const DEFAULT_THEME = 'wheatpaste';
const DEFAULT = 'linear-gradient(90deg, #3F5EFB 0%, #FC466B 100%)';

const BLENDS = {
    '': 'Standard',
    oklab: 'Smooth',
    oklch: 'Vivid',
    'oklch longer hue': 'Rainbow',
};

const template = `
<style>${styles}${printedStyles}</style>
<div class="blendalism">
    <div class="picker" role="group"></div>
    <div class="panel">
        <div class="preview">
            <div class="paint"></div>
            <div class="center" aria-hidden="true"></div>
        </div>
        <div class="track" role="group" aria-label="Color stops"><div class="paint"></div></div>
        <div class="row">
            <div class="types" role="radiogroup" aria-label="Type">
                <label><input type="radio" name="type" value="linear">Linear</label>
                <label><input type="radio" name="type" value="radial">Radial</label>
                <label><input type="radio" name="type" value="conic">Conic</label>
            </div>
        </div>
        <div class="row">
            <div class="dial" data-for="linear conic" aria-hidden="true"></div>
            <label class="field" data-for="linear conic">Angle
                <input class="box" type="number" name="angle" step="any" inputmode="decimal"></label>
            <label class="field" data-for="radial">Shape
                <select class="box" name="shape"><option value="circle">Circle</option><option value="ellipse">Ellipse</option></select></label>
            <label class="field" data-for="radial conic">Across %
                <input class="box" type="number" name="x" step="any" inputmode="decimal"></label>
            <label class="field" data-for="radial conic">Down %
                <input class="box" type="number" name="y" step="any" inputmode="decimal"></label>
            <label class="field wide">Blending
                <select class="box" name="blend"></select></label>
        </div>
        <ul class="list" aria-label="Color stops"></ul>
        <div class="row">
            <button type="button" class="button" data-do="add">Add a color</button>
            <button type="button" class="button" data-do="flip">Flip</button>
            <button type="button" class="button" data-do="spread">Space evenly</button>
        </div>
        <div class="presets" role="group" aria-label="Presets"></div>
    </div>
    <div class="css">
        <input class="box" name="css" aria-label="CSS" spellcheck="false" autocomplete="off">
        <button type="button" class="button" data-do="copy">Copy</button>
        <p class="problem" role="alert" hidden></p>
    </div>
</div>`;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const toWhole = (value) => Math.round(value * 100) / 100;

const make = (tag, props = {}, ...children) => {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...children);
    return element;
};

// Lets the package be imported on a server, where there are no elements
const BaseElement = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

/**
 * The <blendalism-editor> tag.
 *
 * Fires "blendalism:input" while the gradient is being changed, and
 * "blendalism:change" once it has been.
 */
export class BlendalismElement extends BaseElement {
    static observedAttributes = ['value', 'theme', 'shape', 'size', 'disabled'];

    #gradient = parseGradient(DEFAULT);
    #selected = this.#gradient.stops[0];
    #presets = defaultPresets;
    #views = new Map(); // Each stop's handle on the bar and row in the list
    #picker = null;
    #setting = false; // While the picker is being given a color, rather than picking one
    #copyTimer;
    #root;

    constructor() {
        super();
        this.#root = this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        if (!this.#picker) this.#build();
        this.#applyTheme();
        this.#draw();
    }

    attributeChangedCallback(name, before, now) {
        if (name === 'value') {
            if (now !== null) this.#tryValue(now);
            return;
        }
        if (!this.#picker || before === now) return;
        if (name === 'theme') this.#applyTheme();
        else if (name === 'disabled') this.#find('.blendalism').inert = now !== null;
        else this.#passToPicker(name);
    }

    // ------------------------------------------------------------ for other code

    /** The gradient as CSS. Setting it throws if it isn't a gradient this can edit. */
    get value() {
        return formatGradient(this.#gradient);
    }
    set value(css) {
        if (css !== this.value) this.setGradient(parseGradient(css));
    }

    /** A copy of the gradient's parts. */
    get gradient() {
        return structuredClone(this.#gradient);
    }

    /** @param {Partial<import('./gradient.js').Gradient>} changes */
    setGradient(changes) {
        const next = { ...this.#gradient, ...structuredClone(changes) };
        if (next.stops.length < 2) throw new Error('A gradient needs at least two colors');
        const index = this.#gradient.stops.indexOf(this.#selected);
        this.#gradient = next;
        this.#sort();
        // Changing the angle, say, shouldn't move someone to another color
        if (!next.stops.includes(this.#selected)) {
            this.#selected = next.stops[Math.min(index, next.stops.length - 1)];
        }
        this.#draw();
    }

    /**
     * Changes several things at once. Whatever is left out stays, or goes back to
     * its default if it's set to undefined.
     * @param {{ value?: string, theme?: string, shape?: 'square' | 'wheel', size?: string | number, disabled?: boolean }} options
     */
    setOptions(options) {
        if (options.value !== undefined) this.#tryValue(options.value);
        for (const name of ['theme', 'shape', 'size']) {
            if (!(name in options)) continue;
            if (options[name] === undefined) this.removeAttribute(name);
            else this.setAttribute(name, String(options[name]));
        }
        if ('disabled' in options) this.disabled = options.disabled;
    }

    /** CSS gradients to offer. An empty list hides them. */
    get presets() {
        return [...this.#presets];
    }
    set presets(list) {
        this.#presets = [...list];
        if (this.#picker) this.#drawPresets();
    }

    get theme() {
        return this.getAttribute('theme') || DEFAULT_THEME;
    }
    set theme(name) {
        this.setAttribute('theme', name);
    }
    get shape() {
        return this.getAttribute('shape') || 'square';
    }
    set shape(shape) {
        this.setAttribute('shape', shape);
    }
    get disabled() {
        return this.hasAttribute('disabled');
    }
    set disabled(disabled) {
        this.toggleAttribute('disabled', !!disabled);
    }

    // ------------------------------------------------------------ setting up

    #find(selector) {
        return this.#root.querySelector(selector);
    }

    // For options, where throwing would help nobody
    #tryValue(css) {
        try {
            this.value = css;
        } catch (error) {
            // eslint-disable-next-line no-console
            console.warn(`Blendalism: ${error.message}: ${css}`);
        }
    }

    #build() {
        this.#root.innerHTML = template;
        this.#find('.blendalism').inert = this.disabled;

        this.#picker = document.createElement('hueligan-picker');
        this.#picker.setAttribute('alpha', '');
        this.#picker.setAttribute('format', 'hexa');
        this.#picker.setAttribute('value', formatColor(this.#selected.color));
        this.#passToPicker('shape');
        this.#passToPicker('size');
        this.#find('.picker').append(this.#picker);

        for (const name of ['input', 'change']) {
            this.#picker.addEventListener(`hueligan:${name}`, (event) => {
                event.stopPropagation();
                if (this.#setting) return;
                const [r, g, b, a] = event.detail.rgba;
                this.#selected.color = { r, g, b, a };
                this.#update(name);
            });
        }

        const fields = this.#find('.blendalism');
        fields.addEventListener('input', (event) => this.#onField(event));
        fields.addEventListener('change', (event) => this.#onField(event));
        fields.addEventListener('click', (event) => this.#onClick(event));
        this.#find('.track').addEventListener('pointerdown', (event) => this.#onTrack(event));
        this.#find('.dial').addEventListener('pointerdown', (event) => this.#onDial(event));
        this.#find('.center').addEventListener('pointerdown', (event) => this.#onCenter(event));
        this.#drawPresets();
    }

    #passToPicker(name) {
        const value = name === 'shape' ? this.shape : this.getAttribute(name);
        if (value) this.#picker.setAttribute(name, value);
        else this.#picker.removeAttribute(name);
    }

    #applyTheme() {
        this.#picker.setAttribute('theme', this.theme);
        const variables = ThemeManager.getCSSVariables(this.theme) ?? {};
        const card = this.#find('.blendalism');
        const look = ThemeManager.getTheme(this.theme)?.look ?? '';
        for (const name of ['printed', 'striped']) card.classList.toggle(name, look.includes(name));
        card.removeAttribute('style');
        // Hueligan's sizes are its own, and only its colors and font are wanted here
        for (const [name, value] of Object.entries(variables)) {
            if (/^--hg-(bg|surface|text|border|focus|font-family|selected|edge|stripe|accent|shadow)/.test(name)) {
                card.style.setProperty(name, value);
            }
        }
    }

    // ------------------------------------------------------------ changes

    #sort() {
        this.#gradient.stops.sort((one, two) => one.position - two.position);
    }

    #update(event) {
        this.#sort();
        this.#draw(event === 'change');
        const { value, gradient } = this;
        this.dispatchEvent(
            new CustomEvent(`blendalism:${event}`, {
                detail: { value, css: `background: ${value};`, ...gradient },
                bubbles: true,
                composed: true,
            }),
        );
    }

    // For anything that happens all at once
    #commit() {
        this.#update('input');
        this.#update('change');
    }

    #select(stop) {
        this.#selected = stop;
        this.#draw();
    }

    #add(position) {
        const stop = { color: colorAt(this.#gradient, position), position };
        this.#gradient.stops.push(stop);
        this.#selected = stop;
        return stop;
    }

    // In the middle of the widest gap
    #addInGap() {
        const edges = [0, ...this.#gradient.stops.map((stop) => clamp(stop.position, 0, 100)), 100];
        let best = 0;
        edges.forEach((edge, i) => {
            if (i && edge - edges[i - 1] > edges[best + 1] - edges[best]) best = i - 1;
        });
        this.#add(Math.round((edges[best] + edges[best + 1]) / 2));
        this.#commit();
    }

    #remove(stop) {
        const { stops } = this.#gradient;
        if (stops.length <= 2) return;
        const index = stops.indexOf(stop);
        stops.splice(index, 1);
        if (this.#selected === stop) this.#selected = stops[Math.min(index, stops.length - 1)];
        this.#commit();
        return stops[Math.min(index, stops.length - 1)];
    }

    // ------------------------------------------------------------ mouse and touch

    // Follows one pointer until it's let go
    #drag(event, move) {
        event.preventDefault();
        const { pointerId } = event;
        const stop = new AbortController();
        const { signal } = stop;
        const on = (name, run) =>
            window.addEventListener(name, (now) => now.pointerId === pointerId && run(now), {
                signal,
            });
        on('pointermove', (now) => {
            move(now);
            this.#update('input');
        });
        const finish = () => {
            stop.abort();
            this.#update('change');
        };
        on('pointerup', finish);
        on('pointercancel', finish);
    }

    #onTrack(event) {
        if (event.button) return;
        const box = this.#find('.track').getBoundingClientRect();
        const at = (now) => clamp(((now.clientX - box.left) / box.width) * 100, 0, 100);

        let stop = [...this.#views].find(([, view]) => view.handle === event.target)?.[0];
        // Keep hold of it by the same spot
        const offset = stop ? stop.position - at(event) : 0;
        if (stop) {
            this.#select(stop);
        } else {
            stop = this.#add(Math.round(at(event)));
            this.#update('input');
        }
        this.#views.get(stop).handle.focus({ preventScroll: true });
        this.#drag(event, (now) => {
            stop.position = Math.round(clamp(at(now) + offset, 0, 100));
        });
    }

    #onDial(event) {
        if (event.button) return;
        const box = this.#find('.dial').getBoundingClientRect();
        const turn = (now) => {
            const x = now.clientX - box.left - box.width / 2;
            const y = now.clientY - box.top - box.height / 2;
            const step = now.shiftKey ? 15 : 1;
            const degrees = (Math.atan2(y, x) * 180) / Math.PI + 450;
            this.#gradient.angle = (Math.round(degrees / step) * step) % 360;
        };
        turn(event);
        this.#update('input');
        this.#drag(event, turn);
    }

    #onCenter(event) {
        if (event.button) return;
        const box = this.#find('.preview').getBoundingClientRect();
        this.#drag(event, (now) => {
            const gradient = this.#gradient;
            gradient.x = Math.round(clamp(((now.clientX - box.left) / box.width) * 100, 0, 100));
            gradient.y = Math.round(clamp(((now.clientY - box.top) / box.height) * 100, 0, 100));
        });
    }

    // ------------------------------------------------------------ keyboard and fields

    #onKey(event, stop) {
        const step = event.shiftKey ? 10 : 1;
        const { position } = stop;
        const next = {
            ArrowLeft: position - step,
            ArrowDown: position - step,
            ArrowRight: position + step,
            ArrowUp: position + step,
            PageDown: position - 10,
            PageUp: position + 10,
            Home: 0,
            End: 100,
        }[event.key];

        if (next !== undefined) {
            event.preventDefault();
            stop.position = clamp(next, 0, 100);
            this.#commit();
        } else if (event.key === 'Delete' || event.key === 'Backspace') {
            event.preventDefault();
            const nearest = this.#remove(stop);
            if (nearest) this.#views.get(nearest).handle.focus();
        } else if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.#select(stop);
        }
    }

    #onField(event) {
        const { target, type } = event;
        if (target === this.#picker) return;
        const { name, value } = target;
        const gradient = this.#gradient;
        const stop = target.closest('li') && this.#stopOf(target);
        const number = target.valueAsNumber;

        if (name === 'css' || name === 'color') {
            // Half a color or gradient isn't one yet
            if (type !== 'change') return;
            try {
                if (name === 'css') {
                    if (value === this.value) return this.#showProblem('');
                    this.value = value;
                } else {
                    const color = parseColor(value);
                    if (!color) throw new Error(`"${value}" isn’t a color`);
                    stop.color = color;
                }
            } catch (error) {
                target.setAttribute('aria-invalid', 'true');
                if (name === 'css') this.#showProblem(error.message);
                return;
            }
            target.removeAttribute('aria-invalid');
            if (name === 'css') this.#showProblem('');
            this.#commit();
            return;
        }

        if (name === 'position' || name === 'angle' || name === 'x' || name === 'y') {
            // An empty field goes back to what it was
            if (Number.isNaN(number)) return type === 'change' ? this.#draw() : undefined;
            if (name === 'angle') gradient.angle = number;
            else if (name === 'position') stop.position = clamp(number, 0, 100);
            else gradient[name] = clamp(number, -100, 200);
        } else if (type === 'input') {
            return; // These fire both at once
        } else {
            gradient[name] = value;
            this.#update('input');
        }
        this.#update(type);
    }

    #onClick({ target }) {
        const action = target.closest('[data-do]')?.dataset.do;
        const { stops } = this.#gradient;
        if (action === 'add') this.#addInGap();
        else if (action === 'select') this.#select(this.#stopOf(target));
        else if (action === 'remove') {
            const nearest = this.#remove(this.#stopOf(target));
            if (nearest) this.#views.get(nearest).row.querySelector('.swatch').focus();
        } else if (action === 'flip') {
            for (const stop of stops) stop.position = 100 - stop.position;
            stops.reverse();
            this.#commit();
        } else if (action === 'spread') {
            stops.forEach((stop, i) => (stop.position = toWhole((i / (stops.length - 1)) * 100)));
            this.#commit();
        } else if (action === 'preset') {
            this.value = target.dataset.value;
            this.#commit();
        } else if (action === 'copy') this.#copy(target);
    }

    #stopOf(target) {
        const row = target.closest('li');
        return [...this.#views].find(([, view]) => view.row === row)[0];
    }

    async #copy(button) {
        let done = true;
        try {
            await navigator.clipboard.writeText(this.value);
        } catch {
            // Not allowed here, so leave it selected for them to copy
            done = false;
            this.#find('[name=css]').select();
        }
        button.textContent = done ? 'Copied' : 'Selected';
        clearTimeout(this.#copyTimer);
        this.#copyTimer = setTimeout(() => (button.textContent = 'Copy'), 1600);
    }

    #showProblem(message) {
        const problem = this.#find('.problem');
        problem.textContent = message;
        problem.hidden = !message;
        if (!message) this.#find('[name=css]').removeAttribute('aria-invalid');
    }

    // ------------------------------------------------------------ drawing

    // Leaves alone a field that someone is typing in, until they're done
    #fill(field, value, done) {
        if (!done && this.#root.activeElement === field) return;
        field.value = value;
        field.removeAttribute('aria-invalid');
    }

    #draw(done = false) {
        if (!this.#picker) return;
        const gradient = this.#gradient;
        const css = this.value;

        this.#find('.preview .paint').style.background = css;
        this.#find('.track .paint').style.background = formatBar(gradient);
        this.#find('.dial').style.transform = `rotate(${gradient.angle}deg)`;
        const center = this.#find('.center');
        center.hidden = gradient.type === 'linear';
        center.style.left = `${gradient.x}%`;
        center.style.top = `${gradient.y}%`;

        for (const part of this.#root.querySelectorAll('[data-for]')) {
            part.hidden = !part.dataset.for.split(' ').includes(gradient.type);
        }
        for (const radio of this.#root.querySelectorAll('[name=type]')) {
            radio.checked = radio.value === gradient.type;
        }
        for (const name of ['angle', 'x', 'y']) {
            this.#fill(this.#find(`[name=${name}]`), toWhole(gradient[name]), done);
        }
        this.#find('[name=shape]').value = gradient.shape;
        this.#drawBlends(gradient.blend);
        this.#fill(this.#find('[name=css]'), css, done);
        if (this.#root.activeElement !== this.#find('[name=css]')) this.#showProblem('');

        this.#drawStops(done);
        this.#drawPicker();
    }

    #drawBlends(blend) {
        const select = this.#find('[name=blend]');
        // One that was pasted in, and isn't on the list
        const names = blend in BLENDS ? BLENDS : { ...BLENDS, [blend]: blend };
        const list = Object.keys(names).join();
        if (select.dataset.list !== list) {
            select.dataset.list = list;
            select.replaceChildren(
                ...Object.entries(names).map(([value, text]) =>
                    make('option', { value, textContent: text }),
                ),
            );
        }
        select.value = blend;
    }

    #drawPresets() {
        const group = this.#find('.presets');
        group.hidden = !this.#presets.length;
        group.replaceChildren(
            ...this.#presets.map((css, i) => {
                const button = make('button', { type: 'button', className: 'preset' });
                button.setAttribute('aria-label', `Preset ${i + 1}`);
                button.dataset.do = 'preset';
                button.dataset.value = css;
                button.style.background = css;
                return button;
            }),
        );
    }

    #drawStops(done) {
        const { stops } = this.#gradient;
        const [track, list] = [this.#find('.track'), this.#find('.list')];

        for (const [stop, { handle, row }] of this.#views) {
            if (stops.includes(stop)) continue;
            handle.remove();
            row.remove();
            this.#views.delete(stop);
        }

        stops.forEach((stop, i) => {
            if (!this.#views.has(stop)) {
                this.#views.set(stop, this.#makeStop(stop));
                track.append(this.#views.get(stop).handle);
                list.append(this.#views.get(stop).row);
            }
            const { handle, row } = this.#views.get(stop);
            const color = formatColor(stop.color);
            const current = stop === this.#selected;
            const place = toWhole(stop.position);

            handle.style.left = `${clamp(stop.position, 0, 100)}%`;
            handle.style.setProperty('--color', color);
            handle.setAttribute('aria-valuenow', place);
            handle.setAttribute('aria-valuetext', `${place}%, ${color}`);
            handle.setAttribute('aria-label', `Stop ${i + 1}`);
            handle.setAttribute('aria-current', current);

            const [swatch, code, , remove] = row.children;
            swatch.style.setProperty('--color', color);
            swatch.setAttribute('aria-label', `Edit color ${i + 1}, ${color}`);
            swatch.setAttribute('aria-pressed', current);
            code.setAttribute('aria-label', `Color ${i + 1}`);
            this.#fill(code, color, done);
            const position = row.querySelector('[name=position]');
            position.setAttribute('aria-label', `Position of color ${i + 1}`);
            this.#fill(position, place, done);
            remove.setAttribute('aria-label', `Remove color ${i + 1}`);
            remove.disabled = stops.length <= 2;
        });

        // Tab goes through them in order. Moving one takes the focus off it, so
        // that waits for the end of a drag, and the focus is put back.
        if (done) {
            const focused = this.#root.activeElement;
            stops.forEach((stop, i) => {
                const { handle, row } = this.#views.get(stop);
                if (track.children[i + 1] !== handle)
                    track.insertBefore(handle, track.children[i + 1]);
                if (list.children[i] !== row) list.insertBefore(row, list.children[i]);
            });
            if (focused && this.#root.activeElement !== focused)
                focused.focus({ preventScroll: true });
        }
    }

    #makeStop(stop) {
        const handle = make('div', { className: 'stop', tabIndex: 0 });
        handle.setAttribute('role', 'slider');
        handle.setAttribute('aria-valuemin', 0);
        handle.setAttribute('aria-valuemax', 100);
        handle.addEventListener('keydown', (event) => this.#onKey(event, stop));
        handle.addEventListener('focus', () => stop !== this.#selected && this.#select(stop));

        const swatch = make('button', { type: 'button', className: 'swatch' });
        swatch.dataset.do = 'select';
        const remove = make('button', {
            type: 'button',
            className: 'button remove',
            textContent: '×',
        });
        remove.dataset.do = 'remove';
        const row = make(
            'li',
            {},
            swatch,
            make('input', {
                className: 'box',
                name: 'color',
                spellcheck: false,
                autocomplete: 'off',
            }),
            make(
                'span',
                { className: 'percent' },
                make('input', {
                    className: 'box',
                    type: 'number',
                    name: 'position',
                    min: 0,
                    max: 100,
                    step: 'any',
                    inputMode: 'decimal',
                }),
            ),
            remove,
        );
        return { handle, row };
    }

    #drawPicker() {
        const { stops } = this.#gradient;
        const number = stops.indexOf(this.#selected) + 1;
        this.#find('.picker').setAttribute('aria-label', `Color ${number} of ${stops.length}`);
        const color = formatColor(this.#selected.color);
        const full = color.length === 7 ? `${color}FF` : color;
        if (this.#picker.getValue()?.value === full) return;
        this.#setting = true;
        this.#picker.setValue(full);
        this.#setting = false;
    }
}

if (typeof customElements !== 'undefined' && !customElements.get('blendalism-editor')) {
    customElements.define('blendalism-editor', BlendalismElement);
}

import { createElement, getDocument, getWindow } from './utils/dom.js';
import { ColorUtils } from './utils/color.js';

const GAP = 8; // Between the picker and what opened it, and around the edge of the window

const NUMBER = '\\s*\\d*\\.?\\d+';
const READABLE = [
    /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i,
    new RegExp(`^rgba?\\(${NUMBER}(\\s*,${NUMBER}){2}(\\s*,${NUMBER})?\\s*\\)$`),
    new RegExp(`^hs[lv]a?\\(${NUMBER}(deg)?(\\s*,${NUMBER}%?){2}(\\s*,${NUMBER})?\\s*\\)$`),
];

/**
 * Reads a color someone typed. Gives null for anything that isn't one yet.
 */
export function readColor(text) {
    const clean = text.trim().toLowerCase();
    if (!READABLE.some((pattern) => pattern.test(clean))) return null;
    const { h, s, v, a } = ColorUtils.parseColor(clean);
    return s <= 100 && v <= 100 && a <= 1 ? { h: h > 360 ? h % 360 : h, s, v, a } : null;
}

/**
 * Keeps the picker closed until it's asked for, then shows it beside what opened it.
 *
 *   mode 'swatch'  a small block of the current color
 *   mode 'input'   a text field that can be typed in, with a swatch inside it
 *   attach         a button or field that's already on the page, instead of either of those
 */
export class Opener {
    constructor(core, picker, { mode, attach }) {
        this.core = core;
        this.picker = picker;
        this.isOpen = false;
        this.cleanups = [];

        this.popup = createElement('div');
        this.popup.className = 'whicker-popup';
        this.popup.setAttribute('role', 'dialog');
        this.popup.setAttribute('aria-label', 'Color picker');
        this.popup.setAttribute('tabindex', '-1');
        // Puts it above everything else on the page, where the browser can
        this.usesPopover = typeof this.popup.showPopover === 'function';
        if (this.usesPopover) this.popup.setAttribute('popover', 'manual');
        else this.popup.hidden = true;

        picker.before(this.popup);
        this.popup.appendChild(picker);
        picker.hidden = false;

        if (attach) this.useExisting(attach);
        else this.makeTrigger(mode);

        this.listenToPopup();
        this.update();
        this.setDisabled(core.disabled);
    }

    listen(target, type, handler, options) {
        target.addEventListener(type, handler, options);
        this.cleanups.push(() => target.removeEventListener(type, handler, options));
    }

    // ---------------------------------------------------------- what opens it

    makeTrigger(mode) {
        this.trigger = createElement('div');
        this.trigger.className = `whicker-trigger whicker-trigger--${mode}`;
        this.trigger.setAttribute('data-whicker-theme', this.core.theme);

        this.button = createElement('button');
        this.button.type = 'button';
        this.button.className = 'whicker-swatch';
        this.button.appendChild(createElement('span')).className = 'whicker-swatch-color';
        this.trigger.appendChild(this.button);
        this.useButton(this.button);

        if (mode === 'input') {
            this.field = createElement('input');
            this.field.type = 'text';
            this.field.className = 'whicker-field';
            this.field.setAttribute('aria-label', 'Color');
            this.trigger.appendChild(this.field);
            this.useField(this.field);
        }

        this.popup.before(this.trigger);
        this.cleanups.push(() => this.trigger.remove());
    }

    useExisting(element) {
        this.trigger = element;
        this.attached = true;

        const before = ['aria-haspopup', 'aria-expanded', 'aria-invalid'].map((name) => [
            name,
            element.getAttribute(name),
        ]);
        this.cleanups.push(() => {
            before.forEach(([name, value]) => {
                if (value === null) element.removeAttribute(name);
                else element.setAttribute(name, value);
            });
            element.style.removeProperty('--whicker-color');
        });

        if (element.localName !== 'input') {
            this.button = element;
            this.useButton(element);
            return;
        }

        // The field's own color wins. An empty field stays empty until something is picked.
        const color = readColor(element.value);
        if (color) this.core.color = this.withAlphaSetting(color);
        this.core.update();
        this.field = element;
        this.useField(element);
    }

    useButton(button) {
        button.setAttribute('aria-haspopup', 'dialog');
        button.setAttribute('aria-expanded', 'false');
        this.listen(button, 'click', () => {
            if (this.isOpen) this.close();
            else this.open();
        });
    }

    useField(field) {
        field.setAttribute('aria-haspopup', 'dialog');
        field.setAttribute('aria-expanded', 'false');
        if (field.type === 'text') {
            field.setAttribute('autocomplete', 'off');
            field.setAttribute('spellcheck', 'false');
        }

        this.listen(field, 'click', (e) => {
            if (field.type === 'color') e.preventDefault(); // The browser's own picker
            this.open({ focus: field.type === 'color' });
        });
        this.listen(field, 'keydown', (e) => {
            const opens =
                e.key === 'ArrowDown' ||
                (field.type === 'color' && (e.key === 'Enter' || e.key === ' '));
            if (opens || (this.isOpen && e.key === 'Tab' && !e.shiftKey)) {
                e.preventDefault();
                this.open();
            }
        });

        // Capture, so the page's own listeners on this field see the tidied text
        this.listen(field, 'input', () => this.readField(), true);
        this.listen(field, 'change', () => this.commitField(), true);
    }

    // ------------------------------------------------------------ the field

    withAlphaSetting(color) {
        return this.core.alpha ? color : { ...color, a: 1 };
    }

    readField() {
        if (this.sending) return;
        const color = readColor(this.field.value);
        const empty = this.attached && !this.field.value.trim();
        this.field.setAttribute('aria-invalid', String(!color && !empty));
        if (!color) return;

        const { core } = this;
        this.typedFrom = this.typedFrom || core.color;
        this.typing = true;
        core.color = this.withAlphaSetting(color);
        core.update();
        core.triggerInput();
        this.typing = false;
    }

    commitField() {
        if (this.sending) return;
        this.field.setAttribute('aria-invalid', 'false');
        const from = this.typedFrom;
        this.typedFrom = null;
        if (this.attached && !this.field.value.trim()) return;

        this.writeField();
        if (from && !ColorUtils.isSameColor(from, this.core.color)) {
            this.typing = true;
            this.core.triggerChange();
            this.typing = false;
        }
    }

    writeField() {
        const { color, alpha, format } = this.core;
        let text;
        if (this.field.type === 'color') {
            text = ColorUtils.formatColor(color, 'hex').toLowerCase();
        } else {
            const clear = alpha && color.a < 1 && !format.endsWith('a');
            text = ColorUtils.formatColor(color, clear ? `${format}a` : format);
        }
        if (this.field.value === text) return;
        // Past any setter a framework put on this field, so it notices the change
        const { set } = Object.getOwnPropertyDescriptor(
            getWindow().HTMLInputElement.prototype,
            'value'
        );
        set.call(this.field, text);
    }

    // A field that was already on the page should act as if it had been typed in
    send(type) {
        if (!this.attached || !this.field || this.typing) return;
        this.writeField();
        this.field.setAttribute('aria-invalid', 'false');
        this.sending = true;
        this.field.dispatchEvent(new (getWindow().Event)(type, { bubbles: true }));
        this.sending = false;
    }

    // -------------------------------------------------- keeping it up to date

    update() {
        const { h, s, v, a } = this.core.color;
        const { r, g, b } = ColorUtils.hsvToRgb(h, s, v);
        this.trigger.style.setProperty('--whicker-color', `rgba(${r}, ${g}, ${b}, ${a ?? 1})`);

        if (this.attached) return;
        const text = ColorUtils.formatColor(this.core.color, this.core.format);
        this.button.setAttribute('aria-label', `Choose a color. Now ${text}`);
        if (this.field && !this.typing) this.writeField();
    }

    setTheme(theme) {
        if (!this.attached) this.trigger.setAttribute('data-whicker-theme', theme);
    }

    setDisabled(disabled) {
        this.disabled = disabled;
        if (disabled) this.close();
        if (this.attached) return; // Whether that one works is up to the page
        this.button.disabled = disabled;
        if (this.field) this.field.disabled = disabled;
    }

    // ----------------------------------------------------- opening and closing

    open({ focus = true } = {}) {
        if (this.disabled) return;
        if (!this.isOpen) {
            this.isOpen = true;
            this.core.showAreaNow();
            if (this.usesPopover) this.popup.showPopover();
            else this.popup.hidden = false;
            this.markOpen(true);
            this.place();
            this.followPage();
            this.core.emit('open');
        }
        if (focus) this.core.focusArea();
    }

    close({ refocus = false } = {}) {
        if (!this.isOpen) return;
        this.isOpen = false;
        this.stopFollowing();
        if (this.usesPopover) this.popup.hidePopover();
        else this.popup.hidden = true;
        this.markOpen(false);
        if (refocus) this.focus();
        this.core.emit('close');
    }

    focus() {
        (this.field || this.button).focus({ preventScroll: true });
    }

    markOpen(open) {
        [this.button, this.field].forEach((element) => {
            element?.setAttribute('aria-expanded', String(open));
        });
    }

    listenToPopup() {
        const onKey = (e) => {
            if (!this.isOpen || e.defaultPrevented) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation(); // One Escape closes this, not a dialog around it too
                this.close({ refocus: true });
            } else if (e.key === 'Tab' && e.currentTarget === this.popup && this.atEnd(e)) {
                e.preventDefault();
                this.close({ refocus: true });
            }
        };
        this.listen(this.popup, 'keydown', onKey);
        this.listen(this.trigger, 'keydown', onKey);

        const onLeave = (e) => {
            const to = e.relatedTarget;
            // From outside a web component, anything in it looks like the component itself
            if (to && to === this.popup.getRootNode().host) return;
            // While dragging, a number field moves the focus to a cover over the page
            if (!to || this.pressing || this.popup.contains(to) || this.trigger.contains(to))
                return;
            this.close();
        };
        this.listen(this.popup, 'focusout', onLeave);
        this.listen(this.trigger, 'focusout', onLeave);
    }

    // Whether Tab would leave the picker from here
    atEnd(e) {
        const stops = [...this.popup.querySelectorAll('button, input, [tabindex]')].filter(
            (element) =>
                element.tabIndex >= 0 && !element.disabled && element.getClientRects().length > 0
        );
        const focused = this.popup.getRootNode().activeElement;
        return focused === (e.shiftKey ? stops[0] : stops[stops.length - 1]);
    }

    followPage() {
        const win = getWindow();
        const place = () => this.place();
        const onPress = (e) => {
            const path = e.composedPath();
            this.pressing = path.includes(this.popup);
            if (!this.pressing && !path.includes(this.trigger)) this.close();
        };
        const onRelease = () => {
            this.pressing = false;
        };
        const events = [
            [getDocument(), 'pointerdown', onPress],
            [getDocument(), 'pointerup', onRelease],
            [getDocument(), 'pointercancel', onRelease],
            [win, 'scroll', place],
            [win, 'resize', place],
        ];
        events.forEach(([target, type, handler]) => target.addEventListener(type, handler, true));

        // The picker changes size when the square arrives or opacity is turned on
        const sizes = win.ResizeObserver ? new win.ResizeObserver(place) : null;
        sizes?.observe(this.picker);

        this.stopFollowing = () => {
            events.forEach(([target, type, handler]) =>
                target.removeEventListener(type, handler, true)
            );
            sizes?.disconnect();
            this.pressing = false;
        };
    }

    // Under what opened it, or above when there's more room there. Always inside the window.
    place() {
        const { clientWidth, clientHeight } = getDocument().documentElement;
        const from = this.trigger.getBoundingClientRect();
        const { width, height } = this.popup.getBoundingClientRect();

        const below = from.bottom + GAP;
        const above = from.top - GAP - height;
        const fitsBelow = below + height + GAP <= clientHeight;
        const top = fitsBelow || above < GAP ? below : above;

        const keepIn = (at, size, room) => Math.max(GAP, Math.min(at, room - size - GAP));
        this.popup.style.top = `${keepIn(top, height, clientHeight)}px`;
        this.popup.style.left = `${keepIn(from.left, width, clientWidth)}px`;
    }

    dispose() {
        this.close();
        this.cleanups.forEach((undo) => undo());
        if (this.popup.parentNode) this.popup.replaceWith(this.picker);
    }
}

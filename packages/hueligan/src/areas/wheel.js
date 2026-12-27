import { createElement } from '../utils/dom.js';
import { ColorWheel } from '../controls/color-wheel.js';
import { BrightnessControl } from '../controls/brightness-control.js';
import { registerArea } from './registry.js';

/**
 * Hueligan's look: a hue and saturation wheel with a brightness bar beside it
 */
export class WheelArea {
    constructor(host, options) {
        // The two parts can go in containers the page already has, or be made here
        this.wheelContainer =
            options.wheelContainer || this.addPart(host, 'hueligan-wheel-control');
        this.brightnessContainer =
            options.brightnessContainer || this.addPart(host, 'hueligan-brightness-control');

        this.wheelControl = new ColorWheel(this.addCanvas(this.wheelContainer, 'wheel-canvas'), {
            size: options.size,
            debug: options.debug,
            onChange: ({ h, s }) => options.onInput({ h, s }),
            onCommit: options.onCommit,
        });
        this.brightnessControl = new BrightnessControl(
            this.addCanvas(this.brightnessContainer, 'brightness-canvas'),
            {
                debug: options.debug,
                color: options.color,
                wheelSize: options.size,
                onChange: (v) => options.onInput({ v }),
                onCommit: options.onCommit,
            }
        );
    }

    addPart(host, className) {
        const part = createElement('div');
        part.className = className;
        host.appendChild(part);
        this.ownParts = [...(this.ownParts || []), part];
        return part;
    }

    addCanvas(container, className) {
        const canvas = createElement('canvas');
        canvas.className = className;
        container.innerHTML = '';
        container.appendChild(canvas);
        return canvas;
    }

    setColor(color) {
        this.wheelControl.setColor(color);
        this.brightnessControl.setColor(color);
        this.brightnessControl.setValue(color.v);
    }

    setSize(size) {
        this.wheelControl.setSize(size);
        this.brightnessControl.setSize(size);
    }

    setAlpha() {
        // Transparency is only in the number fields here
    }

    focus() {
        this.wheelControl.canvas.focus();
    }

    dispose() {
        this.wheelControl.dispose();
        this.brightnessControl.dispose();
        this.wheelContainer.innerHTML = '';
        this.brightnessContainer.innerHTML = '';
        this.ownParts?.forEach((part) => part.remove());
    }
}

registerArea('wheel', WheelArea);

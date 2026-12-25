import colorchad from '../vendor/colorchad';
import { rgbToString, rgbToHsl } from '../utils/colorHelpers';
import EventEmitter from '../utils/EventEmitter';
import '../styles/ColorPicker.css';
import '../styles/ColorPickerControls.css';

class ColorPicker {
    constructor(initialColor, gradient) {
        this.gradient = gradient;
        this.elements = {
            container: this.createDiv('sp-color'),
            picker: this.createDiv('sc-picker'),
            preview: this.createDiv('sc-preview'),
            controls: this.createDiv('sc-controls'),
            colorValue: this.createInput('sc-color-value'),
            hueSlider: this.createDiv('sc-sliders__slider--hue'),
            alphaSlider: this.createDiv('sc-sliders__slider--alpha'),
        };

        this.eventEmitter = new EventEmitter();

        // Create colorchad instance
        this.chad = colorchad.create({
            color: initialColor,
            elements: this.elements,
            classPrefix: 'sc',
            extras: [
                'hex',
                { name: 'fields', options: { space: 'RGB', limit: 255 } },
                { name: 'fields', options: { space: 'CMYK', limit: 100 } },
            ],
        });
    }

    render(parent) {
        const sliderRow = this.createDiv('sc-controls__row');
        const sliders = this.createDiv('sc-sliders');

        const alphaSliderBg = this.createDiv('bg');
        this.elements.alphaSlider.appendChild(alphaSliderBg);

        sliderRow.appendChild(this.elements.preview);
        sliderRow.appendChild(sliders);
        sliders.appendChild(this.elements.hueSlider);
        sliders.appendChild(this.elements.alphaSlider);

        const colorFields = document.createElement('sc-color-fields');

        ['r', 'g', 'b', 'a'].forEach((channel, index) => {
            const channelField = this.createDiv(`sc-color-field__${channel}`);
            const label = this.createLabel(
                `sc-input${index}`,
                channel.toUpperCase()
            );

            const input = this.createInput('sc-input', {
                name: `sc-input${index}`,
                type: 'text',
                maxLength: channel === 'a' ? 4 : 3,
            });

            channelField.appendChild(label);
            channelField.appendChild(input);
            colorFields.appendChild(channelField);
        });

        this.elements.controls.appendChild(sliderRow);
        this.elements.controls.appendChild(this.elements.colorValue);
        this.elements.controls.appendChild(colorFields);

        this.elements.container.appendChild(this.elements.picker);
        this.elements.container.appendChild(this.elements.controls);

        this.setupEventListeners();
        parent.appendChild(this.elements.container);

        this.emit('colorInit', {
            color: {
                hex: this.chad.get().hex(),
                rgb: this.chad.get().rgb(),
                hsl: this.chad.get().hsl(),
            },
        });
    }

    createDiv(className) {
        const element = document.createElement('div');
        if (className) {
            element.className = className;
        }
        return element;
    }

    createInput(className, props) {
        const input = document.createElement('input');
        input.className = className;
        props = props || {};
        props.type = props.type || 'text';
        props.name = props.name || className;
        Object.assign(input, props);
        return input;
    }

    createLabel(htmlFor, textContent) {
        const label = document.createElement('label');
        label.htmlFor = htmlFor;
        label.textContent = textContent;
        return label;
    }

    setupEventListeners() {
        this.chad.on('change', this.handleColorChange.bind(this));
        this.elements.colorValue.addEventListener(
            'change',
            this.handleHexChange.bind(this)
        );
        this.elements.container
            .querySelectorAll('.sc-input')
            .forEach((input) => {
                input.addEventListener(
                    'change',
                    this.handleRgbaChange.bind(this)
                );
            });
    }

    handleColorChange(color) {
        const cssColor = color.css();
        this.elements.colorValue.value = cssColor;
        this.elements.preview.style.backgroundColor = cssColor;
        document.querySelector(
            '.sc-sliders__slider--alpha .bg'
        ).style.background = `linear-gradient(to right, ${cssColor}, transparent)`;

        // Get RGB components (values between 0 and 1)
        const r = color.red();
        const g = color.green();
        const b = color.blue();

        // Convert RGB components to 0-255 range for display
        const r255 = Math.round(r * 255);
        const g255 = Math.round(g * 255);
        const b255 = Math.round(b * 255);

        // Get HSL components (if needed)
        const [h, s, l] = rgbToHsl(r255, g255, b255);

        // Update input fields
        this.elements.container.querySelector('input[name="sc-input0"]').value =
            r255;
        this.elements.container.querySelector('input[name="sc-input1"]').value =
            g255;
        this.elements.container.querySelector('input[name="sc-input2"]').value =
            b255;
        this.elements.container.querySelector('input[name="sc-input3"]').value =
            color.alpha().toFixed(2);

        // Update the active point in the gradient (if applicable)
        const activePoint = this.gradient.getActivePoint();
        if (activePoint) {
            activePoint.setColor([r255, g255, b255, color.alpha()]);
        }

        this.emit('colorChange', {
            color: [r255, g255, b255, color.alpha()],
        });
    }

    handleHexChange(event) {
        this.chad.set(event.target.value);
        this.emit('colorChange', { color: event.target.value });
    }

    handleRgbaChange() {
        const r = parseInt(
            this.elements.container.querySelector('input[name="sc-input0"]')
                .value
        );
        const g = parseInt(
            this.elements.container.querySelector('.sc-input1').value
        );
        const b = parseInt(
            this.elements.container.querySelector('.sc-input2').value
        );
        const a = parseFloat(
            this.elements.container.querySelector('.sc-input3').value
        );

        // Validate input values
        const isValid = [r, g, b, a].every((value) => !isNaN(value));
        if (!isValid) return;

        // Create color string
        const colorString = `rgba(${r},${g},${b},${a})`;

        // Set the color in colorchad
        this.chad.set(colorString);

        this.emit('colorChange', { color: [r, g, b, a] });
    }

    set(color) {
        this.chad.set(rgbToString(color));
    }

    get() {
        return this.chad.get();
    }

    hex() {
        return this.chad.get().hex();
    }

    rgb() {
        return this.chad.get().rgb();
    }

    hsl() {
        return this.chad.get().hsl();
    }

    on(eventName, listener) {
        this.eventEmitter.on(eventName, listener);
    }

    off(eventName, listener) {
        this.eventEmitter.off(eventName, listener);
    }

    once(eventName, listener) {
        this.eventEmitter.once(eventName, listener);
    }

    emit(eventName, args) {
        console.log('emitting', eventName, args);
        this.eventEmitter.emitEvent(eventName, args);
    }
}

export default ColorPicker;

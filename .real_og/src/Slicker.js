import ColorPicker from './components/ColorPicker';
import GradientEditor from './components/GradientEditor';

import './styles/slicker.css';

class Slicker {
    constructor(options = {}) {
        this.options = options;
        this.initialGradient = options.initialValues.gradient || {};
        this.eventCallbacks = {
            onPickerInit: options.callbacks.onPickerInit || (() => {}),
            onPickerChange: options.callbacks.onPickerChange || (() => {}),
            onGradientInit: options.callbacks.onGradientInit || (() => {}),
            onGradientChange: options.callbacks.onGradientChange || (() => {}),
        };

        this.components = {
            colorPicker: null,
            gradientEditor: null,
        };

        this.elements = {
            container: options.container || document.body,
            colorPicker: null,
            gradientEditor: null,
        };
        this.init();
    }

    init() {
        // Initialize components
        this.components.gradientEditor = new GradientEditor(
            this.options.initialValues.gradient.stops || [
                [[255, 77, 99, 1], 15],
                [[170, 130, 135, 1], 31],
                [[255, 255, 255, 1], 52],
                [[161, 46, 46, 1], 96],
            ],
            this.options.initialValues.gradient.type || 'linear-gradient',
            this.options.initialValues.gradient.angle || 51,
            0
        );
        this.components.colorPicker = new ColorPicker(
            this.options.initialColor,
            this.components.gradientEditor
        );

        this.setupEventListeners();
        this.render();
    }

    render() {
        this.prepareContainer();

        // Create and append both columns to the container
        const columns = this.createColumns(this.elements.container);

        // Populate columns
        this.renderColorPicker(columns.colorPickerColumn);
        this.renderGradientEditor(columns.gradientEditorColumn);
    }

    prepareContainer() {
        this.elements.container.innerHTML = '';
        this.elements.container.className = `slicker sp-${(Math.random() + 1)
            .toString(36)
            .substring(7)}`;
    }

    createColumns() {
        const colorPickerColumn = this.createColumn('sp-column--color-picker');
        const gradientEditorColumn = this.createColumn(
            'sp-column--gradient-editor'
        );
        this.elements.container.appendChild(colorPickerColumn);
        this.elements.container.appendChild(gradientEditorColumn);
        return { colorPickerColumn, gradientEditorColumn };
    }

    createColumn(className) {
        const column = document.createElement('div');
        column.className = `sp-column ${className}`;
        return column;
    }

    renderColorPicker(column) {
        this.elements.colorPicker = this.components.colorPicker.render(column);
    }

    renderGradientEditor(column) {
        this.elements.gradientEditor =
            this.components.gradientEditor.render(column);
    }

    setupEventListeners() {
        this.components.colorPicker.on('colorInit', (event) => {
            console.log('Color picker initialized with color:', event);
            console.log(
                'Calling onPickerInit with event:',
                this.buildEventData(event)
            );
            this.eventCallbacks.onPickerInit(this.buildEventData(event));
        });
        this.components.gradientEditor.on('gradientInit', (event) => {
            this.eventCallbacks.onGradientInit(this.buildEventData(event));
        });
        this.components.colorPicker.on('colorChange', (event) => {
            this.eventCallbacks.onPickerChange(this.buildEventData(event));
        });
        this.components.gradientEditor.on('gradientChange', (event) => {
            this.eventCallbacks.onGradientChange(this.buildEventData(event));
        });
    }

    buildEventData(event = {}) {
        return {
            gradient: {
                string: this.getGradientString(),
                css: this.getGradientCSS(),
                stops: this.components.gradientEditor.getStops(),
                type: this.components.gradientEditor.getType(),
                angle: this.components.gradientEditor.getAngle(),
            },
            color: {
                ...{
                    hex: this.components.colorPicker.hex(),
                    rgb: this.components.colorPicker.rgb(),
                    hsl: this.components.colorPicker.hsl(),
                },
                ...event.color,
            },
        };
    }

    // Public API methods
    getGradientCSS() {
        return this.components.gradientEditor.getCSS();
    }

    getGradientString() {
        return this.components.gradientEditor.getGradientString();
    }

    addColorStop(color, position) {
        this.components.gradientEditor.addPoint(color, position);
    }

    removeColorStop(index) {
        this.components.gradientEditor.removePoint(index);
    }

    setGradientType(type) {
        this.components.gradientEditor.setType(type);
    }

    setAngle(angle) {
        this.components.gradientEditor.setAngle(angle);
    }
}

export default Slicker;

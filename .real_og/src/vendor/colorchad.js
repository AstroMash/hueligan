// ES6 module syntax
import oneColor from 'onecolor';

// Helper Functions
const createElement = (tag, className = '', parent = null) => {
    const elem = document.createElement(tag);
    if (className) elem.className = className;
    if (parent) parent.appendChild(elem);
    return elem;
};

const createLabeledInput = (labelText, inputType, parent, maxLength) => {
    const uniqueId = `colorPickerInput${Math.floor(Math.random() * 1001)}`;
    const container = createElement('div', 'inputContainer', parent);

    const input = createElement('input', '', container);
    input.type = inputType;
    input.maxLength = maxLength;
    input.id = uniqueId;

    const label = createElement('label', '', container);
    label.textContent = labelText;
    label.setAttribute('for', uniqueId);

    return { label, input };
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const setPercentage = (elem, property, percentage) => {
    elem.style[property] = `${clamp(percentage * 100, 0, 100)}%`;
};

const setBackground = (elem, color) => {
    elem.style.background = color;
};

const setPointerColor = (pointer, color) => {
    setBackground(pointer, color);
};

const setPreviewColor = (preview, color) => {
    setBackground(preview, color);
};

// Utilities Object
const utilities = {
    clamp,
    createElement,
    createLabeledInput,
    setLeftPercentage: (elem, percentage) =>
        setPercentage(elem, 'left', percentage),
    setTopPercentage: (elem, percentage) =>
        setPercentage(elem, 'top', percentage),
    setBackground,
    setPointerColor,
    setPreviewColor,
};

// Extras
const extras = {
    currentColor(container) {
        const currentColorContainer = createElement(
            'div',
            'currentColorContainer',
            container
        );
        const currentColorDisplay = createElement(
            'div',
            'currentColor',
            currentColorContainer
        );
        return {
            change(color) {
                setBackground(currentColorDisplay, color.cssa());
            },
        };
    },

    hex(container, callbacks) {
        const { input: hexInput } = createLabeledInput(
            'Hex',
            'text',
            container,
            7
        );
        hexInput.value = '#';

        hexInput.addEventListener('keyup', (event) => {
            let value = event.target.value.startsWith('#')
                ? event.target.value
                : `#${event.target.value}`;
            value = value.padEnd(7, '0');
            if (event.key === 'Enter') {
                callbacks.set(value);
            }
        });

        hexInput.addEventListener('blur', (event) => {
            callbacks.set(event.target.value);
            callbacks.done();
        });

        return {
            change(color) {
                hexInput.value = color.hex();
            },
        };
    },

    alpha(parent, element, classPrefix, callbacks) {
        const slider = dragjs.slider({
            parent,
            element,
            classPrefix,
            type: 'alpha',
            callbacks: {
                begin: ({ x, pointer }) => {
                    utilities.setLeftPercentage(pointer, x);
                    callbacks.setAlpha(1 - x);
                },
                change: ({ x, pointer }) => {
                    utilities.setLeftPercentage(pointer, x);
                    callbacks.setAlpha(1 - x);
                },
                end: callbacks.done,
            },
        });

        return {
            change(color) {
                utilities.setLeftPercentage(slider.pointer, 1 - color.alpha());
            },
        };
    },

    fields(container, callbacks, config) {
        const space = config.space || 'RGB';
        const limit = config.limit || 255;
        const components = space.split('');
        const fieldsContainer = createElement('div', 'colorFields', container);

        const fields = components.map((component) => {
            const { input } = createLabeledInput(
                component,
                'number',
                fieldsContainer
            );
            input.addEventListener('change', () => {
                const values = fields.map(
                    (field) => parseFloat(field.input.value) / limit
                );
                const colorString = `${space.toLowerCase()}(${values.join(
                    ','
                )})`;
                callbacks.set(colorString);
                callbacks.done();
            });
            return { input };
        });

        return {
            change(color) {
                components.forEach((component, index) => {
                    const value = color[component.toLowerCase()]() * limit;
                    fields[index].input.value = Math.round(value);
                });
            },
        };
    },
};

const dragjs = (() => {
    const addDragEvents = (element, callbacks) => {
        const handleEvent = (eventType, event) => {
            event.preventDefault();
            const rect = element.getBoundingClientRect();
            const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
            const y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
            callbacks[eventType]({
                x,
                y,
                pointer: element.querySelector('.pointer'),
            });
        };

        element.addEventListener('mousedown', (event) => {
            handleEvent('begin', event);
            const onMouseMove = (e) => handleEvent('change', e);
            const onMouseUp = () => {
                handleEvent('end', event);
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
            };
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });

        element.addEventListener('touchstart', (event) => {
            handleEvent('begin', event.touches[0]);
            const onTouchMove = (e) => handleEvent('change', e.touches[0]);
            const onTouchEnd = () => {
                handleEvent('end', event.changedTouches[0]);
                document.removeEventListener('touchmove', onTouchMove);
                document.removeEventListener('touchend', onTouchEnd);
            };
            document.addEventListener('touchmove', onTouchMove);
            document.addEventListener('touchend', onTouchEnd);
        });
    };

    const slider = ({ parent, element, classPrefix, type, callbacks }) => {
        try {
            const bar = element || createElement('div', className, parent);
            bar.classList.add(
                `${classPrefix}-sliders__slider`,
                `${classPrefix}-sliders__slider--${type}`
            );
            const pointer = createElement('div', 'pointer', bar);
            createElement('div', 'shape', pointer);

            addDragEvents(bar, callbacks);

            return { bar, pointer };
        } catch (error) {
            console.error('Error creating slider:', error);
        }
    };

    const pickerSlider = ({ parent, className, callbacks }) => {
        const board = createElement('div', className, parent);
        const pointer = createElement('div', 'pointer', board);
        createElement('div', 'shape shape1', pointer);
        createElement('div', 'shape shape2', pointer);

        addDragEvents(board, callbacks);

        return { board, pointer };
    };

    return { slider, pickerSlider };
})();

const colorchad = (() => {
    const _extras = {};

    const registerExtra = (name, handler) => {
        if (_extras[name]) {
            console.warn(`Extra "${name}" has already been registered!`);
            return;
        }
        _extras[name] = handler;
    };

    for (const [name, handler] of Object.entries(extras)) {
        registerExtra(name, handler);
    }

    const create = (config) => {
        const createColorPicker = (config) => {
            if (!config.elements.picker) {
                console.warn('colorchad: missing element');
                return;
            }

            let currentColor = oneColor(config.color || '#ff00ff');

            const classPrefix = config.classPrefix || 'cc';
            const element =
                typeof config.elements.picker === 'string'
                    ? document.querySelector(config.elements.picker)
                    : config.elements.picker;
            element.classList.add(`${classPrefix}-picker`);

            const preview =
                typeof config.elements.preview === 'string'
                    ? document.querySelector(config.elements.preview)
                    : config.elements.preview;
            preview.classList.add(`${classPrefix}-preview`);

            const eventCallbacks = { change: [], done: [] };

            const pickerSlider = dragjs.pickerSlider({
                parent: element,
                className: `${classPrefix}-picker__slider`,
                callbacks: {
                    begin: (event) => handlePickerEvent(event),
                    change: (event) => handlePickerEvent(event),
                    end: () =>
                        eventCallbacks.done.forEach((cb) => cb(currentColor)),
                },
            });

            const hueSlider = dragjs.slider({
                parent: config.elements.controls || element,
                element: config.elements.hueSlider || null,
                classPrefix,
                type: 'hue',
                callbacks: {
                    begin: (event) => handleHueEvent(event),
                    change: (event) => handleHueEvent(event),
                    end: () =>
                        eventCallbacks.done.forEach((cb) => cb(currentColor)),
                },
            });

            if (
                config.elements.alphaSlider ||
                config.extras?.includes('alpha')
            ) {
                const alphaSlider = extras.alpha(
                    config.elements.controls || element,
                    config.elements.alphaSlider || null,
                    classPrefix,
                    {
                        setAlpha: (alpha) => {
                            currentColor = currentColor.alpha(alpha);
                            updateAllExtras();
                            eventCallbacks.change.forEach((cb) =>
                                cb(currentColor)
                            );
                        },
                        done: () =>
                            eventCallbacks.done.forEach((cb) =>
                                cb(currentColor)
                            ),
                    }
                );
            }

            // Initialize extras
            const extrasInstances = (config.extras || []).map((extra) => {
                let extraName, options;
                if (typeof extra === 'string') {
                    extraName = extra;
                    options = {};
                } else if (typeof extra === 'object' && extra.name) {
                    extraName = extra.name;
                    options = extra.options || {};
                }

                if (_extras[extraName]) {
                    return _extras[extraName](
                        config.elements.controls || element,
                        {
                            set: (color) => {
                                currentColor = oneColor(color);
                                updateAllExtras();
                                eventCallbacks.change.forEach((cb) =>
                                    cb(currentColor)
                                );
                            },
                            getAlpha: () => currentColor.alpha(),
                            setAlpha: (alpha) => {
                                currentColor = currentColor.alpha(alpha);
                                updateAllExtras();
                                eventCallbacks.change.forEach((cb) =>
                                    cb(currentColor)
                                );
                            },
                            done: () =>
                                eventCallbacks.done.forEach((cb) =>
                                    cb(currentColor)
                                ),
                        },
                        options
                    );
                } else {
                    console.warn(`Extra "${extraName}" not found.`);
                    return null;
                }
            });

            const handlePickerEvent = ({ x, y, pointer }) => {
                utilities.setLeftPercentage(pointer, x);
                utilities.setTopPercentage(pointer, y);
                const hue = currentColor.hue();
                const saturation = x;
                const value = 1 - y;
                currentColor = oneColor(
                    `hsv(${hue * 360}, ${saturation * 100}%, ${value * 100}%)`
                ).alpha(currentColor.alpha());
                updateAllExtras();
                utilities.setPointerColor(pointer, currentColor.cssa());
                eventCallbacks.change.forEach((cb) => cb(currentColor));
            };

            const handleHueEvent = ({ x, pointer }) => {
                utilities.setLeftPercentage(pointer, x);
                const hue = x;
                const saturation = currentColor.saturation();
                const value = currentColor.value();
                currentColor = oneColor(
                    `hsv(${hue * 360}, ${saturation * 100}%, ${value * 100}%)`
                ).alpha(currentColor.alpha());

                const hueDegrees = hue * 360;
                utilities.setBackground(
                    pickerSlider.board,
                    `hsl(${hueDegrees}, 100%, 50%)`
                );
                updateAllExtras();
                eventCallbacks.change.forEach((cb) => cb(currentColor));
            };

            const updateAllExtras = () => {
                extrasInstances.forEach((extra) => {
                    if (extra && typeof extra.change === 'function') {
                        extra.change(currentColor);
                    }
                });
            };

            // Initialize the picker with the initial color
            const init = () => {
                const hue = currentColor.hue();
                const saturation = currentColor.saturation();
                const value = currentColor.value();

                utilities.setLeftPercentage(pickerSlider.pointer, saturation);
                utilities.setTopPercentage(pickerSlider.pointer, 1 - value);
                utilities.setLeftPercentage(hueSlider.pointer, hue);
                utilities.setPointerColor(
                    pickerSlider.pointer,
                    currentColor.cssa()
                );
                utilities.setPreviewColor(preview, currentColor.cssa());

                const hueDegrees = hue * 360;
                pickerSlider.board.style.background = `hsl(${hueDegrees}, 100%, 50%)`;

                updateAllExtras();
                eventCallbacks.change.forEach((cb) => cb(currentColor));
            };

            init();

            const api = {
                on(event, callback) {
                    if (eventCallbacks[event]) {
                        eventCallbacks[event].push(callback);
                    }
                },
                set(color) {
                    currentColor = oneColor(color);
                    init();
                },
                get() {
                    return currentColor;
                },
                show() {
                    element.style.display = '';
                },
                hide() {
                    element.style.display = 'none';
                },
            };

            return api;
        };

        return createColorPicker(config);
    };

    return { create, registerExtra };
})();

// Export the module
export default colorchad;

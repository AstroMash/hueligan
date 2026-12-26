import { isValidHTMLElement, getDocument, createElement } from './utils/dom.js';
import { ThemeManager } from './themes/theme-manager.js';
import { registerDefaultThemes } from './themes/default-themes.js';
import { ColorUtils } from './utils/color.js';
import { ColorWheel } from './controls/color-wheel.js';
import { BrightnessControl } from './controls/brightness-control.js';
import { RangeInputControl } from './controls/range-input-control.js';
import { TextInputControl } from './controls/text-input-control.js';

export class WhickerCore {
    constructor(options = {}) {
        if (!isValidHTMLElement(options.container)) {
            throw new Error('Whicker: A valid HTMLElement container is required');
        }

        this.container = options.container;
        this.wheelContainer = options.wheelContainer;
        this.brightnessContainer = options.brightnessContainer;
        this.inputsContainer = options.inputsContainer;

        this.isSlotMode = !!(
            this.wheelContainer &&
            this.brightnessContainer &&
            this.inputsContainer
        );

        this.value = options.value || '#2563eb';
        this.theme = options.theme || 'dark';
        this.format = options.format || 'hex';
        this.size = options.size || 'medium';
        this.alpha = options.alpha === true; // Explicitly check for true
        this.disabled = options.disabled || false;
        this.debug = options.debug || false;
        this.showThemeSelector = options.showThemeSelector !== false && !this.isSlotMode;

        this.onChange = options.onChange || (() => {});
        this.onInput = options.onInput || (() => {});

        this.eventHandlers = {
            change: [],
            input: [],
        };

        this.color = ColorUtils.parseColor(this.value);
        // Ensure alpha is always defined
        if (this.color.a === undefined) {
            this.color.a = 1;
        }

        // Control instances
        this.wheelControl = null;
        this.brightnessControl = null;
        this.inputControls = {};
        this.themeDropdownOpen = false;

        // Ensure default themes are available
        if (
            ThemeManager &&
            ThemeManager.getThemeNames &&
            ThemeManager.getThemeNames().length === 0
        ) {
            registerDefaultThemes();
        }

        this.mount();
        this.applySizeVariable();

        // Accessibility preferences
        this.detectAccessibilityPreferences();
    }

    mount() {
        if (this.isSlotMode) {
            // Web Component mode - mount into provided containers (no DOM build)
            this.setupSlottedControls();
        } else {
            // Factory mode - build full DOM
            this.setupDOM();
            this.setupControls();
            if (this.showThemeSelector) {
                this.setupThemeSelector();
            }
        }

        // Apply initial alpha visibility state
        if (!this.alpha) {
            const searchRoot = this.inputsContainer || this.container;
            if (searchRoot) {
                const alphaControl = searchRoot.querySelector('.whicker-alpha-input');
                const hexaControl = searchRoot.querySelector('.whicker-hexa-input');

                if (alphaControl) {
                    alphaControl.setAttribute('aria-hidden', 'true');
                    alphaControl.setAttribute('tabindex', '-1');
                }

                if (hexaControl) {
                    hexaControl.setAttribute('aria-hidden', 'true');
                    hexaControl.setAttribute('tabindex', '-1');
                }
            }
        }

        this.update();

        // Apply initial disabled state to controls
        if (this.disabled) {
            this.setDisabled(true);
        }
    }

    setupSlottedControls() {
        // Slot mode: containers are always present and empty
        // Mount wheel control
        this.wheelContainer.innerHTML = '';
        const wheelCanvas = createElement('canvas');
        wheelCanvas.className = 'wheel-canvas';
        this.wheelContainer.appendChild(wheelCanvas);
        this.wheelControl = new ColorWheel(wheelCanvas, {
            size: this.getSizeValue(),
            debug: this.debug,
            onChange: (hsv) => {
                this.color = { ...this.color, h: hsv.h, s: hsv.s };
                this.update(true);
                this.triggerInput();
            },
            onCommit: () => this.triggerChange(),
        });

        // Mount brightness control
        this.brightnessContainer.innerHTML = '';
        const brightnessCanvas = createElement('canvas');
        brightnessCanvas.className = 'brightness-canvas';
        this.brightnessContainer.appendChild(brightnessCanvas);
        this.brightnessControl = new BrightnessControl(brightnessCanvas, {
            debug: this.debug,
            color: this.color,
            wheelSize: this.getSizeValue(),
            onChange: (value) => {
                this.color = { ...this.color, v: value };
                this.update(true);
                this.triggerInput();
            },
            onCommit: () => this.triggerChange(),
        });

        // Mount input controls
        this.inputsContainer.innerHTML = '';
        this.setupInputsDOM();
        this.setupInputControls();
        this.setupTabSwitching();
    }

    setupDOM() {
        if (!this.container) return;

        // Use namespaced theme attribute for Factory mode
        const themeAttribute = `data-whicker-theme="${this.theme}"`;
        // Theme selector UI only in Factory mode, never in slot mode
        const themeUI =
            this.showThemeSelector && !this.isSlotMode
                ? `
            <div class="whicker-theme-selector">
                <button class="whicker-theme-button" title="Choose theme">🎨</button>
                <div class="whicker-theme-dropdown">
                    <div class="whicker-theme-option" data-theme="dark">🌙 Dark</div>
                    <div class="whicker-theme-option" data-theme="light">☀️ Light</div>
                    <div class="whicker-theme-option" data-theme="ocean">🌊 Ocean</div>
                    <div class="whicker-theme-option" data-theme="forest">🌲 Forest</div>
                    <div class="whicker-theme-option" data-theme="sunset">🌅 Sunset</div>
                    <div class="whicker-theme-option" data-theme="lavender">💜 Lavender</div>
                </div>
            </div>`
                : '';

        const template = `
            <div class="whicker-container" ${themeAttribute}>
                <div class="whicker-controls">
                    <div class="whicker-controls-group">
                        <div class="whicker-wheel-control">
                            <canvas class="wheel-canvas"></canvas>
                        </div>
                        <div class="whicker-brightness-control">
                            <canvas class="brightness-canvas"></canvas>
                        </div>
                    </div>
                    <div class="whicker-input-controls">
                        <div class="whicker-input-controls-tab-headers">
                            <button data-tab="rgb">RGB</button>
                            <button data-tab="hsv" class="selected">HSV</button>
                            <button data-tab="hex">HEX</button>
                            ${themeUI}
                        </div>
                        <div class="whicker-input-controls-tabs">
                            ${this.getInputsTemplate()}
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.container.innerHTML = template;
        this.root = this.container.querySelector('.whicker-container');

        // Add shake animation styles if not present
        const doc = getDocument();
        if (!doc.querySelector('#whicker-animations')) {
            const style = createElement('style');
            style.id = 'whicker-animations';
            style.textContent = `
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-2px); }
                    75% { transform: translateX(2px); }
                }
            `;
            doc.head.appendChild(style);
        }
    }

    detectAccessibilityPreferences() {
        if (!this.container) return;

        // High contrast mode
        if (typeof window !== 'undefined' && window.matchMedia) {
            const contrastQuery = window.matchMedia('(prefers-contrast: high)');
            const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

            const applyContrast = (matches) => {
                this.container.classList.toggle('whicker-high-contrast', !!matches);
            };
            const applyReduced = (matches) => {
                this.container.classList.toggle('whicker-reduced-motion', !!matches);
                this.disableAnimations = !!matches;
            };

            applyContrast(contrastQuery.matches);
            applyReduced(reducedQuery.matches);

            contrastQuery.addEventListener('change', (e) => applyContrast(e.matches));
            reducedQuery.addEventListener('change', (e) => applyReduced(e.matches));
        }
    }

    setupInputsDOM() {
        if (!this.inputsContainer) return;

        // Theme UI is never shown in slot mode (Web Component)
        const themeUI = '';

        this.inputsContainer.innerHTML = `
            <div class="whicker-input-controls-tab-headers">
                <button data-tab="rgb">RGB</button>
                <button data-tab="hsv" class="selected">HSV</button>
                <button data-tab="hex">HEX</button>
                ${themeUI}
            </div>
            <div class="whicker-input-controls-tabs">
                ${this.getInputsTemplate()}
            </div>
        `;

        // Make sure the element has the class for styling
        this.inputsContainer.classList.add('whicker-input-controls');
    }

    getInputsTemplate() {
        return `
            <div class="whicker-input-controls-tab" data-tab="rgb">
                <div class="whicker-red-input range-input-control" data-value="0" data-step="1" data-min="0" data-max="255">
                    <div class="range-input-enter-block">
                        <input class="range-input" type="number">
                    </div>
                    <div class="range-input-details-block">
                        <span class="range-input-progress"></span>
                        <span class="range-input-label">R:</span>
                        <span class="range-input-value">0</span>
                    </div>
                </div>
                <div class="whicker-green-input range-input-control" data-value="0" data-step="1" data-min="0" data-max="255">
                    <div class="range-input-enter-block">
                        <input class="range-input" type="number">
                    </div>
                    <div class="range-input-details-block">
                        <span class="range-input-progress"></span>
                        <span class="range-input-label">G:</span>
                        <span class="range-input-value">0</span>
                    </div>
                </div>
                <div class="whicker-blue-input range-input-control" data-value="0" data-step="1" data-min="0" data-max="255">
                    <div class="range-input-enter-block">
                        <input class="range-input" type="number">
                    </div>
                    <div class="range-input-details-block">
                        <span class="range-input-progress"></span>
                        <span class="range-input-label">B:</span>
                        <span class="range-input-value">0</span>
                    </div>
                </div>
            </div>
            <div class="whicker-input-controls-tab selected" data-tab="hsv">
                <div class="whicker-hue-input range-input-control" data-value="0" data-step="1" data-min="0" data-max="360">
                    <div class="range-input-enter-block">
                        <input class="range-input" type="number">
                    </div>
                    <div class="range-input-details-block">
                        <span class="range-input-progress"></span>
                        <span class="range-input-label">H:</span>
                        <span class="range-input-value">0</span>
                    </div>
                </div>
                <div class="whicker-saturation-input range-input-control" data-value="0" data-step="1" data-min="0" data-max="100">
                    <div class="range-input-enter-block">
                        <input class="range-input" type="number">
                    </div>
                    <div class="range-input-details-block">
                        <span class="range-input-progress"></span>
                        <span class="range-input-label">S:</span>
                        <span class="range-input-value">0</span>
                    </div>
                </div>
                <div class="whicker-value-input range-input-control" data-value="0" data-step="1" data-min="0" data-max="100">
                    <div class="range-input-enter-block">
                        <input class="range-input" type="number">
                    </div>
                    <div class="range-input-details-block">
                        <span class="range-input-progress"></span>
                        <span class="range-input-label">V:</span>
                        <span class="range-input-value">0</span>
                    </div>
                </div>
            </div>
            <div class="whicker-input-controls-tab" data-tab="hex">
                <div class="whicker-hex-input text-input-control" data-value="000000" data-is-alphanumeric="true" data-max-length="6">
                    <div class="text-input-enter-block">
                        <input class="text-input" type="text">
                    </div>
                    <div class="text-input-details-block">
                        <span class="text-input-label">HEX</span>
                        <span class="text-input-value">#000000</span>
                    </div>
                </div>
                <div class="whicker-hexa-input text-input-control${!this.alpha ? ' whicker-hidden' : ''}" data-value="000000FF" data-is-alphanumeric="true" data-max-length="8">
                    <div class="text-input-enter-block">
                        <input class="text-input" type="text">
                    </div>
                    <div class="text-input-details-block">
                        <span class="text-input-label">HEXA</span>
                        <span class="text-input-value">#000000FF</span>
                    </div>
                </div>
            </div>
            <div class="whicker-alpha-input range-input-control${!this.alpha ? ' whicker-hidden' : ''}" data-value="255" data-step="1" data-min="0" data-max="255">
                <div class="range-input-enter-block">
                    <input class="range-input" type="number">
                </div>
                <div class="range-input-details-block">
                    <span class="range-input-progress"></span>
                    <span class="range-input-label">A:</span>
                    <span class="range-input-value">255</span>
                </div>
            </div>
        `;
    }

    setupControls() {
        const wheelCanvas = this.container.querySelector('.wheel-canvas');
        const brightnessCanvas = this.container.querySelector('.brightness-canvas');

        // Setup wheel control with larger size for better visual balance
        if (wheelCanvas) {
            this.wheelControl = new ColorWheel(wheelCanvas, {
                size: this.getSizeValue(),
                debug: this.debug,
                onChange: (hsv) => {
                    this.color = { ...this.color, h: hsv.h, s: hsv.s };
                    this.update(true); // Update inputs when wheel changes
                    this.triggerInput();
                },
                onCommit: () => this.triggerChange(),
            });
        }

        // Setup brightness control with proportional width
        if (brightnessCanvas) {
            this.brightnessControl = new BrightnessControl(brightnessCanvas, {
                debug: this.debug,
                color: this.color,
                wheelSize: this.getSizeValue(),
                onChange: (value) => {
                    this.color = { ...this.color, v: value };
                    this.update(true); // Update inputs when brightness changes
                    this.triggerInput();
                },
                onCommit: () => this.triggerChange(),
            });
        }

        // Setup input controls
        this.setupInputControls();
        this.setupTabSwitching();
    }

    setupInputControls() {
        const searchRoot = this.inputsContainer || this.container;
        if (!searchRoot) return;

        // RGB inputs
        const redInput = searchRoot.querySelector('.whicker-red-input');
        if (redInput) {
            this.inputControls.red = new RangeInputControl(redInput, {
                onChange: () => this.handleRGBChange(),
                onInput: () => this.handleRGBInput(),
            });
        }

        const greenInput = searchRoot.querySelector('.whicker-green-input');
        if (greenInput) {
            this.inputControls.green = new RangeInputControl(greenInput, {
                onChange: () => this.handleRGBChange(),
                onInput: () => this.handleRGBInput(),
            });
        }

        const blueInput = searchRoot.querySelector('.whicker-blue-input');
        if (blueInput) {
            this.inputControls.blue = new RangeInputControl(blueInput, {
                onChange: () => this.handleRGBChange(),
                onInput: () => this.handleRGBInput(),
            });
        }

        // HSV inputs
        const hueInput = searchRoot.querySelector('.whicker-hue-input');
        if (hueInput) {
            this.inputControls.hue = new RangeInputControl(hueInput, {
                onChange: () => this.handleHSVChange(),
                onInput: () => this.handleHSVInput(),
            });
        }

        const satInput = searchRoot.querySelector('.whicker-saturation-input');
        if (satInput) {
            this.inputControls.saturation = new RangeInputControl(satInput, {
                onChange: () => this.handleHSVChange(),
                onInput: () => this.handleHSVInput(),
            });
        }

        const valueInput = searchRoot.querySelector('.whicker-value-input');
        if (valueInput) {
            this.inputControls.value = new RangeInputControl(valueInput, {
                onChange: () => this.handleHSVChange(),
                onInput: () => this.handleHSVInput(),
            });
        }

        // Hex input
        const hexInput = searchRoot.querySelector('.whicker-hex-input');
        if (hexInput) {
            this.inputControls.hex = new TextInputControl(hexInput, {
                onChange: () => this.handleHexChange(),
                onInput: () => this.handleHexInput(),
            });
        }

        // HexA input (always initialize, will be hidden if alpha disabled)
        const hexaElement = searchRoot.querySelector('.whicker-hexa-input');
        if (hexaElement) {
            this.inputControls.hexa = new TextInputControl(hexaElement, {
                onChange: () => this.handleHexaChange(),
                onInput: () => this.handleHexaInput(),
            });
        }

        // Alpha input (always initialize, will be hidden if alpha disabled)
        const alphaElement = searchRoot.querySelector('.whicker-alpha-input');
        if (alphaElement) {
            this.inputControls.alpha = new RangeInputControl(alphaElement, {
                onChange: () => this.handleAlphaChange(),
                onInput: () => this.handleAlphaInput(),
            });
        }
    }

    setupTabSwitching() {
        const searchRoot = this.inputsContainer || this.container;
        if (!searchRoot) return;

        const tabButtons = searchRoot.querySelectorAll(
            '.whicker-input-controls-tab-headers button[data-tab]'
        );
        const tabs = searchRoot.querySelectorAll('.whicker-input-controls-tab');

        tabButtons.forEach((button) => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                const targetTab = button.dataset.tab;
                if (!targetTab) return;

                // Update button states
                tabButtons.forEach((btn) => {
                    btn.classList.remove('selected');
                    btn.setAttribute('aria-selected', 'false');
                });
                button.classList.add('selected');
                button.setAttribute('aria-selected', 'true');

                // Update tab visibility
                tabs.forEach((tab) => {
                    tab.classList.remove('selected');
                    if (tab.dataset.tab === targetTab) {
                        tab.classList.add('selected');
                    }
                });
            });

            // Add ARIA attributes
            button.setAttribute('role', 'tab');
            button.setAttribute(
                'aria-selected',
                button.classList.contains('selected') ? 'true' : 'false'
            );
        });
    }

    setupThemeSelector() {
        const searchRoot = this.inputsContainer || this.container;
        if (!searchRoot) return;

        const themeButton = searchRoot.querySelector('.whicker-theme-button');
        const themeDropdown = searchRoot.querySelector('.whicker-theme-dropdown');
        const themeOptions = searchRoot.querySelectorAll('.whicker-theme-option');

        if (!themeButton || !themeDropdown) return;

        // Toggle dropdown
        themeButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.themeDropdownOpen = !this.themeDropdownOpen;
            themeDropdown.style.display = this.themeDropdownOpen ? 'block' : 'none';

            const inputControls = searchRoot.querySelector('.whicker-input-controls');
            if (this.themeDropdownOpen && inputControls) {
                inputControls.classList.add('theme-dropdown-open');
            } else if (inputControls) {
                inputControls.classList.remove('theme-dropdown-open');
            }
        });

        // Theme selection
        themeOptions.forEach((option) => {
            option.addEventListener('click', (e) => {
                const selectedTheme = e.target.dataset.theme;
                if (selectedTheme) {
                    this.setTheme(selectedTheme);

                    // Close dropdown
                    this.themeDropdownOpen = false;
                    themeDropdown.style.display = 'none';

                    const inputControls = searchRoot.querySelector('.whicker-input-controls');
                    if (inputControls) {
                        inputControls.classList.remove('theme-dropdown-open');
                    }

                    // Update button icon
                    const themes = {
                        dark: '🌙',
                        light: '☀️',
                        ocean: '🌊',
                        forest: '🌲',
                        sunset: '🌅',
                        lavender: '💜',
                    };

                    if (themes[selectedTheme]) {
                        themeButton.textContent = themes[selectedTheme];
                        themeButton.title = `Current theme: ${selectedTheme}`;
                    }
                }
            });
        });

        // Close dropdown on outside click
        getDocument().addEventListener('click', (e) => {
            if (!e.target.closest('.whicker-theme-selector')) {
                this.themeDropdownOpen = false;
                if (themeDropdown) {
                    themeDropdown.style.display = 'none';
                }

                const inputControls = searchRoot.querySelector('.whicker-input-controls');
                if (inputControls) {
                    inputControls.classList.remove('theme-dropdown-open');
                }
            }
        });
    }

    // Input handlers
    handleRGBInput() {
        const rgb = ColorUtils.rgbToHsv(
            this.inputControls.red.value,
            this.inputControls.green.value,
            this.inputControls.blue.value
        );
        this.color = { ...rgb, a: this.color.a };
        this.update(false); // Don't update inputs to avoid recursion
        this.triggerInput();
    }

    handleRGBChange() {
        this.handleRGBInput();
        this.triggerChange();
    }

    handleHSVInput() {
        this.color = {
            h: this.inputControls.hue.value,
            s: this.inputControls.saturation.value,
            v: this.inputControls.value.value,
            a: this.color.a,
        };
        this.update(false); // Don't update inputs to avoid recursion
        this.triggerInput();
    }

    handleHSVChange() {
        this.handleHSVInput();
        this.triggerChange();
    }

    handleHexInput() {
        const hsv = ColorUtils.hexToHsv(this.inputControls.hex.value);
        this.color = { ...hsv, a: this.color.a };
        this.update(false); // Don't update inputs to avoid recursion
        this.triggerInput();
    }

    handleHexChange() {
        this.handleHexInput();
        this.triggerChange();
    }

    handleHexaInput() {
        if (!this.inputControls.hexa) return;
        const rgba = ColorUtils.hexaToRgba(this.inputControls.hexa.value);
        const hsv = ColorUtils.rgbToHsv(rgba.r, rgba.g, rgba.b);
        this.color = { ...hsv, a: rgba.a / 255 };
        this.update(false); // Don't update inputs to avoid recursion
        this.triggerInput();
    }

    handleHexaChange() {
        this.handleHexaInput();
        this.triggerChange();
    }

    handleAlphaInput() {
        if (!this.inputControls.alpha) return;
        this.color.a = this.inputControls.alpha.value / 255;
        this.update(false); // Don't update inputs to avoid recursion
        this.triggerInput();
    }

    handleAlphaChange() {
        this.handleAlphaInput();
        this.triggerChange();
    }

    getSizeValue() {
        const sizeMap = {
            small: 160,
            medium: 215,
            large: 280,
        };
        if (sizeMap[this.size]) return sizeMap[this.size];

        // Anything else is a wheel size in pixels
        const pixels = parseInt(this.size, 10);
        return pixels > 0 ? pixels : sizeMap.medium;
    }

    // The rest of the layout scales from this variable
    applySizeVariable() {
        const target = this.isSlotMode ? this.container : this.root || this.container;
        const container = target?.classList.contains('whicker-container')
            ? target
            : target?.querySelector('.whicker-container');
        container?.style.setProperty('--wh-wheel-size', `${this.getSizeValue()}px`);
    }

    setSize(size) {
        this.size = size;

        // Update canvas controls with new size
        const newSizeValue = this.getSizeValue();

        this.applySizeVariable();

        // Force update wheel control
        if (this.wheelControl) {
            if (this.wheelControl.setSize) {
                this.wheelControl.setSize(newSizeValue);
            } else {
                // Fallback: recreate the wheel control if setSize doesn't exist
                this.wheelControl.size = newSizeValue;
                this.wheelControl.setupCanvas();
                this.wheelControl.generateColorWheel(() => {
                    this.wheelControl.render();
                });
            }
        }

        // Force update brightness control
        if (this.brightnessControl) {
            if (this.brightnessControl.setSize) {
                this.brightnessControl.setSize(newSizeValue);
            } else {
                // Fallback: manually update brightness control
                this.brightnessControl.options.wheelSize = newSizeValue;
                this.brightnessControl.setupCanvas();
                this.brightnessControl.render();
            }
        }
    }

    update(updateInputs = true) {
        // Update wheel
        if (this.wheelControl) {
            this.wheelControl.setColor(this.color);
        }

        // Update brightness
        if (this.brightnessControl) {
            this.brightnessControl.setColor(this.color);
            this.brightnessControl.setValue(this.color.v);
        }

        // Update input values
        if (updateInputs) {
            this.updateInputs();
        }
    }

    updateInputs() {
        const rgb = ColorUtils.hsvToRgb(this.color.h, this.color.s, this.color.v);
        const hex = ColorUtils.hsvToHex(this.color.h, this.color.s, this.color.v);

        // Update RGB
        if (this.inputControls.red) {
            this.inputControls.red.setValue(rgb.r);
            this.inputControls.red.updateDisplay();
        }
        if (this.inputControls.green) {
            this.inputControls.green.setValue(rgb.g);
            this.inputControls.green.updateDisplay();
        }
        if (this.inputControls.blue) {
            this.inputControls.blue.setValue(rgb.b);
            this.inputControls.blue.updateDisplay();
        }

        // Update HSV
        if (this.inputControls.hue) {
            this.inputControls.hue.setValue(Math.round(this.color.h));
            this.inputControls.hue.updateDisplay();
        }
        if (this.inputControls.saturation) {
            this.inputControls.saturation.setValue(Math.round(this.color.s));
            this.inputControls.saturation.updateDisplay();
        }
        if (this.inputControls.value) {
            this.inputControls.value.setValue(Math.round(this.color.v));
            this.inputControls.value.updateDisplay();
        }

        // Update Hex (with # prefix for display)
        if (this.inputControls.hex) {
            this.inputControls.hex.setValue(hex);
            this.inputControls.hex.updateDisplay();
            // Update the display to show # prefix
            const hexValueDisplay = this.inputControls.hex.valueDisplay;
            if (hexValueDisplay) {
                hexValueDisplay.textContent = '#' + hex;
            }
        }

        // Update HexA (with # prefix for display)
        if (this.inputControls.hexa) {
            const hexa = ColorUtils.hsvToHexa(
                this.color.h,
                this.color.s,
                this.color.v,
                this.color.a !== undefined ? this.color.a : 1
            );
            this.inputControls.hexa.setValue(hexa);
            this.inputControls.hexa.updateDisplay();
            // Update the display to show # prefix
            const hexaValueDisplay = this.inputControls.hexa.valueDisplay;
            if (hexaValueDisplay) {
                hexaValueDisplay.textContent = '#' + hexa;
            }
        }

        // Update Alpha
        if (this.inputControls.alpha) {
            const alphaValue = this.color.a !== undefined ? this.color.a : 1;
            this.inputControls.alpha.setValue(Math.round(alphaValue * 255));
            this.inputControls.alpha.updateDisplay();
        }
    }

    triggerInput() {
        const data = this._buildEventDetail();
        this.onInput(data);
        this.eventHandlers.input.forEach((handler) => handler(data));
    }

    triggerChange() {
        const data = this._buildEventDetail();
        this.onChange(data);
        this.eventHandlers.change.forEach((handler) => handler(data));
    }

    /**
     * Returns a consistent event detail payload for input/change events.
     * Always includes: hsv, rgb, hsl, hex, hexa, format, alpha, rgba, hsla, hsva
     */
    _buildEventDetail() {
        const rgb = ColorUtils.hsvToRgb(this.color.h, this.color.s, this.color.v);
        const hsl = ColorUtils.hsvToHsl(this.color.h, this.color.s, this.color.v);
        const hex = ColorUtils.hsvToHex(this.color.h, this.color.s, this.color.v);
        const hexa = this.alpha
            ? ColorUtils.hsvToHexa(this.color.h, this.color.s, this.color.v, this.color.a)
            : null;

        return {
            hex: '#' + hex,
            hexa: hexa ? '#' + hexa : null,
            rgb: [rgb.r, rgb.g, rgb.b],
            rgba: [rgb.r, rgb.g, rgb.b, this.color.a],
            hsl: [Math.round(hsl.h), Math.round(hsl.s), Math.round(hsl.l)],
            hsla: [Math.round(hsl.h), Math.round(hsl.s), Math.round(hsl.l), this.color.a],
            hsv: [Math.round(this.color.h), Math.round(this.color.s), Math.round(this.color.v)],
            hsva: [
                Math.round(this.color.h),
                Math.round(this.color.s),
                Math.round(this.color.v),
                this.color.a,
            ],
            alpha: this.color.a,
            format: this.format,
            value: ColorUtils.formatColor(this.color, this.format),
        };
    }

    // Public API
    setValue(value) {
        const prev = this.color;
        const parsed = ColorUtils.parseColor(value); // {h,s,v,a?}
        // keep prior alpha if new value omits it; default to 1 if neither has it
        const next = {
            ...parsed,
            a: parsed.a !== undefined ? parsed.a : prev?.a !== undefined ? prev.a : 1,
        };

        this.color = next;
        this.value = value;
        this.update();

        // only emit if something actually changed
        if (!ColorUtils.isSameColor(prev, next)) {
            // Fire input first, then change (DOM convention)
            this.triggerInput();
            this.triggerChange();
        }
    }

    getValue() {
        const rgb = ColorUtils.hsvToRgb(this.color.h, this.color.s, this.color.v);
        const hsl = ColorUtils.hsvToHsl(this.color.h, this.color.s, this.color.v);
        const hex = ColorUtils.hsvToHex(this.color.h, this.color.s, this.color.v);
        const hexa = this.alpha
            ? ColorUtils.hsvToHexa(this.color.h, this.color.s, this.color.v, this.color.a)
            : null;

        // Format the value according to the format setting
        const formattedValue = ColorUtils.formatColor(this.color, this.format);

        return {
            hex: '#' + hex,
            hexa: hexa ? '#' + hexa : null,
            rgb: [rgb.r, rgb.g, rgb.b],
            rgba: [rgb.r, rgb.g, rgb.b, this.color.a],
            hsl: [Math.round(hsl.h), Math.round(hsl.s), Math.round(hsl.l)],
            hsla: [Math.round(hsl.h), Math.round(hsl.s), Math.round(hsl.l), this.color.a],
            hsv: [Math.round(this.color.h), Math.round(this.color.s), Math.round(this.color.v)],
            hsva: [
                Math.round(this.color.h),
                Math.round(this.color.s),
                Math.round(this.color.v),
                this.color.a,
            ],
            alpha: this.color.a,
            format: this.format,
            value: formattedValue,
        };
    }

    setTheme(theme) {
        // Validate theme name
        const available =
            ThemeManager && ThemeManager.getThemeNames ? ThemeManager.getThemeNames() : [];
        if (!available.includes(theme)) {
            this.theme = 'dark';
        } else {
            this.theme = theme;
        }

        if (this.isSlotMode) {
            // In Web Component mode, update the host element attribute
            // The Web Component will handle this via attribute change callback
            if (this.container && this.container.host) {
                this.container.host.setAttribute('theme', theme);
            }
        } else {
            // In Factory mode, update the namespaced data attribute
            if (this.root) {
                this.root.setAttribute('data-whicker-theme', this.theme);
            }
        }
    }

    setFormat(format) {
        this.format = format;
    }

    setAlpha(alpha) {
        this.alpha = alpha;

        // Toggle visibility of alpha controls
        const searchRoot = this.inputsContainer || this.container;
        if (searchRoot) {
            const alphaControl = searchRoot.querySelector('.whicker-alpha-input');
            const hexaControl = searchRoot.querySelector('.whicker-hexa-input');

            if (alphaControl) {
                if (alpha) {
                    alphaControl.classList.remove('whicker-hidden');
                    alphaControl.removeAttribute('aria-hidden');
                    alphaControl.removeAttribute('tabindex');
                } else {
                    alphaControl.classList.add('whicker-hidden');
                    alphaControl.setAttribute('aria-hidden', 'true');
                    alphaControl.setAttribute('tabindex', '-1');
                }
            }

            if (hexaControl) {
                if (alpha) {
                    hexaControl.classList.remove('whicker-hidden');
                    hexaControl.removeAttribute('aria-hidden');
                    hexaControl.removeAttribute('tabindex');
                } else {
                    hexaControl.classList.add('whicker-hidden');
                    hexaControl.setAttribute('aria-hidden', 'true');
                    hexaControl.setAttribute('tabindex', '-1');
                }
            }
        }

        // Reset alpha to 1 if disabling
        if (!alpha) {
            this.color.a = 1;
            this.update();
        }
    }

    setDisabled(disabled) {
        this.disabled = disabled;

        // Apply to the appropriate container based on mode
        let target = this.isSlotMode ? this.container : this.root;

        if (!target) {
            // No target container found for setting disabled state.
            return;
        }

        // Ensure target is a valid element
        if (!isValidHTMLElement(target)) {
            // Target is not a valid HTMLElement
            return;
        }

        // Look for the whicker-container class. If not found, use the target itself
        if (!target.classList.contains('whicker-container')) {
            target = target.querySelector('.whicker-container') || target;
        }

        if (disabled) {
            target.classList.add('whicker-disabled');
        } else {
            target.classList.remove('whicker-disabled');
        }

        // In slot mode, also check for the container element inside shadowRoot
        if (this.isSlotMode && this.container) {
            const whickerContainer = this.container.querySelector('.whicker-container');
            if (whickerContainer) {
                if (disabled) {
                    whickerContainer.classList.add('whicker-disabled');
                } else {
                    whickerContainer.classList.remove('whicker-disabled');
                }
            }
        }
    }

    focus() {
        const wheelCanvas =
            this.wheelContainer?.querySelector('.wheel-canvas') ||
            this.container?.querySelector('.wheel-canvas');
        if (wheelCanvas) wheelCanvas.focus();
    }

    on(event, handler) {
        if (this.eventHandlers[event]) {
            this.eventHandlers[event].push(handler);
        }
    }

    off(event, handler) {
        if (this.eventHandlers[event]) {
            const index = this.eventHandlers[event].indexOf(handler);
            if (index > -1) {
                this.eventHandlers[event].splice(index, 1);
            }
        }
    }

    dispose() {
        // Dispose controls
        if (this.wheelControl) {
            this.wheelControl.dispose();
            this.wheelControl = null;
        }
        if (this.brightnessControl) {
            this.brightnessControl.dispose();
            this.brightnessControl = null;
        }

        // Dispose input controls
        Object.values(this.inputControls).forEach((control) => {
            if (control && control.dispose) {
                control.dispose();
            }
        });
        this.inputControls = {};

        // Clear event handlers
        this.eventHandlers = { change: [], input: [] };

        // Clean up DOM if we created it (Factory mode)
        if (!this.isSlotMode && this.container) {
            this.container.innerHTML = '';
        }
        // In slot mode, clean up slotted containers (but not shadow root itself)
        if (this.isSlotMode) {
            if (this.wheelContainer) this.wheelContainer.innerHTML = '';
            if (this.brightnessContainer) this.brightnessContainer.innerHTML = '';
            if (this.inputsContainer) this.inputsContainer.innerHTML = '';
        }

        // Clear references
        this.container = null;
        this.wheelContainer = null;
        this.brightnessContainer = null;
        this.inputsContainer = null;
        this.root = null;
    }
}

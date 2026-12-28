import { hueliganStyles, injectStyles } from './themes/runtime-styles.js';
import { isValidHTMLElement, getDocument } from './utils/dom.js';
import { ThemeManager } from './themes/theme-manager.js';
import { DEFAULT_THEME, registerDefaultThemes } from './themes/default-themes.js';
import { ColorUtils, readColor } from './utils/color.js';
import { canLoadArea, getArea, loadArea } from './areas/registry.js';
import './areas/wheel.js';
import { RangeInputControl } from './controls/range-input-control.js';
import { TextInputControl } from './controls/text-input-control.js';

export class HueliganCore {
    constructor(options = {}) {
        if (!isValidHTMLElement(options.container)) {
            throw new Error('Hueligan: A valid HTMLElement container is required');
        }

        this.container = options.container;
        this.wheelContainer = options.wheelContainer;
        this.brightnessContainer = options.brightnessContainer;
        this.inputsContainer = options.inputsContainer;

        this.areaContainer = options.areaContainer;

        this.isSlotMode = !!(
            this.inputsContainer &&
            (this.areaContainer || (this.wheelContainer && this.brightnessContainer))
        );

        this.value = options.value || '#2563eb';
        this.theme = options.theme || DEFAULT_THEME;
        this.format = options.format || 'hex';
        this.size = options.size || 'medium';
        this.shape = this.checkShape(options.shape);
        this.mode = this.checkMode(options.mode);
        this.attach = options.attach || null;
        this.alpha = options.alpha === true; // Explicitly check for true
        this.disabled = options.disabled || false;
        this.debug = options.debug || false;
        this.showThemeSelector = options.showThemeSelector === true && !this.isSlotMode;

        this.onChange = options.onChange || (() => {});
        this.onInput = options.onInput || (() => {});
        this.onOpen = options.onOpen || (() => {});
        this.onClose = options.onClose || (() => {});

        this.eventHandlers = {
            change: [],
            input: [],
            open: [],
            close: [],
        };

        this.color = ColorUtils.parseColor(this.value);
        // Ensure alpha is always defined
        if (this.color.a === undefined) {
            this.color.a = 1;
        }

        // Control instances
        this.area = null;
        this.areaWaits = false;
        this.opener = null;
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

    checkMode(mode) {
        return ['swatch', 'input'].includes(mode) ? mode : 'inline';
    }

    get opensFromSomething() {
        return this.mode !== 'inline' || !!this.attach;
    }

    get isOpen() {
        return this.opener ? this.opener.isOpen : !this.opensFromSomething;
    }

    // The element the whole picker is in
    get pickerElement() {
        return this.isSlotMode ? this.container : this.root;
    }

    // What to open from: an element, or a selector for one
    findAttached() {
        if (!this.attach) return null;
        if (typeof this.attach !== 'string') return this.attach;
        const found = getDocument().querySelector(this.attach);
        if (!found) {
            // eslint-disable-next-line no-console
            console.warn(`Hueligan: nothing on the page matches attach="${this.attach}"`);
        }
        return found;
    }

    // Anything but inline needs the opener, which is fetched the first time it's used
    setupOpener() {
        this.opener?.dispose();
        this.opener = null;
        const { mode, attach } = this;
        this.pickerElement.hidden = this.opensFromSomething;
        if (!this.opensFromSomething) {
            this.showAreaNow();
            return;
        }

        import('./opener.js')
            .then(({ Opener }) => {
                const changed = this.mode !== mode || this.attach !== attach;
                if (this.disposed || changed || this.opener) return;
                const attached = this.findAttached();
                this.opener = new Opener(this, this.pickerElement, {
                    mode: mode === 'inline' ? 'swatch' : mode,
                    attach: attached,
                });
                if (this.openWhenReady) this.open();
                this.openWhenReady = false;
            })
            .catch((error) => {
                // eslint-disable-next-line no-console
                console.error("Hueligan: couldn't load what opens the picker", error);
                if (this.disposed) return;
                // Better on the page than out of reach
                this.pickerElement.hidden = false;
                this.showAreaNow();
            });
    }

    setMode(mode) {
        const next = this.checkMode(mode);
        if (next === this.mode) return;
        this.mode = next;
        this.setupOpener();
    }

    setAttach(attach) {
        if ((attach || null) === this.attach) return;
        this.attach = attach || null;
        this.setupOpener();
    }

    open() {
        if (this.opener) this.opener.open();
        else this.openWhenReady = this.opensFromSomething;
    }

    close() {
        this.openWhenReady = false;
        this.opener?.close();
    }

    mount() {
        // A closed picker doesn't draw its wheel or fetch its square until it's opened
        this.areaWaits = this.opensFromSomething;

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
                const alphaControl = searchRoot.querySelector('.hueligan-alpha-input');
                const hexaControl = searchRoot.querySelector('.hueligan-hexa-input');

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

        if (this.opensFromSomething) this.setupOpener();
    }

    setupSlottedControls() {
        this.mountArea();

        // Mount input controls
        this.inputsContainer.innerHTML = '';
        this.setupInputsDOM();
        this.setupInputControls();
        this.setupTabSwitching();
    }

    setupDOM() {
        if (!this.container) return;

        const root = this.container.getRootNode();
        injectStyles(root instanceof ShadowRoot ? root : getDocument(), hueliganStyles);

        // Theme selector UI only in Factory mode, never in slot mode
        const themeUI =
            this.showThemeSelector && !this.isSlotMode
                ? `
            <div class="hueligan-theme-selector">
                <button class="hueligan-theme-button" title="Choose theme">🎨</button>
                <div class="hueligan-theme-dropdown">
                    <div class="hueligan-theme-option" data-theme="home-kit">⚽ Home Kit</div>
                    <div class="hueligan-theme-option" data-theme="away-kit">🧣 Away Kit</div>
                    <div class="hueligan-theme-option" data-theme="dark">🌙 Dark</div>
                    <div class="hueligan-theme-option" data-theme="light">☀️ Light</div>
                    <div class="hueligan-theme-option" data-theme="ocean">🌊 Ocean</div>
                    <div class="hueligan-theme-option" data-theme="forest">🌲 Forest</div>
                    <div class="hueligan-theme-option" data-theme="sunset">🌅 Sunset</div>
                    <div class="hueligan-theme-option" data-theme="lavender">💜 Lavender</div>
                </div>
            </div>`
                : '';

        const template = `
            <div class="hueligan-container">
                <div class="hueligan-controls">
                    <div class="hueligan-controls-group"></div>
                    <div class="hueligan-input-controls">
                        <div class="hueligan-input-controls-tab-headers">
                            <button data-tab="rgb">RGB</button>
                            <button data-tab="hsv" class="selected">HSV</button>
                            <button data-tab="hex">HEX</button>
                            ${themeUI}
                        </div>
                        <div class="hueligan-input-controls-tabs">
                            ${this.getInputsTemplate()}
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.container.innerHTML = template;
        this.root = this.container.querySelector('.hueligan-container');
        ThemeManager.mark(this.root, this.theme);
        this.areaContainer = this.root.querySelector('.hueligan-controls-group');
    }

    detectAccessibilityPreferences() {
        if (!this.container) return;

        // High contrast mode
        if (typeof window !== 'undefined' && window.matchMedia) {
            const contrastQuery = window.matchMedia('(prefers-contrast: high)');
            const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

            const applyContrast = (matches) => {
                this.container.classList.toggle('hueligan-high-contrast', !!matches);
            };
            const applyReduced = (matches) => {
                this.container.classList.toggle('hueligan-reduced-motion', !!matches);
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
            <div class="hueligan-input-controls-tab-headers">
                <button data-tab="rgb">RGB</button>
                <button data-tab="hsv" class="selected">HSV</button>
                <button data-tab="hex">HEX</button>
                ${themeUI}
            </div>
            <div class="hueligan-input-controls-tabs">
                ${this.getInputsTemplate()}
            </div>
        `;

        // Make sure the element has the class for styling
        this.inputsContainer.classList.add('hueligan-input-controls');
    }

    getInputsTemplate() {
        return `
            <div class="hueligan-input-controls-tab" data-tab="rgb">
                <div class="hueligan-red-input range-input-control" data-value="0" data-step="1" data-min="0" data-max="255">
                    <div class="range-input-enter-block">
                        <input class="range-input" type="number">
                    </div>
                    <div class="range-input-details-block">
                        <span class="range-input-progress"></span>
                        <span class="range-input-label">R:</span>
                        <span class="range-input-value">0</span>
                    </div>
                </div>
                <div class="hueligan-green-input range-input-control" data-value="0" data-step="1" data-min="0" data-max="255">
                    <div class="range-input-enter-block">
                        <input class="range-input" type="number">
                    </div>
                    <div class="range-input-details-block">
                        <span class="range-input-progress"></span>
                        <span class="range-input-label">G:</span>
                        <span class="range-input-value">0</span>
                    </div>
                </div>
                <div class="hueligan-blue-input range-input-control" data-value="0" data-step="1" data-min="0" data-max="255">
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
            <div class="hueligan-input-controls-tab selected" data-tab="hsv">
                <div class="hueligan-hue-input range-input-control" data-value="0" data-step="1" data-min="0" data-max="360">
                    <div class="range-input-enter-block">
                        <input class="range-input" type="number">
                    </div>
                    <div class="range-input-details-block">
                        <span class="range-input-progress"></span>
                        <span class="range-input-label">H:</span>
                        <span class="range-input-value">0</span>
                    </div>
                </div>
                <div class="hueligan-saturation-input range-input-control" data-value="0" data-step="1" data-min="0" data-max="100">
                    <div class="range-input-enter-block">
                        <input class="range-input" type="number">
                    </div>
                    <div class="range-input-details-block">
                        <span class="range-input-progress"></span>
                        <span class="range-input-label">S:</span>
                        <span class="range-input-value">0</span>
                    </div>
                </div>
                <div class="hueligan-value-input range-input-control" data-value="0" data-step="1" data-min="0" data-max="100">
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
            <div class="hueligan-input-controls-tab" data-tab="hex">
                <div class="hueligan-hex-input text-input-control" data-value="000000" data-is-alphanumeric="true" data-max-length="6">
                    <div class="text-input-enter-block">
                        <input class="text-input" type="text">
                    </div>
                    <div class="text-input-details-block">
                        <span class="text-input-label">HEX</span>
                        <span class="text-input-value">#000000</span>
                    </div>
                </div>
                <div class="hueligan-hexa-input text-input-control${!this.alpha ? ' hueligan-hidden' : ''}" data-value="000000FF" data-is-alphanumeric="true" data-max-length="8">
                    <div class="text-input-enter-block">
                        <input class="text-input" type="text">
                    </div>
                    <div class="text-input-details-block">
                        <span class="text-input-label">HEXA</span>
                        <span class="text-input-value">#000000FF</span>
                    </div>
                </div>
            </div>
            <div class="hueligan-alpha-input range-input-control${!this.alpha ? ' hueligan-hidden' : ''}" data-value="255" data-step="1" data-min="0" data-max="255">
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
        this.mountArea();

        // Setup input controls
        this.setupInputControls();
        this.setupTabSwitching();
    }

    // The wheel's two parts, when that's the area in use
    get wheelControl() {
        return this.area?.wheelControl || null;
    }

    get brightnessControl() {
        return this.area?.brightnessControl || null;
    }

    checkShape(shape) {
        return getArea(shape) || canLoadArea(shape) ? shape : 'wheel';
    }

    showAreaNow() {
        if (!this.areaWaits) return;
        this.areaWaits = false;
        this.mountArea();
    }

    mountArea() {
        if (this.areaWaits) return;
        const shape = this.shape;
        const Area = getArea(shape);
        if (Area) {
            this.showArea(Area);
            return;
        }

        // Whatever is showing stays until the new one is here
        loadArea(shape)
            .then((Loaded) => {
                if (this.disposed || this.shape !== shape) return;
                this.showArea(Loaded);
            })
            .catch((error) => {
                // eslint-disable-next-line no-console
                console.error(`Hueligan: couldn't load the ${shape} picker`, error);
                if (this.disposed || this.shape !== shape || this.area) return;
                this.shape = 'wheel';
                this.mountArea();
            });
    }

    showArea(Area) {
        this.area?.dispose();
        this.area = new Area(this.areaContainer || this.wheelContainer, {
            // Containers of the page's own are made for the wheel, so only it uses both
            wheelContainer: this.wheelContainer,
            brightnessContainer: this.brightnessContainer,
            size: this.getSizeValue(),
            color: this.color,
            alpha: this.alpha,
            debug: this.debug,
            onInput: (change) => {
                this.color = { ...this.color, ...change };
                this.update(true);
                this.triggerInput();
            },
            onCommit: () => this.triggerChange(),
        });
        this.area.setColor(this.color);

        if (this.focusWhenReady) {
            this.focusWhenReady = false;
            this.area.focus();
        }
    }

    setShape(shape) {
        const next = this.checkShape(shape);
        if (next === this.shape) return;
        this.shape = next;
        this.mountArea();
    }

    setupInputControls() {
        const searchRoot = this.inputsContainer || this.container;
        if (!searchRoot) return;

        // RGB inputs
        const redInput = searchRoot.querySelector('.hueligan-red-input');
        if (redInput) {
            this.inputControls.red = new RangeInputControl(redInput, {
                onChange: () => this.handleRGBChange(),
                onInput: () => this.handleRGBInput(),
            });
        }

        const greenInput = searchRoot.querySelector('.hueligan-green-input');
        if (greenInput) {
            this.inputControls.green = new RangeInputControl(greenInput, {
                onChange: () => this.handleRGBChange(),
                onInput: () => this.handleRGBInput(),
            });
        }

        const blueInput = searchRoot.querySelector('.hueligan-blue-input');
        if (blueInput) {
            this.inputControls.blue = new RangeInputControl(blueInput, {
                onChange: () => this.handleRGBChange(),
                onInput: () => this.handleRGBInput(),
            });
        }

        // HSV inputs
        const hueInput = searchRoot.querySelector('.hueligan-hue-input');
        if (hueInput) {
            this.inputControls.hue = new RangeInputControl(hueInput, {
                onChange: () => this.handleHSVChange(),
                onInput: () => this.handleHSVInput(),
            });
        }

        const satInput = searchRoot.querySelector('.hueligan-saturation-input');
        if (satInput) {
            this.inputControls.saturation = new RangeInputControl(satInput, {
                onChange: () => this.handleHSVChange(),
                onInput: () => this.handleHSVInput(),
            });
        }

        const valueInput = searchRoot.querySelector('.hueligan-value-input');
        if (valueInput) {
            this.inputControls.value = new RangeInputControl(valueInput, {
                onChange: () => this.handleHSVChange(),
                onInput: () => this.handleHSVInput(),
            });
        }

        // Hex input
        const hexInput = searchRoot.querySelector('.hueligan-hex-input');
        if (hexInput) {
            this.inputControls.hex = new TextInputControl(hexInput, {
                onChange: () => this.handleHexChange(),
                onInput: (text) => this.handleHexInput(text),
            });
        }

        // HexA input (always initialize, will be hidden if alpha disabled)
        const hexaElement = searchRoot.querySelector('.hueligan-hexa-input');
        if (hexaElement) {
            this.inputControls.hexa = new TextInputControl(hexaElement, {
                onChange: () => this.handleHexaChange(),
                onInput: (text) => this.handleHexaInput(text),
            });
        }

        // Alpha input (always initialize, will be hidden if alpha disabled)
        const alphaElement = searchRoot.querySelector('.hueligan-alpha-input');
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
            '.hueligan-input-controls-tab-headers button[data-tab]'
        );
        const tabs = searchRoot.querySelectorAll('.hueligan-input-controls-tab');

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

        const themeButton = searchRoot.querySelector('.hueligan-theme-button');
        const themeDropdown = searchRoot.querySelector('.hueligan-theme-dropdown');
        const themeOptions = searchRoot.querySelectorAll('.hueligan-theme-option');

        if (!themeButton || !themeDropdown) return;

        // Toggle dropdown
        themeButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.themeDropdownOpen = !this.themeDropdownOpen;
            themeDropdown.style.display = this.themeDropdownOpen ? 'block' : 'none';

            const inputControls = searchRoot.querySelector('.hueligan-input-controls');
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

                    const inputControls = searchRoot.querySelector('.hueligan-input-controls');
                    if (inputControls) {
                        inputControls.classList.remove('theme-dropdown-open');
                    }

                    // Update button icon
                    const themes = {
                        'home-kit': '⚽',
                        'away-kit': '🧣',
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
        this.closeThemeMenu = (e) => {
            if (!e.target.closest('.hueligan-theme-selector')) {
                this.themeDropdownOpen = false;
                if (themeDropdown) {
                    themeDropdown.style.display = 'none';
                }

                const inputControls = searchRoot.querySelector('.hueligan-input-controls');
                if (inputControls) {
                    inputControls.classList.remove('theme-dropdown-open');
                }
            }
        };
        getDocument().addEventListener('click', this.closeThemeMenu);
    }

    // Input handlers
    handleRGBInput() {
        const rgb = ColorUtils.rgbToHsv(
            this.inputControls.red.value,
            this.inputControls.green.value,
            this.inputControls.blue.value
        );
        this.color = { ...rgb, a: this.color.a };
        this.update();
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
        this.update();
        this.triggerInput();
    }

    handleHSVChange() {
        this.handleHSVInput();
        this.triggerChange();
    }

    // While typing, `text` is what's there so far. It's often not a color yet.
    handleHexInput(text) {
        const color = readColor(text);
        if (!color) return;
        this.color = { ...color, a: this.color.a };
        this.update(false); // Leaves the text alone while it's being typed
        this.triggerInput();
    }

    handleHexChange() {
        this.finishTyping(this.inputControls.hex, (text) => this.handleHexInput(text));
    }

    handleHexaInput(text) {
        const color = readColor(text);
        if (!color) return;
        this.color = color;
        this.update(false);
        this.triggerInput();
    }

    handleHexaChange() {
        this.finishTyping(this.inputControls.hexa, (text) => this.handleHexaInput(text));
    }

    finishTyping(control, use) {
        const isColor = readColor(control.value) !== null;
        use(control.value);
        // Shows the color in every field, and puts the old one back if this wasn't a color
        this.updateInputs();
        if (isColor) this.triggerChange();
    }

    handleAlphaInput() {
        if (!this.inputControls.alpha) return;
        this.color.a = this.inputControls.alpha.value / 255;
        this.update();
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
        const container = target?.classList.contains('hueligan-container')
            ? target
            : target?.querySelector('.hueligan-container');
        container?.style.setProperty('--hg-wheel-size', `${this.getSizeValue()}px`);
    }

    setSize(size) {
        this.size = size;

        // Update canvas controls with new size
        const newSizeValue = this.getSizeValue();

        this.applySizeVariable();

        this.area?.setSize(newSizeValue);
    }

    update(updateInputs = true) {
        this.area?.setColor(this.color);
        this.opener?.update();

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
        this.opener?.send('input');
    }

    triggerChange() {
        const data = this._buildEventDetail();
        this.onChange(data);
        this.eventHandlers.change.forEach((handler) => handler(data));
        this.opener?.send('change');
    }

    // For open and close, which have nothing to report but themselves
    emit(event) {
        (event === 'open' ? this.onOpen : this.onClose)();
        this.eventHandlers[event].forEach((handler) => handler());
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
            this.theme = DEFAULT_THEME;
        } else {
            this.theme = theme;
        }
        this.opener?.setTheme(this.theme);

        if (this.isSlotMode) {
            // In Web Component mode, update the host element attribute
            // The Web Component will handle this via attribute change callback
            if (this.container && this.container.host) {
                this.container.host.setAttribute('theme', theme);
            }
        } else {
            // In Factory mode, update the namespaced data attribute
            if (this.root) {
                ThemeManager.mark(this.root, this.theme);
            }
        }
    }

    setFormat(format) {
        this.format = format;
        this.opener?.update();
    }

    setAlpha(alpha) {
        this.alpha = alpha;
        this.area?.setAlpha(alpha);

        // Toggle visibility of alpha controls
        const searchRoot = this.inputsContainer || this.container;
        if (searchRoot) {
            const alphaControl = searchRoot.querySelector('.hueligan-alpha-input');
            const hexaControl = searchRoot.querySelector('.hueligan-hexa-input');

            if (alphaControl) {
                if (alpha) {
                    alphaControl.classList.remove('hueligan-hidden');
                    alphaControl.removeAttribute('aria-hidden');
                    alphaControl.removeAttribute('tabindex');
                } else {
                    alphaControl.classList.add('hueligan-hidden');
                    alphaControl.setAttribute('aria-hidden', 'true');
                    alphaControl.setAttribute('tabindex', '-1');
                }
            }

            if (hexaControl) {
                if (alpha) {
                    hexaControl.classList.remove('hueligan-hidden');
                    hexaControl.removeAttribute('aria-hidden');
                    hexaControl.removeAttribute('tabindex');
                } else {
                    hexaControl.classList.add('hueligan-hidden');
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
        this.opener?.setDisabled(!!disabled);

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

        // Look for the hueligan-container class. If not found, use the target itself
        if (!target.classList.contains('hueligan-container')) {
            target = target.querySelector('.hueligan-container') || target;
        }

        if (disabled) {
            target.classList.add('hueligan-disabled');
        } else {
            target.classList.remove('hueligan-disabled');
        }
        // Keeps the keyboard out too
        target.toggleAttribute('inert', !!disabled);

        // In slot mode, also check for the container element inside shadowRoot
        if (this.isSlotMode && this.container) {
            const hueliganContainer = this.container.querySelector('.hueligan-container');
            if (hueliganContainer) {
                if (disabled) {
                    hueliganContainer.classList.add('hueligan-disabled');
                } else {
                    hueliganContainer.classList.remove('hueligan-disabled');
                }
            }
        }
    }

    focus() {
        if (this.opener) this.opener.focus();
        else this.focusArea();
    }

    focusArea() {
        if (this.area) this.area.focus();
        else this.focusWhenReady = true;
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
        this.disposed = true;
        this.opener?.dispose();
        this.opener = null;
        this.area?.dispose();
        this.area = null;

        if (this.closeThemeMenu) {
            getDocument().removeEventListener('click', this.closeThemeMenu);
            this.closeThemeMenu = null;
        }

        // Dispose input controls
        Object.values(this.inputControls).forEach((control) => {
            if (control && control.dispose) {
                control.dispose();
            }
        });
        this.inputControls = {};

        // Clear event handlers
        this.eventHandlers = { change: [], input: [], open: [], close: [] };

        // Clean up DOM if we created it (Factory mode)
        if (!this.isSlotMode && this.container) {
            this.container.innerHTML = '';
        }
        // In slot mode, clean up slotted containers (but not shadow root itself)
        if (this.isSlotMode) {
            if (this.inputsContainer) this.inputsContainer.innerHTML = '';
        }

        // Clear references
        this.container = null;
        this.areaContainer = null;
        this.wheelContainer = null;
        this.brightnessContainer = null;
        this.inputsContainer = null;
        this.root = null;
    }
}

/**
 * Whicker Color Picker Core Implementation
 * Handles both Factory mode and Web Component slot-aware mode
 * Integrated with runtime theme system and performance optimizations
 */

import { ThemeManager } from './themes/ThemeManager.js';
import { registerDefaultThemes } from './themes/defaultThemes.js';
import { isValidHTMLElement } from './utils/dom-validation.js';
import { injectStyles, baseStyles } from './themes/runtime-styles.js';
import { CanvasWheelControl } from './controls/CanvasWheelControl.js';
import { BrightnessControl } from './controls/BrightnessControl.js';
import { RangeInputControl } from './controls/RangeInputControl.js';
import { TextInputControl } from './controls/TextInputControl.js';

/**
 * Core Whicker Color Picker Implementation
 * Handles both Factory mode and Web Component slot-aware mode
 */
export class WhickerCore {
    constructor(options = {}) {
        // Register default themes if not already done
        if (ThemeManager.getThemeNames().length === 0) {
            registerDefaultThemes();
        }

        // Initialize container references
        this.container = options.container;
        this.wheelContainer = options.wheelContainer;
        this.brightnessContainer = options.brightnessContainer;
        this.inputsContainer = options.inputsContainer;
        this.root = options.root;

        // Determine if we're in slot-aware mode (Web Component mode)
        this.isSlotMode = !!(
            this.wheelContainer ||
            this.brightnessContainer ||
            this.inputsContainer
        );

        // Theme and appearance settings
        this.theme = this.validateTheme(options.theme || 'dark');
        this.size = options.size || 240;
        this.alpha = options.alpha || false;
        this.disabled = options.disabled || false;
        this.format = options.format || 'hex';

        // Color state (HSL as base)
        this.hue = 0;
        this.saturation = 100;
        this.lightness = 50;
        this.alphaValue = 1;

        // Event handlers storage
        this.eventHandlers = {
            change: [],
            input: [],
        };

        // Add external callbacks if provided
        if (options.onChange) this.on('change', options.onChange);
        if (options.onInput) this.on('input', options.onInput);

        // Control instances
        this.wheelControl = null;
        this.brightnessControl = null;
        this.inputControls = {};

        // Accessibility state
        this.a11y = {
            liveRegion: null,
            lastAnnouncement: '',
            announceDelay: null,
        };

        // Initialize the picker
        this.init();

        // Set initial value if provided
        if (options.value) {
            this.setValue(options.value);
        }

        // Apply theme and inject styles
        this.applyTheme();
        this.setupAccessibility();
    }

    /**
     * Validate and normalize theme name
     */
    validateTheme(theme) {
        const availableThemes = ThemeManager.getThemeNames();

        if (!availableThemes.includes(theme)) {
            console.warn(`Theme "${theme}" not found, falling back to "dark"`);
            return availableThemes.includes('dark') ? 'dark' : availableThemes[0] || 'dark';
        }

        return theme;
    }

    /**
     * Apply current theme to the appropriate containers
     */
    applyTheme() {
        try {
            // Apply theme to the main container or root
            const target = this.container || this.root;

            if (target) {
                // If we're in shadow DOM, inject styles directly
                if (target instanceof ShadowRoot) {
                    injectStyles(target, baseStyles);
                    ThemeManager.applyTheme(this.theme, target);
                } else {
                    // For regular DOM, ensure global styles and apply theme attribute
                    injectStyles(document, baseStyles);
                    ThemeManager.applyTheme(this.theme, target);
                }
            }

            // For slot mode, also apply to individual containers
            if (this.isSlotMode) {
                [this.wheelContainer, this.brightnessContainer, this.inputsContainer]
                    .filter(Boolean)
                    .forEach((container) => {
                        try {
                            ThemeManager.applyTheme(this.theme, container);
                        } catch (error) {
                            // Fallback to basic theme attribute
                            container.setAttribute('data-whicker-theme', this.theme);
                        }
                    });
            }
        } catch (error) {
            console.warn('Failed to apply theme:', error);
            // Fallback to basic theme attribute
            const fallbackTarget = this.container || this.root;
            if (fallbackTarget) {
                fallbackTarget.setAttribute('data-whicker-theme', this.theme);
            }
        }
    }

    /**
     * Setup accessibility features
     */
    setupAccessibility() {
        // Create live region for announcements if not in slot mode
        if (!this.isSlotMode) {
            this.a11y.liveRegion = document.createElement('div');
            this.a11y.liveRegion.setAttribute('aria-live', 'polite');
            this.a11y.liveRegion.setAttribute('aria-atomic', 'true');
            this.a11y.liveRegion.className = 'sr-only whicker-live-region';
            this.a11y.liveRegion.style.cssText = `
                position: absolute !important;
                width: 1px !important;
                height: 1px !important;
                padding: 0 !important;
                margin: -1px !important;
                overflow: hidden !important;
                clip: rect(0, 0, 0, 0) !important;
                white-space: nowrap !important;
                border: 0 !important;
            `;
            document.body.appendChild(this.a11y.liveRegion);
        }
    }

    /**
     * Initialize the picker based on mode
     */
    init() {
        if (this.isSlotMode) {
            this.initSlotMode();
        } else {
            this.initFactoryMode();
        }
    }

    /**
     * Initialize Factory mode (create full DOM structure)
     */
    initFactoryMode() {
        if (!isValidHTMLElement(this.container)) {
            throw new Error('Valid HTMLElement container is required for factory mode');
        }

        // Create the main structure
        this.container.innerHTML = this.getContainerHTML();

        // Get references to containers
        this.wheelContainer = this.container.querySelector('.whicker-wheel-container');
        this.brightnessContainer = this.container.querySelector('.whicker-brightness-container');
        this.inputsContainer = this.container.querySelector('.whicker-inputs-container');

        this.initControls();
    }

    /**
     * Initialize Slot mode (use existing containers)
     */
    initSlotMode() {
        // Validate slot containers
        if (this.wheelContainer && !isValidHTMLElement(this.wheelContainer)) {
            throw new Error('wheelContainer must be a valid HTMLElement');
        }
        if (this.brightnessContainer && !isValidHTMLElement(this.brightnessContainer)) {
            throw new Error('brightnessContainer must be a valid HTMLElement');
        }
        if (this.inputsContainer && !isValidHTMLElement(this.inputsContainer)) {
            throw new Error('inputsContainer must be a valid HTMLElement');
        }

        // Initialize individual slot content
        if (this.wheelContainer) {
            this.wheelContainer.innerHTML = this.getWheelHTML();
        }
        if (this.brightnessContainer) {
            this.brightnessContainer.innerHTML = this.getBrightnessHTML();
        }
        if (this.inputsContainer) {
            this.inputsContainer.innerHTML = this.getInputsHTML();
        }

        this.initControls();
    }

    /**
     * Initialize all control instances
     */
    initControls() {
        // Initialize wheel control
        if (this.wheelContainer) {
            const canvas = this.wheelContainer.querySelector('.wheel-canvas');
            if (canvas) {
                this.wheelControl = new CanvasWheelControl(canvas, {
                    size: this.size,
                    onChange: (h, s) => this.updateFromWheel(h, s),
                    onInput: (h, s) => this.updateFromWheel(h, s, true),
                });
            }
        }

        // Initialize brightness control
        if (this.brightnessContainer) {
            const canvas = this.brightnessContainer.querySelector('.brightness-canvas');
            if (canvas) {
                this.brightnessControl = new BrightnessControl(canvas, {
                    size: this.size,
                    onChange: (l) => this.updateBrightness(l),
                    onInput: (l) => this.updateBrightness(l, true),
                });
            }
        }

        // Initialize input controls
        this.initInputControls();
    }

    /**
     * Initialize input controls (sliders and text inputs)
     */
    initInputControls() {
        if (!this.inputsContainer) return;

        // Range inputs
        const rangeInputs = this.inputsContainer.querySelectorAll('.range-input-control');
        rangeInputs.forEach((input) => {
            const type = input.classList.contains('whicker-hue-input')
                ? 'hue'
                : input.classList.contains('whicker-saturation-input')
                  ? 'saturation'
                  : input.classList.contains('whicker-lightness-input')
                    ? 'lightness'
                    : input.classList.contains('whicker-red-input')
                      ? 'red'
                      : input.classList.contains('whicker-green-input')
                        ? 'green'
                        : input.classList.contains('whicker-blue-input')
                          ? 'blue'
                          : input.classList.contains('whicker-alpha-input')
                            ? 'alpha'
                            : null;

            if (type) {
                this.inputControls[type] = new RangeInputControl(input, {
                    onChange: (value) => this.updateFromInput(type, value),
                    onInput: (value) => this.updateFromInput(type, value, true),
                });
            }
        });

        // Text inputs
        const textInputs = this.inputsContainer.querySelectorAll('.text-input-control');
        textInputs.forEach((input) => {
            const type = input.classList.contains('whicker-hex-input') ? 'hex' : null;

            if (type) {
                this.inputControls[type] = new TextInputControl(input, {
                    onChange: (value) => this.updateFromTextInput(type, value),
                    onInput: (value) => this.updateFromTextInput(type, value, true),
                });
            }
        });
    }

    /**
     * HTML generation methods
     */
    getContainerHTML() {
        return `
            <div class="whicker-container" data-whicker-theme="${this.theme}">
                ${this.getWheelHTML()}
                ${this.getBrightnessHTML()}
                ${this.getInputsHTML()}
            </div>
        `;
    }

    getWheelHTML() {
        return `
            <div class="whicker-wheel-container">
                <canvas class="wheel-canvas" tabindex="0" role="slider"
                        aria-label="Color wheel" width="240" height="240"></canvas>
            </div>
        `;
    }

    getBrightnessHTML() {
        return `
            <div class="whicker-brightness-container">
                <canvas class="brightness-canvas" tabindex="0" role="slider"
                        aria-label="Brightness" width="240" height="24"></canvas>
            </div>
        `;
    }

    getInputsHTML() {
        return `
            <div class="whicker-inputs-container">
                <div class="whicker-input-controls">
                    ${this.getTabsHTML()}
                    ${this.getInputTabsHTML()}
                    ${this.getHexInputHTML()}
                </div>
            </div>
        `;
    }

    getTabsHTML() {
        return `
            <div class="whicker-input-controls-tabs">
                <div class="whicker-input-controls-tab selected" data-tab="hsv">HSL</div>
                <div class="whicker-input-controls-tab" data-tab="rgb">RGB</div>
            </div>
        `;
    }

    getInputTabsHTML() {
        return `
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
                <div class="whicker-saturation-input range-input-control" data-value="100" data-step="1" data-min="0" data-max="100">
                    <div class="range-input-enter-block">
                        <input class="range-input" type="number">
                    </div>
                    <div class="range-input-details-block">
                        <span class="range-input-progress"></span>
                        <span class="range-input-label">S:</span>
                        <span class="range-input-value">100</span>
                    </div>
                </div>
                <div class="whicker-lightness-input range-input-control" data-value="50" data-step="1" data-min="0" data-max="100">
                    <div class="range-input-enter-block">
                        <input class="range-input" type="number">
                    </div>
                    <div class="range-input-details-block">
                        <span class="range-input-progress"></span>
                        <span class="range-input-label">L:</span>
                        <span class="range-input-value">50</span>
                    </div>
                </div>
            </div>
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
        `;
    }

    getHexInputHTML() {
        return `
            <div class="whicker-hex-input text-input-control" data-is-alphanumeric="true" data-max-length="7">
                <div class="text-input-enter-block">
                    <input class="text-input" type="text">
                </div>
                <div class="text-input-details-block">
                    <span class="text-input-label">HEX:</span>
                    <span class="text-input-value">#000000</span>
                </div>
            </div>
        `;
    }

    /**
     * Color update methods
     */
    updateFromWheel(hue, saturation, isInput = false) {
        this.hue = hue;
        this.saturation = saturation;
        this.updateAllControls();

        if (isInput) {
            this.emitInput();
        } else {
            this.emitChange();
        }
    }

    updateBrightness(brightness, isInput = false) {
        this.lightness = brightness;
        this.updateAllControls();

        if (isInput) {
            this.emitInput();
        } else {
            this.emitChange();
        }
    }

    updateFromInput(type, value, isInput = false) {
        switch (type) {
            case 'hue':
                this.hue = value;
                break;
            case 'saturation':
                this.saturation = value;
                break;
            case 'lightness':
                this.lightness = value;
                break;
            case 'red':
            case 'green':
            case 'blue':
                this.updateFromRGB(type, value);
                break;
            case 'alpha':
                this.alphaValue = value / 100;
                break;
        }

        this.updateAllControls();

        if (isInput) {
            this.emitInput();
        } else {
            this.emitChange();
        }
    }

    updateFromTextInput(type, value, isInput = false) {
        if (type === 'hex') {
            this.setValueFromHex(value);
        }

        this.updateAllControls();

        if (isInput) {
            this.emitInput();
        } else {
            this.emitChange();
        }
    }

    updateFromRGB(component, value) {
        const rgb = this.getRGB();
        const index = component === 'red' ? 0 : component === 'green' ? 1 : 2;
        rgb[index] = value;

        const hsl = this.rgbToHsl(rgb[0], rgb[1], rgb[2]);
        this.hue = hsl[0];
        this.saturation = hsl[1];
        this.lightness = hsl[2];
    }

    updateAllControls() {
        // Update wheel control
        if (this.wheelControl) {
            this.wheelControl.setValue(this.hue, this.saturation);
        }

        // Update brightness control
        if (this.brightnessControl) {
            this.brightnessControl.setValue(this.lightness, this.hue, this.saturation);
        }

        // Update input controls
        this.updateInputControlValues();
    }

    updateInputControlValues() {
        const hsl = [this.hue, this.saturation, this.lightness];
        const rgb = this.getRGB();

        // HSL inputs
        if (this.inputControls.hue) this.inputControls.hue.setValue(hsl[0]);
        if (this.inputControls.saturation) this.inputControls.saturation.setValue(hsl[1]);
        if (this.inputControls.lightness) this.inputControls.lightness.setValue(hsl[2]);

        // RGB inputs
        if (this.inputControls.red) this.inputControls.red.setValue(rgb[0]);
        if (this.inputControls.green) this.inputControls.green.setValue(rgb[1]);
        if (this.inputControls.blue) this.inputControls.blue.setValue(rgb[2]);

        // Alpha input
        if (this.inputControls.alpha) this.inputControls.alpha.setValue(this.alphaValue * 100);

        // Hex input
        if (this.inputControls.hex) this.inputControls.hex.setValue(this.getHex());
    }

    /**
     * Public API methods
     */
    getValue() {
        return {
            hue: this.hue,
            saturation: this.saturation,
            lightness: this.lightness,
            alpha: this.alphaValue,
            hex: this.getHex(),
            rgb: this.getRGB(),
            hsl: this.getHSL(),
            hsv: this.getHSV(),
            value: this.getValueInFormat(),
            format: this.format,
            theme: this.theme,
        };
    }

    setValue(value) {
        if (typeof value === 'string') {
            if (value.startsWith('#')) {
                this.setValueFromHex(value);
            } else if (value.startsWith('rgb')) {
                this.setValueFromRgbString(value);
            } else if (value.startsWith('hsl')) {
                this.setValueFromHslString(value);
            }
        }
        this.updateAllControls();
        this.announce(`Color set to ${this.getValueInFormat()}`);
    }

    setValueFromHex(hex) {
        const rgb = this.hexToRgb(hex);
        if (rgb) {
            const hsl = this.rgbToHsl(rgb[0], rgb[1], rgb[2]);
            this.hue = hsl[0];
            this.saturation = hsl[1];
            this.lightness = hsl[2];
        }
    }

    setValueFromRgbString(rgbString) {
        const matches = rgbString.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (matches) {
            const rgb = [parseInt(matches[1]), parseInt(matches[2]), parseInt(matches[3])];
            const hsl = this.rgbToHsl(rgb[0], rgb[1], rgb[2]);
            this.hue = hsl[0];
            this.saturation = hsl[1];
            this.lightness = hsl[2];
        }
    }

    setValueFromHslString(hslString) {
        const matches = hslString.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
        if (matches) {
            this.hue = parseInt(matches[1]);
            this.saturation = parseInt(matches[2]);
            this.lightness = parseInt(matches[3]);
        }
    }

    setTheme(theme) {
        const newTheme = this.validateTheme(theme);

        if (newTheme !== this.theme) {
            this.theme = newTheme;
            this.applyTheme();
            this.emitChange();
            this.announce(`Theme changed to ${newTheme}`);
        }
    }

    getTheme() {
        return this.theme;
    }

    setFormat(format) {
        const validFormats = ['hex', 'rgb', 'hsl', 'hsv'];
        if (validFormats.includes(format)) {
            this.format = format;
            this.emitChange();
        }
    }

    getFormat() {
        return this.format;
    }

    setSize(size) {
        if (this.size !== size) {
            this.size = size;
            if (this.wheelControl) this.wheelControl.setSize(size);
            if (this.brightnessControl) this.brightnessControl.setSize(size);
        }
    }

    getSize() {
        return this.size;
    }

    setAlpha(alpha) {
        this.alpha = Boolean(alpha);
        // Update UI to show/hide alpha controls
        if (this.inputsContainer) {
            const alphaControls = this.inputsContainer.querySelectorAll('.whicker-alpha-input');
            alphaControls.forEach((control) => {
                control.style.display = this.alpha ? 'block' : 'none';
            });
        }
    }

    getAlpha() {
        return this.alpha;
    }

    setDisabled(disabled) {
        this.disabled = Boolean(disabled);

        const target = this.isSlotMode ? this.container || this.root : this.container;

        if (!target) return;

        // Ensure target is a valid element
        if (!isValidHTMLElement(target)) return;

        // Look for the whicker-container class
        let whickerContainer = target.classList.contains('whicker-container')
            ? target
            : target.querySelector('.whicker-container');

        if (!whickerContainer) whickerContainer = target;

        if (disabled) {
            whickerContainer.classList.add('whicker-disabled');
            whickerContainer.setAttribute('aria-disabled', 'true');
        } else {
            whickerContainer.classList.remove('whicker-disabled');
            whickerContainer.removeAttribute('aria-disabled');
        }
    }

    getDisabled() {
        return this.disabled;
    }

    focus() {
        const wheelCanvas =
            this.wheelContainer?.querySelector('.wheel-canvas') ||
            this.container?.querySelector('.wheel-canvas');
        if (wheelCanvas) {
            wheelCanvas.focus();
            this.announce('Color picker focused. Use arrow keys to adjust color.');
        }
    }

    /**
     * Color conversion methods
     */
    getHex() {
        const rgb = this.getRGB();
        return (
            '#' +
            rgb
                .map((c) => {
                    const hex = Math.round(c).toString(16);
                    return hex.length === 1 ? '0' + hex : hex;
                })
                .join('')
                .toUpperCase()
        );
    }

    getRGB() {
        return this.hslToRgb(this.hue, this.saturation, this.lightness);
    }

    getHSL() {
        return [Math.round(this.hue), Math.round(this.saturation), Math.round(this.lightness)];
    }

    getHSV() {
        return this.hslToHsv(this.hue, this.saturation, this.lightness);
    }

    getValueInFormat() {
        switch (this.format) {
            case 'rgb':
                const rgb = this.getRGB();
                return this.alpha && this.alphaValue < 1
                    ? `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${this.alphaValue.toFixed(2)})`
                    : `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
            case 'hsl':
                const hsl = this.getHSL();
                return this.alpha && this.alphaValue < 1
                    ? `hsla(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%, ${this.alphaValue.toFixed(2)})`
                    : `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)`;
            case 'hsv':
                const hsv = this.getHSV();
                return `hsv(${hsv[0]}, ${hsv[1]}%, ${hsv[2]}%)`;
            default:
                return this.getHex();
        }
    }

    /**
     * Color space conversion utilities
     */
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result
            ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
            : null;
    }

    rgbToHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h,
            s,
            l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

            switch (max) {
                case r:
                    h = (g - b) / d + (g < b ? 6 : 0);
                    break;
                case g:
                    h = (b - r) / d + 2;
                    break;
                case b:
                    h = (r - g) / d + 4;
                    break;
            }
            h /= 6;
        }

        return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
    }

    hslToRgb(h, s, l) {
        h = ((h % 360) + 360) % 360;
        s /= 100;
        l /= 100;

        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;

        let r, g, b;

        if (0 <= h && h < 60) {
            r = c;
            g = x;
            b = 0;
        } else if (60 <= h && h < 120) {
            r = x;
            g = c;
            b = 0;
        } else if (120 <= h && h < 180) {
            r = 0;
            g = c;
            b = x;
        } else if (180 <= h && h < 240) {
            r = 0;
            g = x;
            b = c;
        } else if (240 <= h && h < 300) {
            r = x;
            g = 0;
            b = c;
        } else if (300 <= h && h < 360) {
            r = c;
            g = 0;
            b = x;
        }

        return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
    }

    hslToHsv(h, s, l) {
        s /= 100;
        l /= 100;

        const v = l + s * Math.min(l, 1 - l);
        const sNew = v === 0 ? 0 : 2 * (1 - l / v);

        return [Math.round(h), Math.round(sNew * 100), Math.round(v * 100)];
    }

    /**
     * Theme management methods
     */
    getAvailableThemes() {
        return ThemeManager.getThemeNames();
    }

    registerTheme(name, config) {
        try {
            ThemeManager.register(name, config);
            return true;
        } catch (error) {
            console.error('Failed to register theme:', error);
            return false;
        }
    }

    exportTheme() {
        try {
            return ThemeManager.export(this.theme);
        } catch (error) {
            console.error('Failed to export theme:', error);
            return null;
        }
    }

    importTheme(jsonString) {
        try {
            const themeName = ThemeManager.import(jsonString);
            this.setTheme(themeName);
            return themeName;
        } catch (error) {
            console.error('Failed to import theme:', error);
            return null;
        }
    }

    /**
     * Event handling
     */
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

    emitChange() {
        const data = this.getValue();
        this.eventHandlers.change.forEach((handler) => {
            try {
                handler(data);
            } catch (error) {
                console.error('Error in change handler:', error);
            }
        });
    }

    emitInput() {
        const data = this.getValue();
        this.eventHandlers.input.forEach((handler) => {
            try {
                handler(data);
            } catch (error) {
                console.error('Error in input handler:', error);
            }
        });
    }

    /**
     * Accessibility announcements
     */
    announce(message, level = 'polite') {
        if (this.a11y.announceDelay) {
            clearTimeout(this.a11y.announceDelay);
        }

        // Avoid duplicate announcements
        if (message === this.a11y.lastAnnouncement) {
            return;
        }

        this.a11y.lastAnnouncement = message;

        // Debounce announcements
        this.a11y.announceDelay = setTimeout(
            () => {
                if (this.a11y.liveRegion && document.body.contains(this.a11y.liveRegion)) {
                    this.a11y.liveRegion.setAttribute('aria-live', level);
                    this.a11y.liveRegion.textContent = message;

                    // Clear after announcement
                    setTimeout(() => {
                        if (this.a11y.liveRegion) {
                            this.a11y.liveRegion.textContent = '';
                        }
                    }, 100);
                }
            },
            level === 'assertive' ? 0 : 150
        );
    }

    /**
     * Cleanup and disposal
     */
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

        // Clear accessibility features
        if (this.a11y.announceDelay) {
            clearTimeout(this.a11y.announceDelay);
        }

        if (this.a11y.liveRegion && document.body.contains(this.a11y.liveRegion)) {
            document.body.removeChild(this.a11y.liveRegion);
        }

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

// Export as both named and default export for compatibility
export { WhickerCore as default, WhickerCore };

/**
 * Accessibility Enhancements for Whicker Color Picker
 * Includes high contrast mode, reduced motion support, live regions, and enhanced keyboard navigation
 */

/**
 * Accessibility utility functions
 */
export class AccessibilityUtils {
    /**
     * Check if user prefers reduced motion
     */
    static prefersReducedMotion() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    /**
     * Check if user prefers high contrast
     */
    static prefersHighContrast() {
        return (
            window.matchMedia('(prefers-contrast: high)').matches ||
            window.matchMedia('(prefers-contrast: more)').matches
        );
    }

    /**
     * Check if user prefers dark theme
     */
    static prefersDarkTheme() {
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    /**
     * Create live region for announcements
     */
    static createLiveRegion(level = 'polite') {
        const region = document.createElement('div');
        region.setAttribute('aria-live', level);
        region.setAttribute('aria-atomic', 'true');
        region.className = 'sr-only whicker-live-region';
        region.style.cssText = `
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
        document.body.appendChild(region);
        return region;
    }

    /**
     * Announce to screen readers
     */
    static announce(message, level = 'polite') {
        const region = this.createLiveRegion(level);
        region.textContent = message;

        // Clean up after announcement
        setTimeout(() => {
            if (document.body.contains(region)) {
                document.body.removeChild(region);
            }
        }, 1000);
    }

    /**
     * Get color contrast ratio
     */
    static getContrastRatio(color1, color2) {
        const getLuminance = (r, g, b) => {
            const [rs, gs, bs] = [r, g, b].map((c) => {
                c = c / 255;
                return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
        };

        const l1 = getLuminance(...color1);
        const l2 = getLuminance(...color2);

        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    /**
     * Check if color meets WCAG contrast requirements
     */
    static meetsWCAGContrast(foreground, background, level = 'AA', size = 'normal') {
        const ratio = this.getContrastRatio(foreground, background);
        const minRatio =
            level === 'AAA' ? (size === 'large' ? 4.5 : 7) : size === 'large' ? 3 : 4.5;
        return ratio >= minRatio;
    }
}

/**
 * Enhanced Core with Accessibility Features
 */
export class AccessibleWhickerCore {
    constructor(_options = {}) {
        // Initialize accessibility state
        this.a11y = {
            liveRegion: null,
            highContrast: AccessibilityUtils.prefersHighContrast(),
            reducedMotion: AccessibilityUtils.prefersReducedMotion(),
            lastAnnouncement: '',
            announceDelay: null,
        };

        // Setup accessibility features
        this.setupAccessibility();

        // Monitor preference changes
        this.setupPreferenceMonitoring();

        // Call original constructor logic
        // ... (original WhickerCore constructor logic)
    }

    setupAccessibility() {
        // Create persistent live region for this instance
        this.a11y.liveRegion = AccessibilityUtils.createLiveRegion('polite');

        // Apply high contrast styles if needed
        if (this.a11y.highContrast) {
            this.enableHighContrastMode();
        }

        // Apply reduced motion if needed
        if (this.a11y.reducedMotion) {
            this.enableReducedMotionMode();
        }
    }

    setupPreferenceMonitoring() {
        // Monitor high contrast preference
        const highContrastQuery = window.matchMedia('(prefers-contrast: high)');
        const contrastMoreQuery = window.matchMedia('(prefers-contrast: more)');

        const updateHighContrast = () => {
            const prefersHigh = highContrastQuery.matches || contrastMoreQuery.matches;
            if (prefersHigh !== this.a11y.highContrast) {
                this.a11y.highContrast = prefersHigh;
                prefersHigh ? this.enableHighContrastMode() : this.disableHighContrastMode();
            }
        };

        highContrastQuery.addEventListener('change', updateHighContrast);
        contrastMoreQuery.addEventListener('change', updateHighContrast);

        // Monitor reduced motion preference
        const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        const updateMotion = () => {
            const prefersReduced = motionQuery.matches;
            if (prefersReduced !== this.a11y.reducedMotion) {
                this.a11y.reducedMotion = prefersReduced;
                prefersReduced ? this.enableReducedMotionMode() : this.disableReducedMotionMode();
            }
        };

        motionQuery.addEventListener('change', updateMotion);

        // Store cleanup references
        this.a11y.cleanup = () => {
            highContrastQuery.removeEventListener('change', updateHighContrast);
            contrastMoreQuery.removeEventListener('change', updateHighContrast);
            motionQuery.removeEventListener('change', updateMotion);
        };
    }

    enableHighContrastMode() {
        const container = this.container || this.root;
        if (container) {
            container.classList.add('whicker-high-contrast');
            container.setAttribute('data-high-contrast', 'true');
        }

        // Update theme to high contrast variant if available
        if (this.theme && !this.theme.includes('high-contrast')) {
            const highContrastTheme = `${this.theme}-high-contrast`;
            if (this.getAvailableThemes?.().includes(highContrastTheme)) {
                this.setTheme(highContrastTheme);
            }
        }

        this.announce('High contrast mode enabled');
    }

    disableHighContrastMode() {
        const container = this.container || this.root;
        if (container) {
            container.classList.remove('whicker-high-contrast');
            container.removeAttribute('data-high-contrast');
        }

        // Revert theme if it was a high contrast variant
        if (this.theme && this.theme.includes('high-contrast')) {
            const normalTheme = this.theme.replace('-high-contrast', '');
            if (this.getAvailableThemes?.().includes(normalTheme)) {
                this.setTheme(normalTheme);
            }
        }

        this.announce('High contrast mode disabled');
    }

    enableReducedMotionMode() {
        const container = this.container || this.root;
        if (container) {
            container.classList.add('whicker-reduced-motion');
            container.setAttribute('data-reduced-motion', 'true');
        }

        // Disable animations in controls
        if (this.wheelControl?.enableReducedMotion) {
            this.wheelControl.enableReducedMotion();
        }
        if (this.brightnessControl?.enableReducedMotion) {
            this.brightnessControl.enableReducedMotion();
        }

        this.announce('Reduced motion mode enabled');
    }

    disableReducedMotionMode() {
        const container = this.container || this.root;
        if (container) {
            container.classList.remove('whicker-reduced-motion');
            container.removeAttribute('data-reduced-motion');
        }

        // Re-enable animations in controls
        if (this.wheelControl?.disableReducedMotion) {
            this.wheelControl.disableReducedMotion();
        }
        if (this.brightnessControl?.disableReducedMotion) {
            this.brightnessControl.disableReducedMotion();
        }

        this.announce('Reduced motion mode disabled');
    }

    /**
     * Announce color changes to screen readers
     */
    announceColorChange(immediate = false) {
        const colorData = this.getColorData();
        const { hex, rgb, hsl, format } = colorData;

        let message = '';
        switch (format) {
            case 'hex':
                message = `Color changed to ${hex}`;
                break;
            case 'rgb':
                message = `Color changed to RGB ${rgb[0]}, ${rgb[1]}, ${rgb[2]}`;
                if (this.alpha && colorData.alpha < 1) {
                    message += `, alpha ${Math.round(colorData.alpha * 100)}%`;
                }
                break;
            case 'hsl':
                message = `Color changed to HSL ${hsl[0]}°, ${hsl[1]}%, ${hsl[2]}%`;
                if (this.alpha && colorData.alpha < 1) {
                    message += `, alpha ${Math.round(colorData.alpha * 100)}%`;
                }
                break;
            default:
                message = `Color changed to ${colorData.value}`;
        }

        // Add contrast information if available
        const bgColor = this.getBackgroundColor();
        if (bgColor) {
            const contrast = AccessibilityUtils.getContrastRatio(rgb, bgColor);
            const meetsWCAG = AccessibilityUtils.meetsWCAGContrast(rgb, bgColor);
            message += `, contrast ratio ${contrast.toFixed(1)}`;
            if (!meetsWCAG) {
                message += ' (may not meet accessibility guidelines)';
            }
        }

        this.announce(message, immediate ? 'assertive' : 'polite');
    }

    /**
     * Enhanced setValue with accessibility announcements
     */
    setValue(value) {
        const oldValue = this.getValue();

        // Call original setValue logic
        super.setValue?.(value);

        // Announce change if value actually changed
        if (this.getValue() !== oldValue) {
            this.announceColorChange();
        }
    }

    /**
     * Announce using the instance's live region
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

        // Debounce announcements to avoid overwhelming screen readers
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
     * Enhanced focus management
     */
    focus() {
        const wheelCanvas =
            this.wheelContainer?.querySelector('.wheel-canvas') ||
            this.container?.querySelector('.wheel-canvas');

        if (wheelCanvas) {
            wheelCanvas.focus();
            this.announce(
                'Color picker focused. Use arrow keys to adjust color, tab to navigate controls.'
            );
        }
    }

    /**
     * Get background color for contrast calculation
     */
    getBackgroundColor() {
        const container = this.container || this.root;
        if (!container) return null;

        const styles = window.getComputedStyle(container);
        const bgColor = styles.backgroundColor;

        if (bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent') {
            // Parse RGB values from computed style
            const matches = bgColor.match(/\\d+/g);
            if (matches && matches.length >= 3) {
                return matches.slice(0, 3).map(Number);
            }
        }

        return null;
    }

    /**
     * Enhanced cleanup
     */
    dispose() {
        // Cleanup accessibility features
        if (this.a11y.cleanup) {
            this.a11y.cleanup();
        }

        if (this.a11y.announceDelay) {
            clearTimeout(this.a11y.announceDelay);
        }

        if (this.a11y.liveRegion && document.body.contains(this.a11y.liveRegion)) {
            document.body.removeChild(this.a11y.liveRegion);
        }

        // Call original dispose logic
        super.dispose?.();
    }
}

/**
 * Accessibility CSS enhancements
 */
export const accessibilityStyles = `
/* High contrast mode styles */
.whicker-high-contrast {
    --wh-border: #000000 !important;
    --wh-text: #000000 !important;
    --wh-bg: #ffffff !important;
    --wh-surface: #ffffff !important;
    --wh-focus-ring: #0066cc !important;
}

@media (prefers-color-scheme: dark) {
    .whicker-high-contrast {
        --wh-border: #ffffff !important;
        --wh-text: #ffffff !important;
        --wh-bg: #000000 !important;
        --wh-surface: #000000 !important;
        --wh-focus-ring: #66aaff !important;
    }
}

/* Reduced motion styles */
.whicker-reduced-motion * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
}

/* Enhanced focus styles */
.whicker-container :focus-visible {
    outline: 3px solid var(--wh-focus-ring);
    outline-offset: 2px;
    border-radius: 3px;
}

/* High contrast focus enhancement */
.whicker-high-contrast :focus-visible {
    outline-width: 4px;
    outline-style: solid;
    outline-color: var(--wh-focus-ring);
    box-shadow: 0 0 0 2px var(--wh-bg), 0 0 0 6px var(--wh-focus-ring);
}

/* Keyboard navigation hints */
.whicker-container[data-keyboard-user] .wheel-canvas:focus::after {
    content: "Use arrow keys to adjust";
    position: absolute;
    bottom: -25px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--wh-surface-raised);
    color: var(--wh-text);
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    pointer-events: none;
    z-index: 1000;
}

/* Screen reader only content */
.sr-only {
    position: absolute !important;
    width: 1px !important;
    height: 1px !important;
    padding: 0 !important;
    margin: -1px !important;
    overflow: hidden !important;
    clip: rect(0, 0, 0, 0) !important;
    white-space: nowrap !important;
    border: 0 !important;
}
`;

export { AccessibilityUtils, AccessibleWhickerCore };

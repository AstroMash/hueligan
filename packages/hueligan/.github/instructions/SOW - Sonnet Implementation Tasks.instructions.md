# Statement of Work: Whicker Launch Preparation

## Overview
This document outlines specific implementation tasks to prepare the Whicker color picker library for production launch. Each task includes clear acceptance criteria and implementation details.

## Prerequisites (DONE)
The pre-SOW.md (file has been deleted) tasks must be completed first, providing:
- Simplified project structure
- Build configuration
- Architectural decisions for themes and frameworks

---

## Task 1: Code Cleanup & Quality ⚡ IMMEDIATE
**Priority: Critical | Estimated Time: 1.5 hours**

### 1.1 Remove Console Statements
**Files to modify:**
- `src/element.js` - Line 37: Remove `console.log('shadowRoot', this.shadowRoot);`
- `src/index.js` - Remove all console.log statements in auto-registration
- `src/core.js` - Audit for any debug console statements
- Search entire codebase for `console.` and remove/replace with proper logging

### 1.2 Remove Legacy Comments
**Action:** Search for and remove:
- Comments containing "old library"
- Commented-out code blocks
- TODO comments that are complete
- Redundant obvious comments like `// Create wrapper container`

### 1.3 Standardize Code Style
**Actions:**
- Ensure consistent indentation (4 spaces)
- Use consistent quote style (single quotes)
- Add missing semicolons
- Format with Prettier using this config:
  ```json
  {
    "singleQuote": true,
    "tabWidth": 4,
    "semi": true,
    "trailingComma": "es5"
  }
  ```

### Acceptance Criteria
- [ ] Zero console.log statements in production code
- [ ] No references to "old library"
- [ ] Consistent code formatting throughout

---

## Task 2: Simplify Attribute Management ⚡ IMMEDIATE
**Priority: High | Estimated Time: 1.5 hours**

### 2.1 Refactor Repetitive Getters/Setters
**File: src/element.js**

Create a utility function to reduce repetition:
```javascript
// Add at top of element.js
const ATTRIBUTE_MAP = {
    theme: { default: 'dark', type: 'string' },
    format: { default: 'hex', type: 'string' },
    size: { default: 240, type: 'number' },
    alpha: { default: false, type: 'boolean' },
    disabled: { default: false, type: 'boolean' }
};

// Generate methods dynamically
Object.entries(ATTRIBUTE_MAP).forEach(([attr, config]) => {
    const methodName = attr.charAt(0).toUpperCase() + attr.slice(1);
    
    // Getter
    Object.defineProperty(WhickerElement.prototype, `get${methodName}`, {
        value: function() {
            if (config.type === 'boolean') {
                return this.hasAttribute(attr);
            }
            const val = this.getAttribute(attr);
            if (config.type === 'number') {
                return parseInt(val) || config.default;
            }
            return val || config.default;
        }
    });
    
    // Setter
    Object.defineProperty(WhickerElement.prototype, `set${methodName}`, {
        value: function(value) {
            if (config.type === 'boolean') {
                if (value) {
                    this.setAttribute(attr, '');
                } else {
                    this.removeAttribute(attr);
                }
            } else {
                this.setAttribute(attr, value);
            }
            if (this._whicker) {
                this._whicker[`set${methodName}`](value);
            }
        }
    });
});
```

### 2.2 Optimize attributeChangedCallback
Simplify the callback to use the same mapping:
```javascript
attributeChangedCallback(name, oldValue, newValue) {
    if (!this._whicker || oldValue === newValue) return;
    
    const config = ATTRIBUTE_MAP[name];
    if (!config) return;
    
    let value = newValue;
    if (config.type === 'boolean') {
        value = newValue !== null;
    } else if (config.type === 'number') {
        value = parseInt(newValue) || config.default;
    }
    
    const methodName = `set${name.charAt(0).toUpperCase() + name.slice(1)}`;
    this._whicker[methodName](value);
}
```

### Acceptance Criteria
- [ ] No duplicate getter/setter code
- [ ] Consistent attribute handling
- [ ] All attributes properly synchronized

---

## Task 3: Implement Runtime Theme System ⚡ IMMEDIATE
**Priority: Critical | Estimated Time: 2 hours**

### 3.1 Create ThemeManager Class
**New file: src/themes/ThemeManager.js**

```javascript
/**
 * Runtime theme management for Whicker
 * @class ThemeManager
 */
export class ThemeManager {
    static themes = new Map();
    static styleElements = new Map();
    
    /**
     * Register a new theme
     * @param {string} name - Theme name
     * @param {Object} config - Theme configuration object
     */
    static registerTheme(name, config) {
        this.themes.set(name, config);
        this.updateThemeStyles(name, config);
    }
    
    /**
     * Update or create theme styles
     * @private
     */
    static updateThemeStyles(name, config) {
        // Remove existing style if present
        if (this.styleElements.has(name)) {
            this.styleElements.get(name).remove();
        }
        
        // Create CSS from config
        const css = this.generateThemeCSS(name, config);
        
        // Inject styles
        const style = document.createElement('style');
        style.textContent = css;
        style.dataset.whickerTheme = name;
        document.head.appendChild(style);
        this.styleElements.set(name, style);
    }
    
    /**
     * Generate CSS from theme config
     * @private
     */
    static generateThemeCSS(name, config) {
        const rules = Object.entries(config)
            .map(([key, value]) => `    --wh-${key}: ${value};`)
            .join('\n');
        
        return `[data-whicker-theme="${name}"] {\n${rules}\n}`;
    }
    
    /**
     * Export theme as JSON
     */
    static exportTheme(name) {
        const theme = this.themes.get(name);
        if (!theme) throw new Error(`Theme "${name}" not found`);
        return JSON.stringify({ name, …theme }, null, 2);
    }
    
    /**
     * Import theme from JSON
     */
    static importTheme(json) {
        const { name, …config } = JSON.parse(json);
        this.registerTheme(name, config);
        return name;
    }
    
    /**
     * Get all registered theme names
     */
    static getThemeNames() {
        return Array.from(this.themes.keys());
    }
    
    /**
     * Remove a theme
     */
    static removeTheme(name) {
        this.themes.delete(name);
        if (this.styleElements.has(name)) {
            this.styleElements.get(name).remove();
            this.styleElements.delete(name);
        }
    }
}
```

### 3.2 Migrate Existing Themes
**New file: src/themes/defaultThemes.js**

Convert existing themes from generated-styles.js:
```javascript
import { ThemeManager } from './ThemeManager.js';

// Default theme configurations
const themes = {
    dark: {
        bg: '#1a1b1f',
        surface: '#25262b',
        'surface-raised': '#2c2e33',
        text: '#f8f9fa',
        'text-secondary': '#adb5bd',
        border: '#373a40',
        'focus-ring': '#4c9aff'
    },
    light: {
        bg: '#fafaf9',
        surface: '#ffffff',
        'surface-raised': '#ffffff',
        text: '#1c1c1e',
        'text-secondary': '#6e6e73',
        border: '#e5e5e7',
        'focus-ring': '#0066ff'
    },
    // … migrate all other themes
};

// Register all default themes
export function registerDefaultThemes() {
    Object.entries(themes).forEach(([name, config]) => {
        ThemeManager.registerTheme(name, config);
    });
}

export { themes };
```

### 3.3 Update Core Integration
**Modify: src/core.js**

Add theme registration support:
```javascript
import { ThemeManager } from './themes/ThemeManager.js';
import { registerDefaultThemes } from './themes/defaultThemes.js';

// In constructor
constructor(options = {}) {
    // Register default themes if not already done
    if (ThemeManager.getThemeNames().length === 0) {
        registerDefaultThemes();
    }
    // … rest of constructor
}

// Update setTheme method
setTheme(theme) {
    if (!ThemeManager.getThemeNames().includes(theme)) {
        console.warn(`Theme "${theme}" not found, using "dark"`);
        theme = 'dark';
    }
    this.theme = theme;
    // … rest of method
}
```

### Acceptance Criteria
- [ ] ThemeManager class fully implemented
- [ ] All default themes migrated
- [ ] Runtime theme registration working
- [ ] Theme import/export functional
- [ ] No dependency on generated-styles.js for themes

---

## Task 4: Add Performance Optimizations ⚡ HIGH
**Priority: High | Estimated Time: 1 hour**

### 4.1 Add Resize Debouncing
**Files: src/canvas-wheel.js, src/brightness-control.js**

```javascript
// Add to both classes
setupResizeObserver() {
    if (!window.ResizeObserver) return;
    
    let resizeTimeout;
    this.resizeObserver = new ResizeObserver(() => {
        // Clear any pending resize
        clearTimeout(resizeTimeout);
        
        // Debounce resize operations
        resizeTimeout = setTimeout(() => {
            if (!this.isDragging) {
                requestAnimationFrame(() => {
                    this.setupCanvas();
                    this.render();
                });
            }
        }, 100); // 100ms debounce
    });
    
    this.resizeObserver.observe(this.canvas.parentElement);
}
```

### 4.2 Add Passive Event Listeners
**Files: src/canvas-wheel.js, src/brightness-control.js**

Update all touch event listeners:
```javascript
// Before
this.canvas.addEventListener('touchmove', this.handleMove);

// After
this.canvas.addEventListener('touchmove', this.handleMove, { passive: true });
this.canvas.addEventListener('touchstart', this.handleStart, { passive: true });
this.canvas.addEventListener('wheel', this.handleWheel, { passive: true });
```

### 4.3 Optimize Canvas Rendering
**File: src/canvas-wheel.js**

Cache wheel generation:
```javascript
// Add to class
constructor(canvas, options = {}) {
    // … existing code
    this.wheelCache = null;
    this.wheelCacheSize = 0;
}

generateColorWheel(callback) {
    const currentSize = this.wheelSize;
    
    // Use cache if size hasn't changed
    if (this.wheelCache && this.wheelCacheSize === currentSize) {
        if (callback) callback();
        return;
    }
    
    // … existing generation code
    
    // Cache the result
    this.wheelCache = tempCanvas;
    this.wheelCacheSize = currentSize;
    
    if (callback) callback();
}
```

### Acceptance Criteria
- [ ] Resize operations debounced
- [ ] All touch/wheel events use passive listeners
- [ ] Color wheel cached when size unchanged
- [ ] No performance regressions

---

## Task 5: Add Accessibility Enhancements ⚡ HIGH
**Priority: High | Estimated Time: 1 hour**

### 5.1 High Contrast Mode Support
**File: src/core.js**

```javascript
// Add to constructor
detectAccessibilityPreferences() {
    // High contrast mode
    if (window.matchMedia('(prefers-contrast: high)').matches) {
        this.container.classList.add('whicker-high-contrast');
    }
    
    // Reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.container.classList.add('whicker-reduced-motion');
        this.disableAnimations = true;
    }
    
    // Listen for changes
    window.matchMedia('(prefers-contrast: high)').addEventListener('change', (e) => {
        this.container.classList.toggle('whicker-high-contrast', e.matches);
    });
    
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
        this.container.classList.toggle('whicker-reduced-motion', e.matches);
        this.disableAnimations = e.matches;
    });
}
```

### 5.2 Add High Contrast Styles
**File: src/scss/whicker.scss**

```scss
.whicker-high-contrast {
    .whicker-wheel-control canvas,
    .whicker-brightness-control canvas {
        outline: 2px solid currentColor !important;
        outline-offset: 2px !important;
    }
    
    .range-input-control,
    .text-input-control {
        border-width: 2px !important;
        border-color: currentColor !important;
    }
}

.whicker-reduced-motion {
    * {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
    }
}
```

### 5.3 Improve Screen Reader Announcements
**Files: src/canvas-wheel.js, src/brightness-control.js**

Add live regions for value changes:
```javascript
// Add to both classes
setupAccessibility() {
    // … existing code
    
    // Add live region for announcements
    this.liveRegion = document.createElement('div');
    this.liveRegion.className = 'sr-only';
    this.liveRegion.setAttribute('aria-live', 'polite');
    this.liveRegion.setAttribute('aria-atomic', 'true');
    this.canvas.parentElement.appendChild(this.liveRegion);
}

// Update announce method
announceValue() {
    if (this.liveRegion) {
        this.liveRegion.textContent = `Color updated: ${this.getAnnouncementText()}`;
    }
}
```

### Acceptance Criteria
- [ ] High contrast mode detected and styled
- [ ] Reduced motion preference respected
- [ ] Live regions announce value changes
- [ ] All interactive elements properly labeled

---

## Task 6: Create Framework Wrappers ⚡ HIGH
**Priority: High | Estimated Time: 2 hours**

### 6.1 React Wrapper
**New file: src/adapters/react.jsx**

```javascript
import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { createWhickerPicker } from '../factory.js';

/**
 * React wrapper for Whicker color picker
 */
export const WhickerPicker = forwardRef(({
    value = '#2563eb',
    onChange,
    onInput,
    theme = 'dark',
    format = 'hex',
    size = 240,
    alpha = false,
    disabled = false,
    className = '',
    …rest
}, ref) => {
    const containerRef = useRef(null);
    const pickerRef = useRef(null);
    
    // Initialize picker
    useEffect(() => {
        if (!containerRef.current) return;
        
        pickerRef.current = createWhickerPicker(containerRef.current, {
            value,
            theme,
            format,
            size,
            alpha,
            disabled,
            onChange: (data) => onChange?.(data.value, data),
            onInput: (data) => onInput?.(data.value, data)
        });
        
        return () => {
            pickerRef.current?.destroy();
        };
    }, []); // Only run once on mount
    
    // Update value
    useEffect(() => {
        if (pickerRef.current && value !== pickerRef.current.getValue()) {
            pickerRef.current.setValue(value);
        }
    }, [value]);
    
    // Update other props
    useEffect(() => {
        if (!pickerRef.current) return;
        pickerRef.current.setTheme(theme);
    }, [theme]);
    
    useEffect(() => {
        if (!pickerRef.current) return;
        pickerRef.current.setFormat(format);
    }, [format]);
    
    useEffect(() => {
        if (!pickerRef.current) return;
        pickerRef.current.setSize(size);
    }, [size]);
    
    useEffect(() => {
        if (!pickerRef.current) return;
        pickerRef.current.setAlpha(alpha);
    }, [alpha]);
    
    useEffect(() => {
        if (!pickerRef.current) return;
        pickerRef.current.setDisabled(disabled);
    }, [disabled]);
    
    // Expose methods via ref
    useImperativeHandle(ref, () => ({
        setValue: (val) => pickerRef.current?.setValue(val),
        getValue: () => pickerRef.current?.getValue(),
        focus: () => pickerRef.current?.focus()
    }));
    
    return (
        <div ref={containerRef} className={className} {…rest} />
    );
});

WhickerPicker.displayName = 'WhickerPicker';
```

### 6.2 Vue Wrapper
**New file: src/adapters/vue.js**

```javascript
import { createWhickerPicker } from '../factory.js';

/**
 * Vue 3 wrapper for Whicker color picker
 */
export const WhickerPicker = {
    name: 'WhickerPicker',
    props: {
        modelValue: {
            type: String,
            default: '#2563eb'
        },
        theme: {
            type: String,
            default: 'dark'
        },
        format: {
            type: String,
            default: 'hex'
        },
        size: {
            type: Number,
            default: 240
        },
        alpha: {
            type: Boolean,
            default: false
        },
        disabled: {
            type: Boolean,
            default: false
        }
    },
    emits: ['update:modelValue', 'change', 'input'],
    setup(props, { emit }) {
        const containerRef = ref(null);
        let picker = null;
        
        onMounted(() => {
            if (!containerRef.value) return;
            
            picker = createWhickerPicker(containerRef.value, {
                value: props.modelValue,
                theme: props.theme,
                format: props.format,
                size: props.size,
                alpha: props.alpha,
                disabled: props.disabled,
                onChange: (data) => {
                    emit('update:modelValue', data.value);
                    emit('change', data);
                },
                onInput: (data) => {
                    emit('input', data);
                }
            });
        });
        
        onBeforeUnmount(() => {
            picker?.destroy();
        });
        
        // Watch for prop changes
        watch(() => props.modelValue, (newVal) => {
            if (picker && newVal !== picker.getValue()) {
                picker.setValue(newVal);
            }
        });
        
        watch(() => props.theme, (newVal) => picker?.setTheme(newVal));
        watch(() => props.format, (newVal) => picker?.setFormat(newVal));
        watch(() => props.size, (newVal) => picker?.setSize(newVal));
        watch(() => props.alpha, (newVal) => picker?.setAlpha(newVal));
        watch(() => props.disabled, (newVal) => picker?.setDisabled(newVal));
        
        return {
            containerRef
        };
    },
    template: '<div ref="containerRef"></div>'
};

/**
 * Vue 2 compatible version
 */
export const WhickerPickerVue2 = {
    name: 'WhickerPicker',
    props: {
        value: {
            type: String,
            default: '#2563eb'
        },
        // … same props as Vue 3
    },
    mounted() {
        this.picker = createWhickerPicker(this.$el, {
            value: this.value,
            // … other props
            onChange: (data) => {
                this.$emit('input', data.value);
                this.$emit('change', data);
            }
        });
    },
    beforeDestroy() {
        this.picker?.destroy();
    },
    watch: {
        value(newVal) {
            if (this.picker && newVal !== this.picker.getValue()) {
                this.picker.setValue(newVal);
            }
        }
        // … other watchers
    },
    render(h) {
        return h('div');
    }
};
```

### Acceptance Criteria
- [ ] React wrapper with hooks
- [ ] Vue 3 composition API wrapper
- [ ] Vue 2 compatible wrapper
- [ ] TypeScript definitions for all wrappers
- [ ] Proper cleanup on unmount
- [ ] Two-way binding working

---

## Task 7: Documentation Updates
**Priority: High | Estimated Time: 1 hour**

### 7.1 Update Main README
Add sections for:
- Framework-specific installation
- Theme customization examples
- Performance tips
- Accessibility features
- Migration guide from v0.x

### 7.2 Create Framework Examples
**New files:**
- `examples/react/App.jsx`
- `examples/vue/App.vue`
- `examples/angular/app.component.ts`
- `examples/vanilla/index.html`

### 7.3 API Documentation
Generate from JSDoc comments:
- Ensure all public methods documented
- Add @example tags
- Include @param and @returns
- Document events and their payloads

### Acceptance Criteria
- [ ] README includes all new features
- [ ] Framework examples working
- [ ] API docs generated
- [ ] Migration guide complete

---

## Task 8: Add Missing Tests
**Priority: High | Estimated Time: 2 hours**

### 8.1 Unit Tests
Add tests for:
- ThemeManager class
- Framework wrappers
- Accessibility features
- Performance optimizations

### 8.2 Integration Tests
- Cross-browser testing setup
- Touch event testing
- Memory leak detection
- Theme switching

### 8.3 Visual Tests
- Set up visual regression with Playwright
- Capture all themes
- Test different sizes
- Verify animations

### Acceptance Criteria
- [ ] 100% critical path coverage
- [ ] All new features tested
- [ ] Visual regression baseline created
- [ ] Tests passing in CI

---

## Final Checklist

### Code Quality
- [ ] No console.log statements
- [ ] No legacy comments
- [ ] Consistent formatting
- [ ] JSDoc complete

### Functionality
- [ ] Web Component working
- [ ] Factory API working
- [ ] Framework wrappers working
- [ ] Themes loading at runtime
- [ ] All events firing correctly

### Performance
- [ ] Resize debouncing
- [ ] Passive listeners
- [ ] Canvas caching
- [ ] < 50KB minified

### Accessibility
- [ ] Keyboard navigation
- [ ] Screen reader support
- [ ] High contrast mode
- [ ] Reduced motion

### Documentation
- [ ] README updated
- [ ] API docs generated
- [ ] Examples working
- [ ] Migration guide

### Testing
- [ ] Unit tests passing
- [ ] Integration tests passing
- [ ] Visual tests baseline
- [ ] Cross-browser verified

## Timeline
**Estimated Total: 11.5-13.5 hours**

Recommended execution order:
1. Code cleanup (Task 1) - 1.5 hours
2. Attribute refactoring (Task 2) - 1.5 hours  
3. Theme system (Task 3) - 2 hours
4. Performance & Accessibility (Tasks 4, 5) - 2 hours
5. Framework wrappers (Task 6) - 2 hours
6. Documentation (Task 7) - 1 hour
7. Testing (Task 8) - 2 hours

## Success Metrics
- Zero console errors
- All tests passing
- Bundle < 50KB
- Lighthouse score > 95
- npm publish succeeds
- Demo site deployed

## Architecture Note: Slot-Aware Pattern
The Core class handles two modes to avoid DOM duplication:
- Factory mode: Builds entire DOM structure programmatically
- Web Component mode: Uses pre-existing containers passed as options
This is why Core accepts wheelContainer, brightnessContainer, etc. as options.
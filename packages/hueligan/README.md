# Whicker Color Picker

A modern, accessible, zero-dependency color picker library with Web Component and factory API support.

## Features

- 🎨 **Beautiful UI** - Intuitive color wheel with brightness control
- ♿ **Fully Accessible** - Complete keyboard navigation and screen reader support
- 🌈 **Multiple Formats** - HEX, RGB, HSL, HSV with alpha channel support
- 🎭 **Themeable** - Built-in themes with CSS variable customization
- ⚡ **Zero Dependencies** - Pure JavaScript, no external libraries
- 📦 **Multiple APIs** - Web Component, Factory, or Core class
- 🖥️ **Framework Agnostic** - Works with React, Vue, Angular, or vanilla JS

## Installation

```bash
npm install whicker
```

Or via CDN:

```html
<script type="module" src="https://unpkg.com/whicker@latest/dist/whicker.esm.js"></script>
```

## Usage

### Web Component

The simplest way to use Whicker is as a custom element:

```html
<script type="module">
    import 'whicker/element';
</script>

<whicker-picker value="#2563eb" theme="dark" format="hex" size="medium" alpha></whicker-picker>

<script>
    const picker = document.querySelector('whicker-picker');

    // Listen for changes
    picker.addEventListener('whicker:change', (e) => {
        console.log('Color changed:', e.detail);
    });

    // Listen for live updates during interaction
    picker.addEventListener('whicker:input', (e) => {
        console.log('Color input:', e.detail);
    });

    // Programmatic control
    picker.setValue('#ff0000');
    const color = picker.getValue();
</script>
```

### Factory API

For programmatic creation and more control:

```javascript
import { createWhickerPicker } from 'whicker';

const picker = createWhickerPicker(document.getElementById('container'), {
    value: '#2563eb',
    theme: 'dark',
    format: 'hex',
    size: 'medium',
    alpha: true,
    onChange: (data) => {
        console.log('Color changed:', data);
    },
    onInput: (data) => {
        console.log('Color input:', data);
    },
});

// API methods
picker.setValue('#ff0000');
const color = picker.getValue();
picker.setTheme('light');
picker.setFormat('rgb');
picker.setAlpha(false);
picker.setDisabled(true);
picker.focus();

// Event handling
picker.on('change', (data) => console.log(data));
picker.off('change', handler);

// Cleanup
picker.destroy();
```

### Core Class (Advanced)

For custom implementations:

```javascript
import { WhickerCore } from 'whicker/core';

const whicker = new WhickerCore({
    container: document.getElementById('container'),
    value: '#2563eb',
    onChange: (data) => console.log(data),
});
```

## API Reference

### Attributes / Options

| Property   | Type      | Default   | Description                                                               |
| ---------- | --------- | --------- | ------------------------------------------------------------------------- |
| `value`    | `string`  | `#2563eb` | Initial color value (hex, rgb, hsl, hsv)                                  |
| `theme`    | `string`  | `dark`    | Visual theme (see themes section)                                         |
| `format`   | `string`  | `hex`     | Output format: `hex`, `hexa`, `rgb`, `rgba`, `hsl`, `hsla`, `hsv`, `hsva` |
| `size`     | `string`  | `medium`  | Wheel size: `small` (180px), `medium` (240px), `large` (320px)            |
| `alpha`    | `boolean` | `false`   | Enable alpha channel                                                      |
| `disabled` | `boolean` | `false`   | Disable interaction                                                       |

### Events

#### `whicker:input`

Fires continuously during color selection (dragging, typing).

#### `whicker:change`

Fires when color selection is committed (mouse up, blur, enter key).

Event detail structure:

```javascript
{
  hex: "#2563eb",           // Hex color (without alpha)
  hexa: "#2563ebff",        // Hex color with alpha (if alpha enabled)
  rgb: [37, 99, 235],       // RGB array
  rgba: [37, 99, 235, 1],   // RGBA array
  hsl: [217, 84, 53],       // HSL array [hue, saturation%, lightness%]
  hsla: [217, 84, 53, 1],   // HSLA array
  hsv: [217, 84, 92],       // HSV array [hue, saturation%, value%]
  hsva: [217, 84, 92, 1],   // HSVA array
  alpha: 1,                 // Alpha value (0-1)
  format: "hex",            // Current format setting
  value: "#2563eb"          // Formatted value based on format setting
}
```

### Methods

#### `setValue(value)`

Sets the color value. Accepts hex, rgb, hsl, hsv strings or objects.

```javascript
picker.setValue('#ff0000');
picker.setValue('rgb(255, 0, 0)');
picker.setValue('hsl(0, 100%, 50%)');
picker.setValue({ r: 255, g: 0, b: 0 });
picker.setValue({ h: 0, s: 100, v: 100 });
```

#### `getValue()`

Returns the current color data object (same structure as event detail).

#### `setTheme(theme)`

Changes the visual theme.

#### `setFormat(format)`

Changes the output format for the `value` property.

#### `setAlpha(enabled)`

Enables or disables alpha channel.

#### `setDisabled(disabled)`

Enables or disables interaction.

#### `focus()`

Focuses the color wheel for keyboard navigation.

#### `destroy()` (Factory API only)

Removes the picker and cleans up all resources.

#### `on(event, handler)` / `off(event, handler)` (Factory API)

Adds or removes event listeners. Events: `'input'`, `'change'`.

## Theming

### Built-in Themes

- `dark` - Dark mode (default)
- `light` - Light mode
- `ocean` - Deep blue theme
- `forest` - Green nature theme
- `sunset` - Warm orange theme
- `lavender` - Purple theme

### CSS Variables

Customize appearance with CSS variables:

```css
whicker-picker {
    --wh-bg: #1a1b1f; /* Background */
    --wh-surface: #25262b; /* Control surface */
    --wh-surface-raised: #2c2e33; /* Elevated surface */
    --wh-text: #f8f9fa; /* Text color */
    --wh-text-secondary: #adb5bd; /* Secondary text */
    --wh-border: #373a40; /* Border color */
    --wh-focus-ring: #4c9aff; /* Focus outline */
    --wh-thumb-size: 16px; /* Slider thumb size */
    --wh-wheel-size: 240px; /* Color wheel diameter */
    --wh-radius: 12px; /* Border radius */
    --wh-spacing: 16px; /* Internal spacing */
}
```

For factory usage, themes use `[data-whicker-theme]` attribute:

```css
[data-whicker-theme='custom'] {
    --wh-bg: #your-color;
    /* ... other variables */
}
```

### Runtime Theme Manager

Whicker registers themes at runtime so you can add, import, and export themes on the fly.

```js
import { ThemeManager } from 'whicker/themes/ThemeManager';

// Register a custom theme
ThemeManager.register('brand', {
    colors: {
        bg: '#0b1020',
        surface: '#121831',
        text: '#e6edff',
        'focus-ring': '#4c9aff',
    },
    dimensions: {
        'wheel-size': 280,
    },
});

// Apply in factory mode
picker.setTheme('brand');

// Apply in Web Component shadow DOM (automatic via attribute)
// <whicker-picker theme="brand"></whicker-picker>

// Import/export
const json = ThemeManager.export('brand');
ThemeManager.import(json);
```

## Accessibility

Whicker is built with accessibility in mind:

- **Full keyboard navigation**
    - Tab/Shift+Tab to navigate controls
    - Arrow keys to adjust values
    - Shift+Arrow for 10x increments
    - Home/End for min/max values
    - Enter to edit input values / exit edit mode
    - Escape to cancel editing

- **Screen reader support**
    - Proper ARIA roles and labels
    - Persistent aria-live regions for color and brightness changes
    - Semantic HTML structure

- **Visual accessibility**
    - Focus indicators
    - High contrast support
    - Respects `prefers-reduced-motion`

## Browser Support

- Chrome/Edge 88+
- Firefox 78+
- Safari 14+
- iOS Safari 14+
- Chrome Android 88+

For older browsers, include Web Components polyfills:

```html
<script src="https://unpkg.com/@webcomponents/webcomponentsjs@2.8.0/webcomponents-loader.js"></script>
```

## Framework Integration

### React

```jsx
import { useEffect, useRef } from 'react';
import { createWhickerPicker } from 'whicker';

function ColorPicker({ value, onChange }) {
    const containerRef = useRef();
    const pickerRef = useRef();

    useEffect(() => {
        pickerRef.current = createWhickerPicker(containerRef.current, {
            value,
            onChange,
        });

        return () => {
            pickerRef.current?.destroy();
        };
    }, []);

    useEffect(() => {
        pickerRef.current?.setValue(value);
    }, [value]);

    return <div ref={containerRef} />;
}
```

### Vue

```vue
<template>
    <div ref="container"></div>
</template>

<script>
import { createWhickerPicker } from 'whicker';

export default {
    props: ['value'],
    mounted() {
        this.picker = createWhickerPicker(this.$refs.container, {
            value: this.value,
            onChange: (data) => this.$emit('change', data),
        });
    },
    watch: {
        value(newValue) {
            this.picker?.setValue(newValue);
        },
    },
    beforeUnmount() {
        this.picker?.destroy();
    },
};
</script>
```

### Angular

## Migration Guide (v0.x → v1.0)

- Theme system moved from generated styles to a runtime manager. Replace imports of generated styles with `ThemeManager` usage:

```js
// Old
import { whickerStyles } from './generated-styles.js';

// New
import { ThemeManager } from 'whicker/themes/ThemeManager';
ThemeManager.register('custom', {
    /* ... */
});
```

- Package outputs are ESM (.mjs) and CJS (.cjs). Import paths updated; no IIFE/UMD build.
- Web Component attributes are synchronized dynamically; prefer using the attributes or the factory setters.
- Accessibility: live regions are now persistent under the control containers.

```typescript
import {
    Component,
    ElementRef,
    Input,
    Output,
    EventEmitter,
    OnInit,
    OnDestroy,
} from '@angular/core';
import { createWhickerPicker } from 'whicker';

@Component({
    selector: 'app-color-picker',
    template: '',
})
export class ColorPickerComponent implements OnInit, OnDestroy {
    @Input() value = '#2563eb';
    @Output() change = new EventEmitter();

    private picker: any;

    constructor(private elementRef: ElementRef) {}

    ngOnInit() {
        this.picker = createWhickerPicker(this.elementRef.nativeElement, {
            value: this.value,
            onChange: (data) => this.change.emit(data),
        });
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes.value && this.picker) {
            this.picker.setValue(changes.value.currentValue);
        }
    }

    ngOnDestroy() {
        this.picker?.destroy();
    }
}
```

## Examples

### Basic Usage

```html
<whicker-picker value="#00ff00"></whicker-picker>
```

### With Alpha Channel

```html
<whicker-picker value="#00ff0080" alpha></whicker-picker>
```

### Custom Theme

```html
<whicker-picker theme="ocean" size="large"></whicker-picker>
```

### RGB Output Format

```html
<whicker-picker format="rgb"></whicker-picker>
<script>
    picker.addEventListener('whicker:change', (e) => {
        console.log(e.detail.value); // "rgb(255, 0, 0)"
    });
</script>
```

### Disabled State

```html
<whicker-picker disabled></whicker-picker>
```

### Factory API with Theme Selector

```javascript
const picker = createWhickerPicker(container, {
    value: '#2563eb',
    showThemeSelector: true, // Shows theme dropdown (Factory API only)
});
```

## Performance

- Hardware-accelerated canvas rendering
- RAF-throttled interactions
- Efficient color conversions
- Cached color wheel generation
- Minimal reflows/repaints
- Tree-shakeable exports

## Architecture

Whicker uses a slot-aware architecture that prevents DOM duplication:

- **Web Component mode**: Mounts controls into pre-built shadow DOM containers
- **Factory mode**: Builds complete DOM structure with optional theme selector
- **Namespaced theming**: Uses `data-whicker-theme` for Factory mode, `:host([theme])` for Web Components

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup and guidelines.

## License

MIT License - see [LICENSE](LICENSE) for details.

## Credits

Created and maintained by AstroMash. Color conversion algorithms based on industry-standard formulas. Accessibility patterns follow W3C ARIA best practices.

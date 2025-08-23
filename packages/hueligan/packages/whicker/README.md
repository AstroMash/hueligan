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
- 📱 **Responsive** - Proportional scaling from 160px to 500px+ wheels
- 🔧 **TypeScript Ready** - Full type definitions included

## Installation

```bash
npm install whicker
```

Or via CDN:

```html
<script type="module" src="https://unpkg.com/whicker@latest/dist/whicker.mjs"></script>
```

## Usage

### Web Component (Recommended)

The simplest way to use Whicker is as a custom element:

```html
<script type="module">
    import 'whicker/element';
</script>

<whicker-picker value="#2563eb" theme="dark" format="hex" size="medium" alpha> </whicker-picker>

<script>
    const picker = document.querySelector('whicker-picker');

    // Listen for changes
    picker.addEventListener('whicker:change', (e) => {
        console.log('Color changed:', e.detail);
        // e.detail contains: { hex, hexa, rgb, rgba, hsl, hsla, hsv, hsva, alpha, format, value }
    });

    // Listen for live updates during interaction
    picker.addEventListener('whicker:input', (e) => {
        console.log('Color input:', e.detail);
    });

    // Programmatic control
    picker.setValue('#ff0000');
    const color = picker.getValue();
    picker.setTheme('ocean');
    picker.setFormat('rgb');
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

For custom implementations with full control:

```javascript
import { WhickerCore } from 'whicker/core';

const whicker = new WhickerCore({
    container: document.getElementById('container'),
    value: '#2563eb',
    onChange: (data) => console.log(data),
});

// Or use with custom containers (Web Component style)
const whicker = new WhickerCore({
    container: shadowRoot,
    wheelContainer: shadowRoot.querySelector('.wheel-slot'),
    brightnessContainer: shadowRoot.querySelector('.brightness-slot'),
    inputsContainer: shadowRoot.querySelector('.inputs-slot'),
    value: '#2563eb',
});
```

## API Reference

### Attributes / Options

| Property   | Type      | Default   | Description                                                               |
| ---------- | --------- | --------- | ------------------------------------------------------------------------- |
| `value`    | `string`  | `#2563eb` | Initial color value (hex, rgb, hsl, hsv)                                  |
| `theme`    | `string`  | `dark`    | Visual theme (see themes section)                                         |
| `format`   | `string`  | `hex`     | Output format: `hex`, `hexa`, `rgb`, `rgba`, `hsl`, `hsla`, `hsv`, `hsva` |
| `size`     | `string`  | `medium`  | Wheel size: `small` (160px), `medium` (215px), `large` (280px)            |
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
picker.setValue('hsv(0, 100%, 100%)');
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

Enables or disables alpha channel support.

#### `setSize(size)`

Changes the wheel size. Accepts: `'small'`, `'medium'`, `'large'`.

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
    --wh-wheel-size: 215px; /* Color wheel diameter */
    --wh-brightness-width: calc(var(--wh-wheel-size) * 0.074); /* Brightness control width */
    --wh-input-height: calc(var(--wh-wheel-size) * 0.167); /* Input control height */
    --wh-spacing: calc(var(--wh-wheel-size) * 0.074); /* Internal spacing */
    --wh-radius: 12px; /* Border radius */
}
```

For factory usage, themes use `[data-whicker-theme]` attribute:

```css
[data-whicker-theme='custom'] {
    --wh-bg: #your-color;
    /* ... other variables */
}
```

### Custom Themes

Create your own theme by defining CSS variables:

```css
whicker-picker[theme='custom'] {
    --wh-bg: #2d1b69;
    --wh-surface: #3d2b79;
    --wh-surface-raised: #4d3b89;
    --wh-text: #e0e7ff;
    --wh-text-secondary: #c7d2fe;
    --wh-border: #5b4599;
    --wh-focus-ring: #8b5cf6;
}
```

## Proportional Scaling

Whicker uses a sophisticated proportional scaling system where everything scales based on the wheel size:

```css
/* All dimensions scale from the wheel size */
--wh-wheel-size: 280px; /* Large size */
--wh-brightness-width: calc(var(--wh-wheel-size) * 0.074); /* ~21px */
--wh-input-height: calc(var(--wh-wheel-size) * 0.167); /* ~47px */
--wh-spacing: calc(var(--wh-wheel-size) * 0.074); /* ~21px */
--wh-font-size: calc(var(--wh-wheel-size) * 0.056); /* ~16px */
```

Benefits:

- Perfect proportions at any wheel size
- No hardcoded pixel values
- Scales seamlessly from 100px to 500px+ wheels
- Maintains visual hierarchy and readability

## Accessibility

Whicker is built with accessibility in mind:

### Full Keyboard Navigation

- **Tab/Shift+Tab** to navigate controls
- **Arrow keys** to adjust values
- **Shift+Arrow** for 10x increments
- **Home/End** for min/max values
- **Page Up/Down** for larger steps
- **Enter** to edit input values
- **Escape** to cancel editing

### Screen Reader Support

- Proper ARIA roles and labels
- Live region announcements for value changes
- Semantic HTML structure
- Screen reader friendly value descriptions

### Visual Accessibility

- High contrast focus indicators
- Respects `prefers-reduced-motion`
- Color-blind friendly UI design
- Proper color contrast ratios

## Performance

- Hardware-accelerated canvas rendering
- RAF-throttled interactions for 60fps
- Efficient color conversions
- Cached color wheel generation
- Minimal reflows/repaints
- Tree-shakeable exports
- Lazy-loaded components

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

### Vue 3

```vue
<template>
    <div ref="container"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { createWhickerPicker } from 'whicker';

const props = defineProps(['value']);
const emit = defineEmits(['change']);

const container = ref();
let picker = null;

onMounted(() => {
    picker = createWhickerPicker(container.value, {
        value: props.value,
        onChange: (data) => emit('change', data),
    });
});

watch(
    () => props.value,
    (newValue) => {
        picker?.setValue(newValue);
    }
);

onUnmounted(() => {
    picker?.destroy();
});
</script>
```

### Angular

```typescript
import {
    Component,
    ElementRef,
    Input,
    Output,
    EventEmitter,
    OnInit,
    OnDestroy,
    OnChanges,
    SimpleChanges,
} from '@angular/core';
import { createWhickerPicker } from 'whicker';

@Component({
    selector: 'app-color-picker',
    template: '',
})
export class ColorPickerComponent implements OnInit, OnDestroy, OnChanges {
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

### Web Component Usage

Using Whicker as a Web Component works seamlessly in any framework:

```html
<!-- Vanilla HTML -->
<whicker-picker value="#00ff00" theme="ocean"></whicker-picker>

<!-- React JSX -->
<whicker-picker value="{color}" onWhicker:change="{handleChange}" />

<!-- Vue -->
<whicker-picker :value="color" @whicker:change="handleChange" />

<!-- Angular -->
<whicker-picker [value]="color" (whicker:change)="handleChange($event)"></whicker-picker>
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

### Factory with Custom Size

```javascript
const picker = createWhickerPicker(container, {
    value: '#ff6b35',
    size: 'large',
    theme: 'sunset',
    format: 'hsl',
    onChange: (data) => {
        document.body.style.backgroundColor = data.value;
    },
});
```

## Advanced Usage

### Color Manipulation

```javascript
import { ColorUtils } from 'whicker/core';

// Parse any color format
const color = ColorUtils.parseColor('#ff0000');
console.log(color); // { h: 0, s: 100, v: 100, a: 1 }

// Convert between formats
const rgb = ColorUtils.hsvToRgb(120, 50, 75);
const hex = ColorUtils.rgbToHex(rgb.r, rgb.g, rgb.b);

// Color manipulation
const lighter = ColorUtils.lighten(color, 20);
const complement = ColorUtils.complement(color);
const triadic = ColorUtils.triadic(color);
```

### Custom Integration

```javascript
import { WhickerCore } from 'whicker/core';

// Custom containers for advanced layouts
const core = new WhickerCore({
    container: document.body,
    wheelContainer: document.querySelector('#wheel-slot'),
    brightnessContainer: document.querySelector('#brightness-slot'),
    inputsContainer: document.querySelector('#inputs-slot'),
    value: '#2563eb',
    showThemeSelector: false, // Hide theme selector
});
```

## Migration Guide

### From v1.x to v2.x

```javascript
// v1.x (deprecated)
const picker = new Whicker('#container', { color: '#ff0000' });

// v2.x (current)
const picker = createWhickerPicker(document.querySelector('#container'), {
    value: '#ff0000',
});
```

## TypeScript Support

Whicker includes full TypeScript definitions:

```typescript
import { createWhickerPicker, ColorData, WhickerOptions } from 'whicker';

const options: WhickerOptions = {
    value: '#2563eb',
    theme: 'dark',
    format: 'hex',
    onChange: (data: ColorData) => {
        console.log(data.hex); // Type-safe access
    },
};

const picker = createWhickerPicker(container, options);
```

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details on:

- Development setup
- Code style guidelines
- Testing requirements
- Pull request process

## Performance Tips

1. **Use Web Components** when possible for better encapsulation
2. **Debounce rapid changes** if connecting to expensive operations
3. **Destroy instances** when components unmount to prevent memory leaks
4. **Use the appropriate size** - smaller wheels perform better on mobile
5. **Disable alpha channel** if not needed to reduce complexity

## License

MIT License - see [LICENSE](LICENSE) for details.

## Credits

Created and maintained by [AstroMash](https://github.com/AstroMash).

- Color conversion algorithms based on industry-standard formulas
- Accessibility patterns follow W3C ARIA best practices
- Canvas rendering optimized for performance across devices
- Theme system inspired by modern design systems

---

**Star us on GitHub if Whicker helps your project! ⭐**

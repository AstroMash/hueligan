# Whicker Color Picker

A modern, accessible, zero-dependency color picker library with Web Component and factory API support.

[![npm version](https://badge.fury.io/js/whicker.svg)](https://badge.fury.io/js/whicker)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Bundle Size](https://img.shields.io/bundlephobia/minzip/whicker)](https://bundlephobia.com/package/whicker)

## Features

- 🎨 **Beautiful UI** - Intuitive color wheel with brightness control
- ♿ **Fully Accessible** - Complete keyboard navigation, screen reader support, and WCAG 2.1 compliance
- 🌈 **Multiple Formats** - HEX, RGB, HSL, HSV with alpha channel support
- 🎭 **Runtime Themes** - Built-in themes with runtime registration and CSS variable customization
- ⚡ **Zero Dependencies** - Pure JavaScript, no external libraries
- 📦 **Multiple APIs** - Web Component, Factory, or Core class
- 🖥️ **Framework Agnostic** - Works with React, Vue, Angular, or vanilla JS
- 🚀 **Performance Optimized** - Canvas caching, resize debouncing, passive event listeners
- 📱 **Touch Friendly** - Full mobile and tablet support
- 🌙 **System Preferences** - Respects user's motion and contrast preferences

## Installation

```bash
npm install whicker
```

Or via CDN:

```html
<script type="module" src="https://unpkg.com/whicker@latest/dist/whicker.esm.js"></script>
```

## Quick Start

### Web Component (Recommended)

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
        console.log('Color changed:', e.detail.value);
        console.log('Full data:', e.detail);
    });

    // Programmatic control
    picker.setValue('#ff0000');
    picker.setTheme('light');
</script>
```

### Factory API

For programmatic creation with full control:

```javascript
import { createPicker } from 'whicker';

const picker = createPicker(document.getElementById('container'), {
    value: '#2563eb',
    theme: 'dark',
    format: 'hex',
    size: 240,
    alpha: true,
    onChange: (data) => console.log('Color changed:', data),
    onInput: (data) => console.log('Live input:', data),
});

// Full API available
picker.setValue('#ff0000');
picker.setTheme('light');
picker.focus();
picker.destroy();
```

### Wheel or square

Set `shape` to choose what people pick from. `wheel` is the default. `square` has a hue slider under it, and an opacity slider when `alpha` is on.

```html
<whicker-picker shape="square" alpha></whicker-picker>
```

The square's code is only downloaded when a picker asks for it. To have it ready from the start, add `import 'whicker/square'`.

### How it opens

Set `mode` to choose where the picker lives.

| `mode`   | What's on the page                                              |
| -------- | --------------------------------------------------------------- |
| `inline` | The whole picker, all the time. This is the default             |
| `swatch` | A small block of the current color. Click it to open the picker |
| `input`  | A text field for the color, with the block beside it            |

To open it from a button or field that's already on the page, use `attach` with a selector:

```html
<input id="brand" name="brand" value="#2563eb" />
<whicker-picker attach="#brand"></whicker-picker>
```

A field's own color wins over `value`, and picking a color fires the field's usual `input` and `change` events. An empty field stays empty until someone picks. `attach` works on `<input type="color">` too, in place of the browser's picker. The factory's `attach` also takes the element itself.

`open()` and `close()` do it from code, and `whicker:open` and `whicker:close` say when it happens. Escape, or a click anywhere else, closes it.

## Framework Integration

### React

```jsx
import React, { useState } from 'react';
import { WhickerPicker, useWhickerTheme } from 'whicker/react';

function MyComponent() {
    const [color, setColor] = useState('#2563eb');
    const { currentTheme, setCurrentTheme, availableThemes } = useWhickerTheme('dark');

    return (
        <WhickerPicker
            value={color}
            theme={currentTheme}
            onChange={(data) => setColor(data.value)}
            alpha
        />
    );
}
```

### Vue 3

```html
<template>
    <WhickerPicker v-model:value="color" :theme="theme" format="hex" alpha />
</template>

<script setup>
    import { ref } from 'vue';
    import { WhickerPickerVue3 as WhickerPicker } from 'whicker/vue';

    const color = ref('#2563eb');
    const theme = ref('dark');
</script>
```

### Angular

```typescript
// app.module.ts
import { WhickerPickerComponent } from 'whicker/angular';

@NgModule({
    declarations: [WhickerPickerComponent],
    // ...
})

// component.html
<whicker-picker
    [(ngModel)]="color"
    theme="dark"
    format="hex"
    [alpha]="true"
></whicker-picker>
```

## Themes

### Built-in Themes

Whicker includes four built-in themes:

- `dark` (default) - Modern dark theme
- `light` - Clean light theme
- `minimal` - Minimal design
- `vibrant` - Colorful theme

### Runtime Theme Registration

```javascript
import { ThemeManager } from 'whicker/themes';

// Register a custom theme
ThemeManager.register('custom', {
    colors: {
        bg: '#1e1e2e',
        surface: '#313244',
        text: '#cdd6f4',
        'focus-ring': '#f38ba8',
    },
    dimensions: {
        'wheel-size': '280px',
        spacing: '16px',
    },
});

// Export/import themes
const themeJson = ThemeManager.export('custom');
const newTheme = ThemeManager.import(themeJson);
```

### CSS Variables

All themes use CSS variables for easy customization:

```css
.whicker-container {
    --wh-bg: #1a1b1f;
    --wh-surface: #25262b;
    --wh-text: #f8f9fa;
    --wh-focus-ring: #4c9aff;
    --wh-wheel-size: 240px;
    --wh-spacing: 12px;
}
```

## API Reference

### Core Methods

All APIs (Web Component, Factory, Core) share these methods:

```javascript
// Value management
getValue(); // Returns {hex, rgb, hsl, hsv, value, format, ...}
setValue(value); // Set color from any format
getHex(); // Get current hex value
getRGB(); // Get RGB array [r, g, b]
getHSL(); // Get HSL array [h, s, l]

// Appearance
setTheme(name); // Change theme
setFormat(format); // Change output format ('hex', 'rgb', 'hsl', 'hsv')
setShape(shape); // 'wheel' or 'square'
setSize(size); // 'small', 'medium', 'large' or the wheel's size in pixels
setAlpha(boolean); // Enable/disable alpha channel
setDisabled(boolean); // Enable/disable picker

// Events (Factory API only)
on(event, handler); // Add event listener
off(event, handler); // Remove event listener

// Lifecycle
focus(); // Focus the picker
destroy(); // Clean up resources
```

### Event Data Structure

All change events provide consistent data:

```javascript
{
    hue: 210,              // 0-360
    saturation: 82,        // 0-100
    lightness: 56,         // 0-100
    alpha: 1,              // 0-1
    hex: '#2563EB',        // Hex string
    rgb: [37, 99, 235],    // RGB array
    hsl: [210, 82, 56],    // HSL array
    hsv: [210, 84, 92],    // HSV array
    value: '#2563EB',      // Current format value
    format: 'hex',         // Current format
    theme: 'dark'          // Current theme
}
```

## Accessibility

Whicker is designed with accessibility as a first-class feature:

### Keyboard Navigation

- **Arrow Keys**: Navigate color wheel (Shift for 10° steps)
- **Tab**: Move between controls
- **Enter/Space**: Activate controls
- **Escape**: Cancel input mode

### Screen Reader Support

- Full ARIA labeling and descriptions
- Live region announcements for color changes
- Semantic role assignments
- Color contrast warnings

### System Preferences

- Respects `prefers-reduced-motion`
- Supports `prefers-high-contrast`
- Follows `prefers-color-scheme`

## Performance

Whicker is optimized for smooth performance:

- **Canvas Caching**: Color wheels cached until theme changes
- **Resize Debouncing**: Smooth window resizing (100ms debounce)
- **Passive Events**: Touch events optimized where possible
- **RAF Throttling**: Smooth 60fps rendering
- **Bundle Size**: < 50KB minified + gzipped

## Browser Support

- Modern evergreen browsers (Chrome, Firefox, Safari, Edge)
- iOS Safari 12+
- Chrome for Android 70+
- No IE support (uses modern Web APIs)

## Migration from v1.x

### Breaking Changes

- Theme system moved from build-time to runtime
- Import paths changed to single package structure
- Some CSS class names updated

### Migration Steps

```javascript
// Old v1.x
import { whickerStyles } from 'whicker/dist/styles';
import WhickerCore from 'whicker/core';

// New v2.x
import { createPicker } from 'whicker';
import { ThemeManager } from 'whicker/themes';
```

See [MIGRATION.md](./MIGRATION.md) for detailed migration guide.

## Examples

Check out the `/examples` directory for complete implementations:

- [Vanilla JS](./examples/vanilla/) - Basic HTML/JS usage
- [React](./examples/react/) - Complete React integration
- [Vue](./examples/vue/) - Vue 2 and Vue 3 examples
- [Angular](./examples/angular/) - Angular forms integration
- [Custom Themes](./examples/themes/) - Theme creation examples

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build library
npm run build

# Run tests
npm test

# Lint code
npm run lint
```

## Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) for details on our code of conduct and development process.

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for version history.

---

**Wheeled out with 🤍 by AstroMash**

[Documentation](https://whicker.dev) • [Demo](https://whicker.dev/demo) • [GitHub](https://github.com/astromash/whicker)

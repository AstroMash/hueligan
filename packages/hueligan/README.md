# Whicker Color Picker

A modern, pure vanilla JavaScript color picker component with zero dependencies, responsive design, and full accessibility support.

## Features

- **Zero Dependencies**: Pure vanilla JavaScript (optional GSAP for animations)
- **Multiple Color Formats**: HSV, HSL, RGB, HEX with precise conversions
- **Theme System**: 6 built-in themes (Dark, Light, Ocean, Forest, Sunset, Lavender)
- **Canvas Rendering**: High-performance color wheel and brightness slider
- **Accessibility**: Keyboard navigation, focus management, reduced motion support
- **Touch Optimized**: Mobile-friendly with proper touch targets
- **Responsive Design**: Works seamlessly across devices

## Quick Start

```html
<div id="color-picker"></div>
<script src="whicker.js"></script>
<script>
const picker = new Whicker({
    container: document.getElementById('color-picker'),
    theme: 'dark'
});

picker.on('change', function(color) {
    console.log(color.toHEX()); // #3B82F6
});
</script>
```

## API

### Constructor Options

```javascript
const picker = new Whicker({
    container: HTMLElement,     // Required: container element
    theme: 'dark',             // Optional: theme name (default: 'dark')
    // More options...
});
```

### Methods

- `setTheme(themeName)` - Change theme
- `getAvailableThemes()` - Get list of available themes
- `on(event, callback)` - Listen for events
- `update()` - Refresh component

### Events

- `change` - Fired when color changes

### Color Object

```javascript
picker.color.toHEX()    // "#3B82F6"
picker.color.toRGBa()   // [59, 130, 246, 255]
picker.color.toHSLa()   // [227, 84, 92, 1]
picker.color.toHSVa()   // [227, 84, 96, 1]
```

## Available Themes

- `dark` - Dark theme (default)
- `light` - Clean light theme
- `ocean` - Deep blue tones
- `forest` - Natural green tones
- `sunset` - Warm orange/red tones
- `lavender` - Soft purple tones

## Development

This is a static project with no build dependencies. For SCSS compilation:

```bash
# Watch mode for component styles
sass whicker.scss whicker.css --watch

# Watch mode for demo styles
sass main.scss main.css --watch
```

## Demo

The included demo page (`index.html`) showcases the picker with:

- Real-time color value display
- Copy-to-clipboard functionality
- Animated title (requires GSAP)
- Independent demo page theming

**Note**: The demo page theme is completely separate from the picker's theme system.

## Browser Support

- Modern browsers with Canvas support
- Graceful fallbacks for older browsers
- Progressive enhancement approach

## License

MIT License - feel free to use in your projects.

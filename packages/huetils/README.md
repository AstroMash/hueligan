# @huetopia/huetils

Color math. It converts, adjusts and compares colors, and builds schemes from them. It has no dependencies.

```js
import { hue } from '@huetopia/huetils';

const teal = hue('#0393af');

teal.toHsl(); // { h: 190, s: 97, l: 35, a: 1 }
teal.toString('hsl'); // 'hsl(190, 97%, 35%)'
teal.lighten(0.2).toHex(); // { hex: '#1dd6fc' }
teal.getContrast({ r: 255, g: 255, b: 255 }); // 3.62...
teal.generateScheme('triadic'); // three colors
```

It reads hex, RGB, HSL, HSV and CMYK. Every change gives you a new color and leaves the first one alone.

Not on npm yet. See the [main README](../../README.md).

# @hueligan/huetils

Color math. It converts, adjusts and compares colors, and builds schemes from them. It has no dependencies.

```js
import { hue } from '@hueligan/huetils';

const teal = hue('#0393af');

teal.toHsl(); // { h: 190, s: 97, l: 35, a: 1 }
teal.toString('hsl'); // 'hsl(190, 97%, 35%)'
teal.lighten(0.2).toHex(); // { hex: '#1dd7fb' }
teal.getContrast({ r: 255, g: 255, b: 255 }); // 3.62...
teal.generateScheme('triadic'); // three colors
```

It reads hex, `rgb()`, `hsl()` and `hsv()` strings, and objects like `{ h: 190, s: 97, l: 35 }`, `{ c, m, y, k }` and `{ hex }`. It doesn't read color names yet. Every change gives you a new color and leaves the first one alone.

If you only need a conversion, `hsvToRgb`, `rgbToHsl` and the others can be used on their own. They don't round, so a color survives the trip there and back.

It's part of [hueligan](../hueligan), and isn't published by itself.

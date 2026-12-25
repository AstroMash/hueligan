# @huetopia/hueligan

A React color picker with a color area and hue and alpha sliders.

```jsx
import { useState } from 'react';
import { ColorPicker } from '@huetopia/hueligan';
import '@huetopia/hueligan/hueligan.css';

function App() {
    const [color, setColor] = useState({ r: 255, g: 0, b: 0, a: 1 });
    return <ColorPicker color={color} onChange={setColor} />;
}
```

Click the swatch to copy the color.

Not on npm yet. Its known problems are in the [main README](../../README.md).

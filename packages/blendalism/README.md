# Blendalism

A CSS gradient editor for any page: linear, radial and conic, with the [Hueligan](../hueligan) color picker built in.

It works, but it isn't on npm yet.

```js
import { createEditor } from 'blendalism';

const editor = createEditor('#background', {
    value: 'linear-gradient(90deg, #3F5EFB, #FC466B)',
    onChange: (gradient) => console.log(gradient.value),
});
```

Or as a tag, once `blendalism` is imported:

```html
<blendalism-editor value="linear-gradient(90deg, #3F5EFB, #FC466B)" theme="light"></blendalism-editor>
```

# Blendalism

A CSS gradient editor for any web page: linear, radial and conic, with the [Hueligan](https://github.com/AstroMash/hueligan/tree/main/packages/hueligan) color picker built in. It works with a mouse, a finger or a keyboard.

![The Blendalism editor on a spray-painted page, with a color picker on the left and the gradient's colors on the right](https://raw.githubusercontent.com/AstroMash/hueligan/main/docs/blendalism.jpg)

**[Try it at hueligan.shultz.app/blendalism](https://hueligan.shultz.app/blendalism/)**, where you can also spray your gradient on a train.

```bash
npm install blendalism
```

## Use it

As an HTML tag, with nothing to install or build:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/blendalism/dist/browser.mjs"></script>

<blendalism-editor value="linear-gradient(90deg, #3F5EFB, #FC466B)"></blendalism-editor>

<script>
    document.querySelector('blendalism-editor').addEventListener('blendalism:input', (event) => {
        document.body.style.background = event.detail.value;
    });
</script>
```

If your project has a bundler, use `import 'blendalism'` in place of the first line.

From JavaScript:

```js
import { createEditor } from 'blendalism';

const editor = createEditor('#background', {
    value: 'linear-gradient(90deg, #3F5EFB, #FC466B)',
    onChange: (gradient) => console.log(gradient.value),
});
```

In React:

```jsx
import { GradientEditor } from 'blendalism/react';

<GradientEditor value={css} onInput={(gradient) => setCss(gradient.value)} />;
```

In Vue 3, and in Vue 2.7 with `:value.sync` in place of `v-model:value`:

```vue
<script setup>
import { ref } from 'vue';
import { GradientEditor } from 'blendalism/vue';

const css = ref('linear-gradient(90deg, #3F5EFB, #FC466B)');
</script>

<template>
    <GradientEditor v-model:value="css" />
</template>
```

## Options

These are attributes on the tag, props in React and Vue, and options for `createEditor`.

| Option     | Values                                                                                                                                       | Default             |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `value`    | A CSS gradient                                                                                                                               | Blue to pink        |
| `theme`    | `wheatpaste`, its dark twin `carbon-copy`, or any [Hueligan theme](https://github.com/AstroMash/hueligan/tree/main/packages/hueligan#readme) | `wheatpaste`        |
| `shape`    | The color picker's shape: `square` or `wheel`                                                                                                | `square`            |
| `size`     | The color picker's size: `small`, `medium`, `large` or pixels                                                                                | `medium`            |
| `presets`  | A list of CSS gradients, or an empty list for none. On the tag, set it from JavaScript                                                       | Eight to start from |
| `disabled` | On to stop people changing it                                                                                                                | off                 |

`onInput` runs while the gradient is being changed, and `onChange` once it has been. On the tag they're `blendalism:input` and `blendalism:change`, with this in `event.detail`:

```js
{
    value: 'linear-gradient(90deg, #3F5EFB 0%, #FC466B 100%)',
    css: 'background: linear-gradient(90deg, #3F5EFB 0%, #FC466B 100%);',
    type: 'linear', // or 'radial' or 'conic'
    angle: 90,
    stops: [{ color: { r: 63, g: 94, b: 251, a: 1 }, position: 0 }, /* … */],
    // and repeating, shape, size, x, y and blend
}
```

`createEditor` gives you the `<blendalism-editor>` element. Read or set `editor.value`, or change one part with `editor.setGradient({ angle: 45 })`.

## Blending

Two bright colors can go gray where they meet. **Smooth** (`oklab`) and **Vivid** (`oklch`) avoid that, and **Rainbow** goes the long way around the color wheel. They use [CSS color interpolation](https://developer.mozilla.org/en-US/docs/Web/CSS/color-interpolation-method), which needs Chrome 111, Safari 16.2 or Firefox 127. **Standard** works everywhere.

## From the keyboard

- <kbd>Tab</kbd> moves between the colors on the bar.
- <kbd>←</kbd> and <kbd>→</kbd> slide a color along, and holding <kbd>Shift</kbd> takes bigger steps.
- <kbd>Delete</kbd> takes a color away.

## What it can't edit

It reads most gradients you paste in, but not positions in pixels, midpoints, or several gradients at once. It says so when it gets one. Colors come out as hex.

## License

[MIT](LICENSE)

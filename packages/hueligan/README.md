# Hueligan

A color picker for any web page. It can be a square or a wheel, sit on the page or open when it's needed, and it works with a mouse, a finger or a keyboard.

![The Hueligan logo on a yellow wall, beside a picker with a color wheel and one with a color square](https://raw.githubusercontent.com/AstroMash/hueligan/main/docs/hueligan.jpg)

**[Try it at hueligan.shultz.app](https://hueligan.shultz.app)**

```bash
npm install hueligan
```

## Use it

As an HTML tag, with nothing to install or build:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/hueligan@1/dist/element.mjs"></script>

<hueligan-picker value="#2563eb" shape="square" alpha></hueligan-picker>

<script>
    document.querySelector('hueligan-picker').addEventListener('hueligan:change', (event) => {
        console.log(event.detail.value);
    });
</script>
```

If your project has a bundler, use `import 'hueligan/element'` in place of the first line.

From JavaScript:

```js
import { createPicker } from 'hueligan';

const picker = createPicker('#colors', {
    value: '#2563eb',
    shape: 'square',
    onChange: (color) => console.log(color.value),
});
```

In React:

```jsx
import { HueliganPicker } from 'hueligan/react';

<HueliganPicker value={color} onChange={(picked) => setColor(picked.value)} />;
```

In Vue 3:

```vue
<script setup>
import { ref } from 'vue';
import { HueliganPickerVue3 as HueliganPicker } from 'hueligan/vue';

const color = ref('#2563eb');
</script>

<template>
    <HueliganPicker v-model:value="color" shape="square" />
</template>
```

For Vue 2.7, `hueligan/vue` has `HueliganPickerVue2`. It works with a plain `v-model`, and its `input` event is called `input-event`.

## Options

These are attributes on the tag, props in React and Vue, and options for `createPicker`.

| Option     | Values                                                                                                                                                 | Default    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| `value`    | Hex, `rgb()`, `hsl()` or `hsv()`                                                                                                                       | `#2563eb`  |
| `shape`    | `wheel`, `square`                                                                                                                                      | `wheel`    |
| `mode`     | `inline`, `swatch`, `input`                                                                                                                            | `inline`   |
| `attach`   | A selector for a button or field to open from                                                                                                          |            |
| `format`   | `hex`, `rgb`, `hsl` or `hsv`, and `hexa`, `rgba`, `hsla` or `hsva`                                                                                     | `hex`      |
| `alpha`    | On to let people pick opacity. Use a format that ends in `a` with it                                                                                   | off        |
| `size`     | `small`, `medium`, `large`, or the wheel's size in pixels                                                                                              | `medium`   |
| `theme`    | `home-kit`, `dark`, `light`, [many others](https://github.com/AstroMash/hueligan/blob/main/packages/hueligan/src/themes/default-themes.js) or your own | `home-kit` |
| `disabled` | On to stop people changing the color                                                                                                                   | off        |

### Square or wheel

The square has a hue slider under it, and an opacity slider when `alpha` is on. Its code is only downloaded when a picker asks for it. To have it ready from the start, add `import 'hueligan/square'`.

### How it opens

| `mode`   | What's on the page                                              |
| -------- | --------------------------------------------------------------- |
| `inline` | The whole picker, all the time                                  |
| `swatch` | A small block of the current color. Click it to open the picker |
| `input`  | A text field for the color, with the block beside it            |

To open it from a button or field that's already on the page, use `attach`:

```html
<input id="brand" name="brand" value="#2563eb" />
<hueligan-picker attach="#brand"></hueligan-picker>
```

A field's own color wins over `value`, and picking a color fires the field's usual `input` and `change` events. An empty field stays empty until someone picks. `attach` works on `<input type="color">` too, in place of the browser's picker. From JavaScript, it also takes the element itself.

Escape, or a click anywhere else, closes the picker.

## Events

| On the tag        | Elsewhere  | When                                      |
| ----------------- | ---------- | ----------------------------------------- |
| `hueligan:input`  | `onInput`  | While a color is being picked             |
| `hueligan:change` | `onChange` | Once it has been picked, or set from code |
| `hueligan:open`   | `onOpen`   | The picker opened                         |
| `hueligan:close`  | `onClose`  | The picker closed                         |

In Vue they're `input`, `change`, `open` and `close`. The first two come with the color. On the tag, it's in `event.detail`.

```js
{
    value: '#2563EB', // In the format you asked for
    format: 'hex',
    hex: '#2563EB',
    hexa: null, // Only when alpha is on
    rgb: [37, 99, 235],
    hsl: [221, 83, 53],
    hsv: [221, 84, 92],
    alpha: 1,
    // and rgba, hsla and hsva, with the opacity last
}
```

## Methods

The tag, `createPicker` and a React ref all have these:

- `getValue()` gives the color, as above, and `setValue(color)` changes it.
- `open()` and `close()` work in any mode but `inline`.
- `setShape()`, `setMode()`, `setAttach()`, `setFormat()`, `setSize()`, `setTheme()`, `setAlpha()` and `setDisabled()` change the options.
- `focus()` moves the keyboard to the picker.

`createPicker` also has `on()` and `off()` for events, and `destroy()` to take the picker off the page.

## Your own theme

```js
import { ThemeManager } from 'hueligan';

ThemeManager.register('brand', {
    extends: 'light',
    colors: { bg: '#fff7ed', 'focus-ring': '#ea580c' },
});
```

Then use `theme="brand"`. The colors you can set are `bg`, `surface`, `surface-raised`, `text`, `text-secondary`, `border` and `focus-ring`.

To keep the printed look, with its hard shadow and the stripe along the top, extend `home-kit`. It takes five more colors: `selected` and `selected-text` for the chosen tab, `stripe` and `accent` for the stripe, and `edge` for the outline.

To let visitors choose, give `createPicker` `showThemeSelector: true`. It adds a small menu of eight themes.

## Keyboard

Tab moves between the controls and the arrow keys change them, with Shift for bigger steps. Enter lets you type a number, and Escape cancels it.

## Work on it

The code is [on GitHub](https://github.com/AstroMash/hueligan), with how to run it. What changed in each version is in the [changelog](https://github.com/AstroMash/hueligan/blob/main/packages/hueligan/CHANGELOG.md).

## License

[MIT](https://github.com/AstroMash/hueligan/blob/main/packages/hueligan/LICENSE)

# Hueligan

A color picker for any web page. It can be a square or a wheel, sit on the page or open when it's needed, and it works with a mouse, a finger or a keyboard.

![Two Hueligan pickers side by side, one with a color wheel and one with a color square](../../docs/hueligan.jpg)

It isn't on npm yet. Until then, [run the demo](#try-it).

## Use it

As an HTML tag:

```html
<script type="module">
    import 'hueligan/element';
</script>

<hueligan-picker value="#2563eb" shape="square" alpha></hueligan-picker>

<script>
    document.querySelector('hueligan-picker').addEventListener('hueligan:change', (event) => {
        console.log(event.detail.value);
    });
</script>
```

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

`hueligan/vue` also has `HueliganPickerVue2`.

## Options

These are attributes on the tag, props in React and Vue, and options for `createPicker`.

| Option     | Values                                                                   | Default   |
| ---------- | ------------------------------------------------------------------------ | --------- |
| `value`    | Hex, `rgb()`, `hsl()` or `hsv()`                                         | `#2563eb` |
| `shape`    | `wheel`, `square`                                                        | `wheel`   |
| `mode`     | `inline`, `swatch`, `input`                                              | `inline`  |
| `attach`   | A selector for a button or field to open from                            |           |
| `format`   | `hex`, `rgb`, `hsl` or `hsv`, and `hexa`, `rgba`, `hsla` or `hsva`       | `hex`     |
| `alpha`    | On to let people pick opacity. Use a format that ends in `a` with it     | off       |
| `size`     | `small`, `medium`, `large`, or the wheel's size in pixels                | `medium`  |
| `theme`    | `dark`, `light`, [many others](src/themes/default-themes.js) or your own | `dark`    |
| `disabled` | On to stop people changing the color                                     | off       |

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

Vue calls the first two `input` and `change`.

The first two come with the color. On the tag, it's in `event.detail`.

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

## Keyboard

Tab moves between the controls and the arrow keys change them, with Shift for bigger steps. Enter lets you type a number, and Escape cancels it.

## Try it

From the top of the repo:

```bash
corepack enable
yarn install
yarn dev
```

That starts [the site](../demo), where you can try every option. `yarn test` runs the tests.

## License

[MIT](LICENSE)

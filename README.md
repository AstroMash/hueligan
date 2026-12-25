# Huetopia

Color tools for the web, split into three packages. It started in October 2024 as Slicker, a color picker with a gradient editor. Now you can use one part without the others.

![The hueligan color picker, with a color area on top and hue and alpha sliders below](docs/hueligan.jpg)

| Package | What it is | Where it stands |
| --- | --- | --- |
| [`@huetopia/huetils`](packages/huetils) | Color math: converts, adjusts and compares colors, and builds schemes | Builds and passes its tests |
| [`@huetopia/hueligan`](packages/hueligan) | A React color picker with hue and alpha sliders | Works, with the problems listed below |
| [`@huetopia/gradiator`](packages/gradiator) | A gradient editor | Doesn't build yet |

None of them are on npm yet.

## Run it

```bash
corepack enable
yarn install
yarn dev
```

`yarn dev` starts the demo with the color picker in it. `yarn build` and `yarn test` cover everything except gradiator.

## Known problems

- **hueligan always opens on red.** It ignores the color you give it until you move something.
- **Arrow keys in hueligan are one press behind.** The color it reports is the one from before the key press.
- **hueligan's stylesheet changes the whole page.** Tailwind's base styles are still in it.
- **gradiator needs an older hueligan.** It uses `Component` and `ColorPickerClass`, and hueligan dropped both when it moved to React in November 2024.

## The original Slicker

`.real_og` is Slicker from before the split, and it still works. Open `.real_og/demo/index.html` in a browser.

![The original Slicker, with a color picker on the left and a gradient editor on the right](docs/slicker.jpg)

## License

[MIT](LICENSE). `.real_og` includes code from two other projects, listed in [THIRD-PARTY.md](THIRD-PARTY.md).

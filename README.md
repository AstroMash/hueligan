# Huetopia

Color tools for the web. It started in October 2024 as Slicker, a color picker with a gradient editor. The picker has since been rebuilt, and the gradient editor is next.

![Two Hueligan pickers side by side, one with a color wheel and one with a color square](docs/hueligan.jpg)

| Package | What it is | Where it stands |
| --- | --- | --- |
| [`hueligan`](packages/hueligan) | A color picker, as a square or a wheel, for plain pages, React and Vue | Works |
| [`@huetopia/gradiator`](packages/gradiator) | A gradient editor | Doesn't build yet |
| [`@huetopia/huetils`](packages/huetils) | The color math the others use | Works |

Nothing is on npm yet.

## Run it

```bash
corepack enable
yarn install
yarn dev
```

`yarn dev` starts a page with the picker on it. `yarn workspace hueligan dev` starts one with every option. `yarn build` and `yarn test` cover everything except gradiator, which was written for a hueligan from before November 2024 and needs a rewrite.

## The original Slicker

`.real_og` is Slicker from before the split, and it still works. Open `.real_og/demo/index.html` in a browser.

![The original Slicker, with a color picker on the left and a gradient editor on the right](docs/slicker.jpg)

## License

[MIT](LICENSE). `.real_og` includes code from two other projects, listed in [THIRD-PARTY.md](THIRD-PARTY.md).

# Hueligan

A color picker for any web page. It can be a square or a wheel, sit on the page or open when it's needed, and it works with a mouse, a finger or a keyboard.

**[Try it at hueligan.shultz.app](https://hueligan.shultz.app)**, or see [how to use it](packages/hueligan).

![The Hueligan logo on a yellow wall, beside a picker with a color wheel and one with a color square](docs/hueligan.jpg)

| Package | What it is | Where it stands |
| --- | --- | --- |
| [`hueligan`](packages/hueligan) | A color picker, as a square or a wheel, for plain pages, React and Vue | [On npm](https://www.npmjs.com/package/hueligan), with [a site to try it on](https://hueligan.shultz.app) |
| [`blendalism`](packages/blendalism) | A gradient editor, with Hueligan as its color picker | [On npm](https://www.npmjs.com/package/blendalism), with [its own page](https://hueligan.shultz.app/blendalism/) |
| [`@hueligan/huetils`](packages/huetils) | The color math the others use | Works, built into the others |

## Run it

```bash
corepack enable
yarn install
yarn dev
```

`yarn dev` starts Hueligan's site, where you can try every option. `yarn build` and `yarn test` cover every package.

## Publish a new version

1. Change `version` in `packages/hueligan/package.json` or `packages/blendalism/package.json`, and say what's new in the `CHANGELOG.md` beside it.
2. On GitHub, make a release with a new tag, such as `hueligan-v1.1.1` or `blendalism-v1.1.1`. The number has to match.
3. Once the Publish check has passed, approve the version under Staged Packages on npmjs.com.

## The original Slicker

Hueligan started in October 2024 as Slicker, a color picker with a gradient editor. Both have since been rebuilt, as Hueligan and Blendalism.

`.real_og` is Slicker from before the split, and it still works. Open `.real_og/demo/index.html` in a browser.

![The original Slicker, with a color picker on the left and a gradient editor on the right](docs/slicker.jpg)

## License

[MIT](LICENSE). `.real_og` includes code from two other projects, listed in [THIRD-PARTY.md](THIRD-PARTY.md).

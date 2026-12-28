# Changelog

## 1.1.0

- Five new themes, for 46 in all. Home Kit, Away Kit and Third Kit are a football club's colors, with a stripe along the top. Wheatpaste and its dark twin, Carbon Copy, are paper and ink.
- **Home Kit is now the default.** To keep the old look, set `theme="dark"`.
- Your own themes can have the printed look and the stripe too, by extending `home-kit`.
- Fixed an error when a picker was taken off the page just after its size changed.
- Fixed missing themes when a page loads two copies of Hueligan, such as this one and the one inside Blendalism's browser file.
- Fixed the TypeScript types: registering a theme no longer asks for every color, and they pass with `skipLibCheck` off.

## 1.0.0

The first release.

- A color picker as a wheel or a square, with an optional opacity slider.
- Always on the page, or opened from a color block, a text field, or a button or field the page already has.
- An HTML tag, a `createPicker` function, and React and Vue components.
- Hex, RGB, HSL and HSV.
- 41 themes, and a way to add your own.

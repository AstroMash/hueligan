# Whicker Demo Playground

Interactive demo and playground for the Whicker color picker.

## Development

```bash
npm run dev     # Start development server
npm run build   # Build for production
npm run preview # Preview production build
npm run deploy  # Deploy to Cloudflare Workers
```

## Features

- Live Whicker picker with all themes
- Real-time color value display with copy buttons
- Options panel to test all picker attributes
- Event console showing picker events
- Independent demo theme toggle
- API examples and documentation

## Demo Theme vs Picker Theme

The demo page has its own light/dark theme toggle (top-right corner) that affects the page layout and styling. This is completely separate from the Whicker picker's theme, which can be changed via the options panel.

- **Demo theme**: Controlled by `data-theme` attribute on `<body>`
- **Picker theme**: Controlled by `theme` attribute on `<whicker-picker>`

This demonstrates that there are no CSS conflicts between the host page and the picker's Shadow DOM styling.

## Deployment

The demo is deployed to Cloudflare Workers as a static site:

1. Build: `npm run build`
2. Deploy: `npm run deploy`

The Worker script serves static assets with appropriate caching headers for optimal performance.

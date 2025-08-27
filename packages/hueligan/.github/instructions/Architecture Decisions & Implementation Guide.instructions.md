# Whicker Architecture Decisions & Implementation Guide

## Executive Summary

This document outlines the architectural decisions made for the Whicker color picker library refactoring. These decisions provide clear direction for implementation tasks.

## 1. Project Structure Decision

### Decision: Single Package Structure

**Rationale:** The monorepo structure is over-engineered for a library with a single demo. Simplifying to a single package reduces complexity and improves maintainability.

### Implementation:

```
whicker/
├── src/                    # Library source (from packages/whicker/src)
│   ├── index.js
│   ├── element.js
│   ├── core.js
│   ├── factory.js
│   ├── themes/
│   │   ├── ThemeManager.js
│   │   └── defaultThemes.js
│   └── adapters/
│       ├── react.jsx
│       ├── vue.js
│       └── angular.ts
├── demo/                   # Demo app (from apps/demo)
│   ├── index.html
│   ├── src/
│   └── vite.config.js
├── dist/                   # Build output
├── tests/                  # Test files
├── scripts/                # Build scripts
├── package.json            # Single package.json
├── tsup.config.ts         # Build configuration
├── jest.config.js         # Test configuration
└── README.md
```

### Migration Steps:

1. Move `packages/whicker/src/*` to `src/`
2. Move `apps/demo/*` to `demo/`
3. Merge package.json files
4. Update all import paths
5. Remove workspace configuration

## 2. Build System Architecture

### Decision: tsup with Dual Package Output

**Rationale:** tsup provides modern build capabilities with minimal configuration. Dual package (ESM + CJS) ensures broad compatibility.

### Key Features:

- **Formats:** ESM (.mjs) and CJS (.cjs)
- **No IIFE Build:** Not needed for modern usage
- **Source Maps:** Enabled for debugging
- **Tree Shaking:** Enabled for optimal bundle size
- **Type Generation:** From JSDoc comments
- **CSS Strategy:** Runtime injection for flexibility

### Build Pipeline:

```
Source Files → tsup → ESM + CJS + Types
     ↓
SCSS Files → Runtime Theme System
     ↓
JSDoc → TypeScript Definitions
```

## 3. Theme System Architecture

### Decision: Runtime Theme Registration

**Rationale:** Build-time themes prevent customization. Runtime system allows dynamic theme creation and sharing.

### Architecture:

```javascript
ThemeManager (Singleton)
    ├── register(name, config)
    ├── import(json)
    ├── export(name)
    ├── createFromCSS(css)
    └── applyTheme(name, target)
```

### Theme Format:

```javascript
{
  name: "theme-name",
  extends: "parent-theme",  // Optional inheritance
  colors: {
    bg: "#color",
    surface: "#color",
    text: "#color"
  },
  dimensions: {
    "wheel-size": 240,
    spacing: 12
  },
  typography: {
    "font-family": "..."
  }
}
```

### CSS Variable Mapping:

- Colors → `--wh-{key}`
- Dimensions → `--wh-{key}`
- Typography → `--wh-{key}`

## 4. Framework Integration Strategy

### Decision: Wrapper Components with Hooks

**Rationale:** Native wrappers provide idiomatic APIs for each framework while maintaining a single core implementation.

### React Strategy:

- **Pattern:** Functional component with hooks
- **Ref Forwarding:** Yes, with imperative handle
- **Controlled/Uncontrolled:** Both patterns supported
- **Events:** onChange/onInput with synthetic events
- **Theme Hook:** `useWhickerTheme()` for theme management

### Vue Strategy:

- **Vue 3:** Composition API with setup()
- **Vue 2:** Options API with compatibility layer
- **v-model:** Full support for two-way binding
- **Events:** Standard Vue event emission
- **Reactivity:** Props watching for updates

### Angular Strategy:

- **Pattern:** Component with ControlValueAccessor
- **Forms:** Reactive and template-driven support
- **Change Detection:** OnPush compatible
- **Two-way Binding:** [(ngModel)] support

### Shared Implementation:

```javascript
// Core factory function handles all frameworks
createWhickerPicker(container, options) → {
  setValue(), getValue(), setTheme(),
  setFormat(), destroy(), on(), off()
}
```

## 5. Development & Deployment

### Testing Strategy:

- **Keep Jest:** Already configured and working
- **Add Visual Tests:** Playwright for regression testing
- **Coverage Target:** 80% for critical paths

### Demo Deployment:

- **Platform:** GitHub Pages
- **Build:** Vite for fast development
- **URL:** https://astromash.github.io/whicker
- **Remove:** Wrangler/Cloudflare configuration

### Package Distribution:

- **NPM Package:** `whicker`
- **CDN:** via unpkg and jsDelivr
- **Source:** Include in package for debugging
- **License:** MIT

## 6. Performance Optimizations

### Bundle Size:

- Target: < 50KB minified
- Strategy: Tree-shaking, no dependencies
- CSS: Runtime injection to avoid duplication

### Runtime Performance:

- Canvas caching for color wheel
- RAF throttling for interactions
- ResizeObserver with debouncing
- Passive event listeners

## 7. Implementation Priority

### Phase 1: Core Refactoring

1. Simplify project structure ✅
2. Create build configuration ✅
3. Implement theme system ✅
4. Remove console.log statements

### Phase 2: Features

1. Runtime theme registration
2. Framework wrappers
3. Accessibility enhancements
4. Performance optimizations

### Phase 3: Polish

1. Documentation updates
2. Demo site improvements
3. Testing coverage
4. NPM publishing setup

## 8. Breaking Changes

### From Current Implementation:

1. **Theme System:** `generated-styles.js` → `ThemeManager`
2. **Imports:** Package paths changed
3. **API:** Theme registration is now runtime

### Migration Path:

```javascript
// Old
import { whickerStyles } from './generated-styles.js';

// New
import { ThemeManager } from 'whicker/themes';
ThemeManager.register('custom', {...});
```

## 9. Future Considerations

### Potential Additions:

- TypeScript rewrite (v2.0)
- Web Components v2 with slots
- Color palette generation
- A11y color contrast checker
- Figma/Sketch plugins

### Not Implementing Now:

- IIFE build (not needed)
- UMD format (use ESM/CJS)
- IE11 support (EOL)
- Server-side rendering (client-only)

## Conclusion

These architectural decisions provide a solid foundation for modernizing Whicker while maintaining backward compatibility where possible. The focus is on runtime flexibility, developer experience, and performance.

### Success Metrics:

- ✅ Single package structure
- ✅ < 50KB bundle size
- ✅ Runtime theme system
- ✅ Framework agnostic
- ✅ Zero dependencies
- ✅ Full accessibility
- ✅ TypeScript ready

### Next Steps:

Sonnet should implement the SOW.md tasks using these architectural decisions as the foundation. All ambiguous decisions have been resolved in favor of simplicity and modern best practices.

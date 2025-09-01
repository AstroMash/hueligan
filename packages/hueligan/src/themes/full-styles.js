// Complete runtime styles for Whicker (temporary fix until build process generates this)
export const fullWhickerStyles = `
.whicker-container {
    background: var(--wh-bg);
    border-radius: var(--wh-radius);
    padding: var(--wh-spacing);
    font-family: var(--wh-font-family);
    color: var(--wh-text);
    box-shadow: var(--wh-shadow);
}

.whicker-controls {
    display: flex;
    flex-direction: column;
    gap: var(--wh-spacing);
}

.whicker-controls-group {
    display: flex;
    gap: var(--wh-spacing);
    align-items: flex-start;
}

.whicker-wheel-control {
    position: relative;
    width: var(--wh-wheel-size);
    height: var(--wh-wheel-size);
    flex-shrink: 0;
}

.whicker-wheel-control canvas,
.whicker-wheel-control .wheel-canvas {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    cursor: crosshair;
}

.whicker-brightness-control {
    width: var(--wh-brightness-width);
    height: var(--wh-wheel-size);
    flex-shrink: 0;
}

.whicker-brightness-control canvas,
.whicker-brightness-control .brightness-canvas {
    width: 100%;
    height: 100%;
    border-radius: var(--wh-radius-sm);
    cursor: ns-resize;
}

.whicker-input-controls {
    background: var(--wh-surface);
    border-radius: var(--wh-radius-sm);
    overflow: hidden;
    width: var(--wh-input-width);
}

.whicker-input-controls-tab-headers {
    display: flex;
    align-items: center;
    position: relative;
    background: var(--wh-surface);
    border-bottom: 1px solid var(--wh-border);
    min-height: calc(var(--wh-input-height) * 0.9);
}

.whicker-input-controls-tab-headers button {
    flex: 1;
    background: transparent;
    border: none;
    padding: calc(var(--wh-spacing) * 0.75);
    color: var(--wh-text-secondary);
    font-size: calc(var(--wh-wheel-size) * 0.056);
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    font-family: var(--wh-font-family);
}

.whicker-input-controls-tab-headers button[data-tab].selected {
    background: var(--wh-surface-raised);
    color: var(--wh-text);
}

.whicker-input-controls-tabs {
    padding: calc(var(--wh-spacing) * 0.5);
    background: var(--wh-surface);
}

.whicker-input-controls-tab {
    display: none;
    flex-direction: column;
    gap: calc(var(--wh-spacing) * 0.25);
}

.whicker-input-controls-tab.selected {
    display: flex;
}

.range-input-control,
.text-input-control {
    position: relative;
    height: var(--wh-input-height);
    background: var(--wh-surface-raised);
    border: 2px solid var(--wh-border);
    border-radius: var(--wh-radius-sm);
    overflow: hidden;
    cursor: ew-resize;
}

.text-input-control {
    cursor: text;
}

.range-input-details-block,
.text-input-details-block {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 calc(var(--wh-spacing) * 0.75);
    pointer-events: none;
}

.range-input-label,
.range-input-value,
.text-input-label,
.text-input-value {
    font-size: calc(var(--wh-wheel-size) * 0.056);
    font-weight: 500;
    color: var(--wh-text);
    font-family: var(--wh-font-family);
}

.text-input-value {
    font-family: monospace;
}

.range-input-enter-block,
.text-input-enter-block {
    position: absolute;
    inset: 0;
    display: none;
}

.range-input-enter-block input,
.text-input-enter-block input {
    width: 100%;
    height: 100%;
    background: transparent;
    border: none;
    color: var(--wh-text);
    text-align: center;
    font-size: calc(var(--wh-wheel-size) * 0.056);
    font-family: var(--wh-font-family);
    outline: none;
    padding: 0 calc(var(--wh-spacing) * 0.75);
}

.whicker-alpha-input.whicker-hidden,
.whicker-hexa-input.whicker-hidden {
    display: none;
}

.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}

/* CSS Variables */
:root {
    --wh-bg: #1a1b1f;
    --wh-surface: #25262b;
    --wh-surface-raised: #2c2e33;
    --wh-text: #f8f9fa;
    --wh-text-secondary: #adb5bd;
    --wh-border: #373a40;
    --wh-focus-ring: #4c9aff;
    --wh-wheel-size: 215px;
    --wh-brightness-width: calc(var(--wh-wheel-size) * 0.074);
    --wh-spacing: calc(var(--wh-wheel-size) * 0.074);
    --wh-input-width: calc(var(--wh-wheel-size) * 1.3);
    --wh-input-height: calc(var(--wh-wheel-size) * 0.167);
    --wh-radius: 12px;
    --wh-radius-sm: 6px;
    --wh-font-family: system-ui, -apple-system, sans-serif;
    --wh-shadow: 0 2px 4px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.08);
}

[data-whicker-theme='dark'] {
    --wh-bg: #1a1b1f;
    --wh-surface: #25262b;
    --wh-surface-raised: #2c2e33;
    --wh-text: #f8f9fa;
    --wh-text-secondary: #adb5bd;
    --wh-border: #373a40;
    --wh-focus-ring: #4c9aff;
}

[data-whicker-theme='light'] {
    --wh-bg: #fafaf9;
    --wh-surface: #ffffff;
    --wh-surface-raised: #ffffff;
    --wh-text: #1c1c1e;
    --wh-text-secondary: #6e6e73;
    --wh-border: #e5e5e7;
    --wh-focus-ring: #0066ff;
}

[data-whicker-theme='ocean'] {
    --wh-bg: #0f172a;
    --wh-surface: #1e293b;
    --wh-surface-raised: #334155;
    --wh-text: #e2e8f0;
    --wh-text-secondary: #94a3b8;
    --wh-border: #334155;
    --wh-focus-ring: #3b82f6;
}

[data-whicker-theme='forest'] {
    --wh-bg: #14532d;
    --wh-surface: #166534;
    --wh-surface-raised: #15803d;
    --wh-text: #f0fdf4;
    --wh-text-secondary: #bbf7d0;
    --wh-border: #22c55e;
    --wh-focus-ring: #22c55e;
}

[data-whicker-theme='sunset'] {
    --wh-bg: #7c2d12;
    --wh-surface: #9a3412;
    --wh-surface-raised: #c2410c;
    --wh-text: #fed7aa;
    --wh-text-secondary: #fdba74;
    --wh-border: #f97316;
    --wh-focus-ring: #f97316;
}

[data-whicker-theme='lavender'] {
    --wh-bg: #581c87;
    --wh-surface: #7c3aed;
    --wh-surface-raised: #8b5cf6;
    --wh-text: #f3e8ff;
    --wh-text-secondary: #d8b4fe;
    --wh-border: #a855f7;
    --wh-focus-ring: #a855f7;
}
`;

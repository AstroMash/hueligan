// The bar, then the picker, so both are in reach at once
const stack = (host) => `
    ${host} .blendalism { grid-template-columns: minmax(0, 1fr); gap: 16px; padding: 16px; }
    ${host} .panel { display: contents; }
    ${host} .panel > * { order: 2; }
    ${host} .preview, ${host} .track { order: 0; }
    ${host} .picker { order: 1; justify-self: center; max-width: 100%; margin: -8px 0; }
    ${host} .css { order: 3; padding: 0; }
    ${host} .printed .css { margin: 0; padding: 6px; }
`;

// The --hg- colors are Hueligan's, so its themes work here too
export const styles = `
:host {
    --hg-bg: #1a1b1f;
    --hg-surface: #25262b;
    --hg-surface-raised: #2c2e33;
    --hg-text: #f8f9fa;
    --hg-text-secondary: #adb5bd;
    --hg-border: #373a40;
    --hg-focus-ring: #4c9aff;
    --checks: repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 12px 12px;
    display: block;
    max-width: 720px;
    container-type: inline-size;
}
:host([hidden]) { display: none; }

*, *::before, *::after { box-sizing: border-box; }

.blendalism {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
    padding: 8px;
    background: var(--hg-bg);
    border-radius: 12px;
    box-shadow: 0 2px 4px rgb(0 0 0 / .04), 0 4px 12px rgb(0 0 0 / .08);
    color: var(--hg-text);
    font: 14px/1.4 var(--hg-font-family, system-ui, -apple-system, 'Segoe UI', sans-serif);
}
.blendalism[inert] { opacity: .5; }

/* The picker brings its own padding, and the card its own shadow */
hueligan-picker { display: block; --hg-shadow: none; }

.panel { display: grid; gap: 16px; min-width: 0; padding: 12px; }

button, input, select { color: inherit; font: inherit; }
button { cursor: pointer; }
:focus-visible { outline: 2px solid var(--hg-focus-ring); outline-offset: 2px; }

.box, .button {
    height: 34px;
    background: var(--hg-surface);
    border: 1px solid var(--hg-border);
    border-radius: 6px;
}
.box { width: 100%; min-width: 0; padding: 0 8px; }
.box[aria-invalid='true'] { border-color: #e5484d; }
.box option { background: var(--hg-surface); color: var(--hg-text); }
.button { padding: 0 12px; white-space: nowrap; }
.button:hover { background: var(--hg-surface-raised); border-color: var(--hg-text-secondary); }
.button:disabled { opacity: .4; cursor: not-allowed; }

/* The gradient, and where its center is */
.preview {
    position: relative;
    height: 160px;
    background: var(--checks);
    border-radius: 6px;
    overflow: hidden;
}
.paint { position: absolute; inset: 0; }
.center {
    position: absolute;
    width: 22px;
    height: 22px;
    background: rgb(255 255 255 / .25);
    border: 2px solid #fff;
    border-radius: 50%;
    box-shadow: 0 0 0 1px rgb(0 0 0 / .5), inset 0 0 0 1px rgb(0 0 0 / .5);
    transform: translate(-50%, -50%);
    cursor: move;
    touch-action: none;
}

/* The bar with the stops on it */
.track {
    position: relative;
    height: 24px;
    margin: 0 10px;
    background: var(--checks);
    border-radius: 6px;
    cursor: copy;
    touch-action: none;
}
.track .paint { left: -10px; right: -10px; border-radius: 6px; }
.stop {
    position: absolute;
    top: 50%;
    width: 18px;
    height: 34px;
    padding: 0;
    background: linear-gradient(var(--color), var(--color)), var(--checks);
    border: 3px solid #fff;
    border-radius: 6px;
    box-shadow: 0 0 0 1px rgb(0 0 0 / .5), 0 1px 4px rgb(0 0 0 / .4);
    transform: translate(-50%, -50%);
    cursor: ew-resize;
    touch-action: none;
}
.stop[aria-current='true'] { z-index: 1; box-shadow: 0 0 0 3px var(--hg-focus-ring), 0 1px 4px rgb(0 0 0 / .4); }

.row { display: flex; flex-wrap: wrap; align-items: end; gap: 10px; }
.field { display: grid; flex: 1 1 74px; gap: 4px; color: var(--hg-text-secondary); font-size: 12px; }
.field .box { color: var(--hg-text); font-size: 14px; }
.wide { flex-basis: 130px; }

.types { display: flex; width: 100%; padding: 3px; background: var(--hg-surface); border-radius: 8px; }
.types label { position: relative; flex: 1; padding: 5px 0; border-radius: 6px; color: var(--hg-text-secondary); text-align: center; }
.types label:has(:checked) { background: var(--hg-surface-raised); box-shadow: inset 0 0 0 1px var(--hg-border); color: var(--hg-text); font-weight: 600; }
.types label:has(:focus-visible) { outline: 2px solid var(--hg-focus-ring); }
.types input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }

.dial {
    position: relative;
    flex: none;
    width: 34px;
    height: 34px;
    background: var(--hg-surface);
    border: 1px solid var(--hg-border);
    border-radius: 50%;
    cursor: grab;
    touch-action: none;
}
.dial::before {
    content: '';
    position: absolute;
    top: 3px;
    left: calc(50% - 4px);
    width: 8px;
    height: 8px;
    background: var(--hg-text);
    border-radius: 50%;
}

.list { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
.list li { display: grid; grid-template-columns: 34px minmax(0, 1fr) 84px 34px; gap: 8px; }
.swatch {
    width: 34px;
    height: 34px;
    padding: 0;
    background: linear-gradient(var(--color), var(--color)), var(--checks);
    border: 1px solid var(--hg-border);
    border-radius: 6px;
}
.swatch[aria-pressed='true'] { box-shadow: 0 0 0 2px var(--hg-bg), 0 0 0 4px var(--hg-focus-ring); }
.percent { position: relative; }
.percent .box { padding-right: 22px; }
.percent::after { content: '%'; position: absolute; top: 7px; right: 9px; color: var(--hg-text-secondary); pointer-events: none; }
.remove { padding: 0; font-size: 18px; line-height: 1; }

.presets { display: flex; flex-wrap: wrap; gap: 8px; }
.preset { width: 40px; height: 34px; padding: 0; border: 1px solid var(--hg-border); border-radius: 6px; }

.css { display: grid; grid-column: 1 / -1; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; padding: 4px 12px 12px; }
.css .box { font-family: ui-monospace, Consolas, monospace; font-size: 13px; }
.problem { grid-column: 1 / -1; margin: 0; color: var(--hg-text); font-size: 13px; }
.problem::before { content: '⚠ '; }

[hidden] { display: none !important; }

/* A small picker leaves room for the panel beside it for longer */
@container (max-width: 520px) { ${stack(':host')} }
@container (max-width: 620px) { ${stack(":host(:not([size='small']))")} }
@media (pointer: coarse) {
    .stop { width: 24px; height: 40px; }
    .box, .button, .swatch, .dial, .preset { height: 40px; }
    .swatch, .dial { width: 40px; }
    .list li { grid-template-columns: 40px minmax(0, 1fr) 84px 40px; }
    .percent::after { top: 10px; }
    .box, .field .box, .css .box { font-size: 16px; }
}
`;

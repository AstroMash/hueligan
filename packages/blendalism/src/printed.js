// The look of Wheatpaste and Carbon Copy: paper, heavy ink, and shadows with no blur

const MONO = "'Spline Sans Mono Variable', 'Spline Sans Mono', ui-monospace, Consolas, monospace";

export const printedStyles = `
.printed {
    border: 2px solid var(--hg-border);
    border-radius: 3px;
    box-shadow: 5px 5px 0 var(--hg-border);
}
.printed :is(.box, .button, .dial, .swatch, .preset) { border-width: 1.5px; }
.printed :is(.box, .button, .swatch, .preset, .stop, .preview, .track .paint) { border-radius: 3px; }
.printed :is(.button, .field, .types label) { font-weight: 700; }
.printed .box, .printed .percent::after { font-family: ${MONO}; font-weight: 500; }
.printed .field { color: var(--hg-text); }
.printed .field:has([name='shape']) { flex-basis: 96px; }
.printed :is(.preview, .track .paint) { box-shadow: 0 0 0 1.5px var(--hg-border); }

.printed .stop { border-width: 2px; border-color: var(--hg-bg); box-shadow: 0 0 0 1.5px var(--hg-border); }
.printed .stop[aria-current='true'] { box-shadow: 0 0 0 4px var(--hg-border); }

.printed .types { padding: 0; border: 1.5px solid var(--hg-border); border-radius: 3px; overflow: hidden; }
.printed .types label { padding: 6px 0; border-radius: 0; color: var(--hg-text); }
.printed .types label + label { border-left: 1.5px solid var(--hg-border); }
.printed .types label:has(:checked) { background: var(--hg-text); box-shadow: none; color: var(--hg-bg); }
.printed .types label:has(:focus-visible) { outline-color: var(--hg-bg); outline-offset: -5px; }
.printed .types label:has(:focus-visible):not(:has(:checked)) { outline-color: var(--hg-text); }

.printed :is(.button, .preset) {
    box-shadow: 2px 2px 0 var(--hg-border);
    transition: transform 80ms, box-shadow 80ms;
}
.printed .button:hover { background: var(--hg-surface); border-color: var(--hg-border); }
.printed :is(.button, .preset):hover:enabled { box-shadow: 3px 3px 0 var(--hg-border); transform: translate(-1px, -1px); }
.printed :is(.button, .preset):active:enabled { box-shadow: none; transform: translate(2px, 2px); }

/* What it's all for, so it stands out */
.printed .css {
    margin: 4px 12px 12px;
    padding: 6px;
    background: var(--hg-text);
    border-radius: 3px;
    color: var(--hg-bg);
}
.printed .css .box { background: none; border-color: transparent; color: inherit; font-family: ${MONO}; }
.printed .css .box[aria-invalid='true'] { border-color: currentColor; }
.printed .css :focus-visible { outline-color: var(--hg-bg); outline-offset: -2px; }
.printed .css .button { background: var(--hg-bg); border-color: var(--hg-bg); color: var(--hg-text); }
.printed .css .button, .printed .css .button:hover:enabled { box-shadow: none; transform: none; }
.printed .css .button:hover { background: var(--hg-surface); }
.printed .css .button:active:enabled { transform: translate(1px, 1px); }
.printed .css .button:focus-visible { outline-color: var(--hg-text); outline-offset: -5px; }
.printed .problem { padding: 0 8px 4px; color: inherit; }

@media (prefers-reduced-motion: reduce) {
    .printed .button.button, .printed .preset.preset { transform: none; transition: none; }
}
`;

// The picker's own fields are in its shadow root, where the styles above don't reach
const pickerStyles = `
:host([data-printed]) {
    .hueligan-square, .hueligan-slider, .hueligan-preview, .brightness-canvas { box-shadow: 0 0 0 1.5px var(--hg-border); }
    .hueligan-thumb { box-shadow: 0 0 0 1.5px #100f0d; }

    .hueligan-input-controls { background: none; overflow: visible; }
    .hueligan-input-controls-tab-headers { background: none; border: 0; }
    .hueligan-input-controls-tabs { padding: 6px 0 0; background: none; }
    .hueligan-input-controls-tab.selected { gap: 6px; }
    .hueligan-input-controls-tab-headers button[data-tab] {
        border-radius: 3px;
        color: var(--hg-text);
        font-size: max(13px, calc(var(--hg-wheel-size) * .056));
        font-weight: 700;
        transition: none;
        &:hover { background: var(--hg-surface-raised); }
        &:focus { outline: none; }
        &:focus-visible { outline: 2px solid var(--hg-focus-ring); outline-offset: 2px; }
        &.selected { background: var(--hg-text); color: var(--hg-bg); }
        &.selected::after { content: none; }
    }

    .range-input-control, .text-input-control {
        background: var(--hg-surface);
        border-width: 1.5px;
        &:hover { transform: none; box-shadow: none; }
    }
    .hueligan-alpha-input:not(.hueligan-hidden) { margin-top: 6px; }
    .range-input-control--focused, .text-input-control--focused { box-shadow: none; }

    /* The bar fills what's between the name and the number */
    .range-input-details-block { justify-content: start; padding: 0 44px 0 34px; }
    .range-input-progress {
        position: static;
        flex: none;
        height: 56%;
        background: var(--hg-surface-raised);
        opacity: 1;
    }
    .range-input-label { position: absolute; left: 10px; }
    .range-input-value { position: absolute; right: 10px; }
    .range-input-label, .text-input-label { font-weight: 700; }
    .range-input-value, .text-input-value { font-family: ${MONO}; font-weight: 600; }
    .range-input-label, .text-input-label, .range-input-value, .text-input-value, input {
        font-size: max(13px, calc(var(--hg-wheel-size) * .056));
    }
}
`;

let sheet;

/**
 * Gives the picker the printed look, or takes it away.
 * @param {HTMLElement} picker
 * @param {boolean} on
 */
export function printPicker(picker, on) {
    picker.toggleAttribute('data-printed', on);
    // An adopted sheet stays when the picker rebuilds itself, as it does after being moved
    const root = picker.shadowRoot;
    if (!on || !root?.adoptedStyleSheets) return;
    if (!sheet) {
        sheet = new CSSStyleSheet();
        sheet.replaceSync(pickerStyles);
    }
    if (!root.adoptedStyleSheets.includes(sheet)) root.adoptedStyleSheets.push(sheet);
}

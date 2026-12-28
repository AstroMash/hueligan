// The editor's half of Hueligan's printed look: heavy ink, square corners, and shadows with no blur

const MONO = "'Spline Sans Mono Variable', 'Spline Sans Mono', ui-monospace, Consolas, monospace";

export const printedStyles = `
.printed {
    --edge: var(--hg-edge, var(--hg-border));
    --selected: var(--hg-selected, var(--hg-text));
    --on-selected: var(--hg-selected-text, var(--hg-bg));
    border: 2px solid var(--edge);
    border-radius: 3px;
    box-shadow: var(--hg-shadow);
}
/* The picker is part of the card, so it goes without a frame */
.printed hueligan-picker { --hg-edge-width: 0px; --hg-stripe-display: none; }

/* A shirt's stripe, as on the picker */
.striped::before {
    content: '';
    grid-column: 1 / -1;
    order: -1;
    height: 10px;
    margin: 0 4px 4px;
    background: linear-gradient(120deg, var(--hg-stripe) calc(100% - 54px), transparent 0 calc(100% - 49px), var(--hg-stripe) 0 calc(100% - 38px), transparent 0 calc(100% - 33px), var(--hg-stripe) 0 calc(100% - 22px), transparent 0 calc(100% - 17px), var(--hg-accent) 0 calc(100% - 6px), transparent 0);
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
.printed .types label:has(:checked) { background: var(--selected); box-shadow: none; color: var(--on-selected); }
.printed .types label:has(:focus-visible) { outline-color: var(--on-selected); outline-offset: -5px; }
.printed .types label:has(:focus-visible):not(:has(:checked)) { outline-color: var(--hg-text); }

.printed :is(.button, .preset) {
    box-shadow: 2px 2px 0 var(--edge);
    transition: transform 80ms, box-shadow 80ms;
}
.printed .button:hover { background: var(--hg-surface); border-color: var(--hg-border); }
.printed :is(.button, .preset):hover:enabled { box-shadow: 3px 3px 0 var(--edge); transform: translate(-1px, -1px); }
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

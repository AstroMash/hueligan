import { act, createRef } from 'react';
import { createRoot } from 'react-dom/client';
import { GradientEditor } from '../src/adapters/react.js';

const RED = 'linear-gradient(90deg, #FF0000 0%, #0000FF 100%)';
const FLIPPED = 'linear-gradient(90deg, #0000FF 0%, #FF0000 100%)';

beforeAll(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    globalThis.structuredClone ??= (value) => JSON.parse(JSON.stringify(value));
});
beforeEach(() => (document.body.innerHTML = '<div id="app"></div>'));

test('React: takes a gradient, gives one back, and leaves cleanly', () => {
    const root = createRoot(document.getElementById('app'));
    const editor = createRef();
    const values = [];
    const show = (props) =>
        act(() =>
            root.render(
                <GradientEditor
                    ref={editor}
                    className="mine"
                    onChange={(gradient) => values.push(gradient.value)}
                    {...props}
                />,
            ),
        );

    show({ value: RED, theme: 'light', presets: [] });
    const element = editor.current;
    expect(element.value).toBe(RED);
    expect(element.parentElement.className).toBe('mine');
    expect(element.shadowRoot.querySelector('.presets').hidden).toBe(true);

    act(() => element.shadowRoot.querySelector('[data-do=flip]').click());
    expect(values).toEqual([FLIPPED]);

    show({ value: RED, theme: 'light', disabled: true });
    show({ value: FLIPPED, disabled: false });
    expect(editor.current).toBe(element);
    expect(element.value).toBe(FLIPPED);
    expect(element.getAttribute('theme')).toBeNull();
    expect(values).toHaveLength(1);

    act(() => root.unmount());
    expect(document.querySelector('blendalism-editor')).toBeNull();
});

import { createPicker } from '../src/factory.js';

test('a picker on the page brings its styles, once', () => {
    const first = document.createElement('div');
    const second = document.createElement('div');
    document.body.append(first, second);
    createPicker(first);
    createPicker(second);

    const sheets = document.querySelectorAll('#hueligan-runtime-styles');
    expect(sheets).toHaveLength(1);
    expect(sheets[0].textContent).toContain('.hueligan-container');
});

test('the styles leave the rest of the page alone', () => {
    createPicker(document.body.appendChild(document.createElement('div')));
    const css = document.querySelector('#hueligan-runtime-styles').textContent;
    expect(css).not.toMatch(/:root|(^|[},])\s*(\*|body|html|button|input|canvas)\b/);
});

test('the theme menu only shows when asked for', () => {
    const page = document.body.appendChild(document.createElement('div'));
    const plain = createPicker(page);
    expect(page.querySelector('.hueligan-theme-selector')).toBeNull();
    plain.destroy();

    createPicker(page, { showThemeSelector: true });
    expect(page.querySelector('.hueligan-theme-selector')).not.toBeNull();
});

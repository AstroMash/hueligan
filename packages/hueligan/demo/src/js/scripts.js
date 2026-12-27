// Demo page functionality (separate from Hueligan theming)
import { ThemeManager } from 'hueligan-src/themes/theme-manager.js';

let demoTheme = 'light';
document.body.dataset.theme = demoTheme;

// Get DOM elements
const picker = document.getElementById('picker');
const hexValue = document.getElementById('hex-value');
const rgbValue = document.getElementById('rgb-value');
const hslValue = document.getElementById('hsl-value');
const hsvValue = document.getElementById('hsv-value');
const demoThemeToggle = document.getElementById('demo-theme-toggle');
const copyNotification = document.getElementById('copy-notification');
const eventConsole = document.getElementById('event-console');
const clearConsoleBtn = document.getElementById('clear-console');

// Option controls
const nativePickerInput = document.getElementById('native-picker');
const hueliganThemeSelect = document.getElementById('hueligan-theme');
const formatSelect = document.getElementById('format');
const modeSelect = document.getElementById('mode');
const shapeSelect = document.getElementById('shape');
const sizeSelect = document.getElementById('size');
const alphaCheckbox = document.getElementById('alpha');
const disabledCheckbox = document.getElementById('disabled');

// Populate theme selector dynamically from ThemeManager
function populateThemeSelector() {
    hueliganThemeSelect.innerHTML = ''; // Clear existing options

    const themes = ThemeManager.getThemeNames();
    themes.sort();

    themes.forEach((name) => {
        const option = document.createElement('option');
        option.value = name;

        const displayName = name
            .replace(/-/g, ' ')
            .replace(/\b\w/g, (l) => l.toUpperCase())
            .replace(' 2', ' (Alt)'); // Handle renamed duplicates
        option.textContent = displayName;
        if (name === 'dark') option.selected = true;
        hueliganThemeSelect.appendChild(option);
    });
}

// Initialize theme selector after a short delay to ensure themes are registered
setTimeout(populateThemeSelector, 100);

// Initialize picker with default values
updateDisplay();

// Event logging
let eventCount = 0;
const MAX_CONSOLE_ENTRIES = 20;

function logEvent(eventType, data) {
    eventCount++;

    const li = document.createElement('li');
    li.className = 'console-entry';
    li.innerHTML = `
    <span class="event-number">${eventCount}</span>
    <span class="event-type">${eventType}</span>
    <span class="event-data">${JSON.stringify(data, null, 2)}</span>
  `;

    eventConsole.insertBefore(li, eventConsole.firstChild);

    // Limit console entries
    while (eventConsole.children.length > MAX_CONSOLE_ENTRIES) {
        eventConsole.removeChild(eventConsole.lastChild);
    }
}

// Listen to picker events
picker.addEventListener('hueligan:change', (e) => {
    logEvent('hueligan:change', e.detail);
    updateDisplay(e.detail);
});

picker.addEventListener('hueligan:input', (e) => {
    logEvent('hueligan:input', e.detail);
    updateDisplay(e.detail);
});

// Update color values display
function updateDisplay(data) {
    if (!data) {
        try {
            data = picker.getValue();
            if (!data) return;
        } catch (err) {
            return; // Component not ready
        }
    }

    hexValue.textContent = data.hex;
    rgbValue.textContent = `${data.rgb[0]}, ${data.rgb[1]}, ${data.rgb[2]}`;
    hslValue.textContent = `${data.hsl[0]}, ${data.hsl[1]}%, ${data.hsl[2]}%`;
    hsvValue.textContent = `${data.hsv[0]}, ${data.hsv[1]}%, ${data.hsv[2]}%`;
}

// Copy functionality
document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
        const format = btn.dataset.format;
        const data = picker.getValue();
        let textToCopy = '';

        switch (format) {
            case 'hex':
                textToCopy = data.hex;
                break;
            case 'rgb':
                textToCopy = `rgb(${data.rgb[0]}, ${data.rgb[1]}, ${data.rgb[2]})`;
                break;
            case 'hsl':
                textToCopy = `hsl(${data.hsl[0]}, ${data.hsl[1]}%, ${data.hsl[2]}%)`;
                break;
            case 'hsv':
                textToCopy = `hsv(${data.hsv[0]}, ${data.hsv[1]}%, ${data.hsv[2]}%)`;
                break;
        }

        try {
            await navigator.clipboard.writeText(textToCopy);
            showCopyNotification();
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = textToCopy;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            showCopyNotification();
        }
    });
});

function showCopyNotification() {
    copyNotification.classList.add('show');
    setTimeout(() => {
        copyNotification.classList.remove('show');
    }, 2000);
}

// Option controls
nativePickerInput.addEventListener('input', (e) => {
    picker.setValue(e.target.value);
});

hueliganThemeSelect.addEventListener('change', (e) => {
    picker.setTheme(e.target.value);
});

formatSelect.addEventListener('change', (e) => {
    picker.setAttribute('format', e.target.value);
});

modeSelect.addEventListener('change', (e) => {
    picker.setAttribute('mode', e.target.value);
});

shapeSelect.addEventListener('change', (e) => {
    picker.setAttribute('shape', e.target.value);
});

sizeSelect.addEventListener('change', (e) => {
    picker.setAttribute('size', e.target.value);
});

alphaCheckbox.addEventListener('change', (e) => {
    if (e.target.checked) {
        picker.setAttribute('alpha', '');
    } else {
        picker.removeAttribute('alpha');
    }
});

disabledCheckbox.addEventListener('change', (e) => {
    if (e.target.checked) {
        picker.setAttribute('disabled', '');
    } else {
        picker.removeAttribute('disabled');
    }
});

// Demo theme toggle (separate from Hueligan theme)
let isDarkDemoTheme = demoTheme === 'dark';
demoThemeToggle.addEventListener('click', () => {
    isDarkDemoTheme = !isDarkDemoTheme;
    demoTheme = isDarkDemoTheme ? 'dark' : 'light';
    document.body.dataset.theme = demoTheme;

    // Update toggle icon
    demoThemeToggle.textContent = isDarkDemoTheme ? '☀️' : '🌙';

    // Add spinning animation
    demoThemeToggle.classList.add('spinning');
    setTimeout(() => {
        demoThemeToggle.classList.remove('spinning');
    }, 400);
});

// Clear console
clearConsoleBtn.addEventListener('click', () => {
    eventConsole.innerHTML = '';
    eventCount = 0;
});

// Initialize display
updateDisplay();

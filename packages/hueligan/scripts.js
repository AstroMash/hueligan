// Demo page theme (separate from picker theme)
let demoTheme = 'light';
document.body.dataset.theme = demoTheme;

// Initialize color picker with its own theme system
let colorPicker = new Whicker({
    container: document.querySelector('.picker-section'),
    theme: 'dark', // Default picker theme - independent of demo theme
});

// DOM elements
const colorSwatchStrip = document.querySelector('.color-swatch-strip');
const hexValue = document.getElementById('hex-value');
const rgbValue = document.getElementById('rgb-value');
const hslValue = document.getElementById('hsl-value');
const hsvValue = document.getElementById('hsv-value');
const themeToggle = document.getElementById('theme-toggle');
const copyNotification = document.getElementById('copy-notification');

// Set initial color to a nice blue
colorPicker.color.h = 227;
colorPicker.color.s = 84;
colorPicker.color.v = 92;
colorPicker.color.a = 255;
colorPicker.update();

// Update display when color changes
colorPicker.on('change', function (color) {
    const rgba = color.toRGBa();
    const hsla = color.toHSLa();
    const hsva = color.toHSVa();

    // Update swatch strip
    colorSwatchStrip.style.setProperty(
        '--current-swatch-color',
        rgba.toString()
    );

    // Update color values
    hexValue.textContent = color.toHEX();
    rgbValue.textContent = `${Math.round(rgba[0])}, ${Math.round(
        rgba[1]
    )}, ${Math.round(rgba[2])}`;
    hslValue.textContent = `${Math.round(hsla[0])}, ${Math.round(
        hsla[1]
    )}%, ${Math.round(hsla[2])}%`;
    hsvValue.textContent = `${Math.round(hsva[0])}, ${Math.round(
        hsva[1]
    )}%, ${Math.round(hsva[2])}%`;
});

// Copy to clipboard functionality
document.querySelectorAll('.color-value').forEach((element) => {
    element.addEventListener('click', async () => {
        const format = element.dataset.format;
        let textToCopy = '';

        switch (format) {
            case 'hex':
                textToCopy = colorPicker.color.toHEX();
                break;
            case 'rgb':
                const rgba = colorPicker.color.toRGBa();
                textToCopy = `rgb(${Math.round(rgba[0])}, ${Math.round(
                    rgba[1]
                )}, ${Math.round(rgba[2])})`;
                break;
            case 'hsl':
                const hsla = colorPicker.color.toHSLa();
                textToCopy = `hsl(${Math.round(hsla[0])}, ${Math.round(
                    hsla[1]
                )}%, ${Math.round(hsla[2])}%)`;
                break;
            case 'hsv':
                const hsva = colorPicker.color.toHSVa();
                textToCopy = `hsv(${Math.round(hsva[0])}, ${Math.round(
                    hsva[1]
                )}%, ${Math.round(hsva[2])}%)`;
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

// Show copy notification
function showCopyNotification() {
    copyNotification.classList.add('show');
    setTimeout(() => {
        copyNotification.classList.remove('show');
    }, 2000);
}

// Demo page theme toggle functionality (independent of picker theme)
let isDarkDemoTheme = demoTheme === 'dark';
themeToggle.addEventListener('click', () => {
    // Add spinning class for animation
    themeToggle.classList.add('spinning');

    isDarkDemoTheme = !isDarkDemoTheme;
    demoTheme = isDarkDemoTheme ? 'dark' : 'light';
    document.body.dataset.theme = demoTheme;
    
    // Note: No longer changing picker theme - it's independent

    // Toggle the dark-mode class for rotation state
    if (isDarkDemoTheme) {
        themeToggle.classList.add('dark-mode');
    } else {
        themeToggle.classList.remove('dark-mode');
    }

    // Remove spinning class after animation completes
    setTimeout(() => {
        themeToggle.classList.remove('spinning');
    }, 400);
});

// Initialize display
function initializeDisplay() {
    const initialColor = colorPicker.color;
    const initialRgba = initialColor.toRGBa();
    const initialHsla = initialColor.toHSLa();
    const initialHsva = initialColor.toHSVa();

    colorSwatchStrip.style.setProperty(
        '--current-swatch-color',
        initialRgba.toString()
    );

    hexValue.textContent = initialColor.toHEX();
    rgbValue.textContent = `${Math.round(initialRgba[0])}, ${Math.round(
        initialRgba[1]
    )}, ${Math.round(initialRgba[2])}`;
    hslValue.textContent = `${Math.round(initialHsla[0])}, ${Math.round(
        initialHsla[1]
    )}%, ${Math.round(initialHsla[2])}%`;
    hsvValue.textContent = `${Math.round(initialHsva[0])}, ${Math.round(
        initialHsva[1]
    )}%, ${Math.round(initialHsva[2])}%`;
}
initializeDisplay();

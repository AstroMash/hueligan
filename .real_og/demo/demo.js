document.addEventListener('DOMContentLoaded', () => {
    const container = document.querySelector('.slicker');

    const slicker = new Slicker({
        container: container,
        initialValues: {
            gradient: {
                stops: [
                    [[0, 0, 255, 1], 0], // Blue
                    [[255, 0, 0, 1], 50], // Red
                    [[0, 255, 0, 1], 100], // Green
                ],
                type: 'linear-gradient',
                angle: 90,
            },
            color: 'rgba(3, 147, 175, 1)',
        },
        callbacks: {
            onPickerInit: ({ color }) => {
                console.log('onPickerInit called with:', color);
                document.body.style.background = color.hex;
            },
            onPickerChange: ({ color }) => {
                document.body.style.background = color.hex;
            },
            onGradientInit: ({ gradient }) => {
                document.body.style.background = gradient.string;
            },
            onGradientChange: ({ gradient }) => {
                document.body.style.background = gradient.string;
            },
        },
    });
});

// // Example of adding a new color stop after 2 seconds
// setTimeout(() => {
//     slicker.addColorStop([255, 255, 0, 1], 75); // Yellow at 75%
//     console.log('Added yellow color stop');
// }, 2000);

// // Example of changing the gradient type after 4 seconds
// setTimeout(() => {
//     slicker.setGradientType('radial-gradient');
//     console.log('Changed to radial gradient');
// }, 4000);

// // Example of changing the angle (only applicable for linear gradients) after 6 seconds
// setTimeout(() => {
//     slicker.setGradientType('linear-gradient');
//     slicker.setAngle(45);
//     console.log('Changed to linear gradient with 45 degree angle');
// }, 6000);

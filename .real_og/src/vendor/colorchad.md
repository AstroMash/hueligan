## Features

### Module Definition (IIFE)

The entire code is wrapped inside an Immediately Invoked Function Expression (IIFE) to prevent polluting the global namespace.

It supports CommonJS, AMD, and browser global environments.

### Helper Functions

- createElement: Simplifies DOM element creation and appending to a parent.
- partial: Implements partial function application, allowing pre-filling some function arguments.
- createLabeledInput: Creates a labeled input field with a unique identifier.
- createLabel & createInput: Helper functions to create label and input elements, respectively.
- clamp, setLeftPercentage, setTopPercentage, setBackground: Utility functions to manipulate CSS properties and ensure values stay within desired ranges.
- padStringToLength: Pads a string with a specified character until it reaches the desired length.
- isArray, isString, isDefined, isFunction: Type-checking utility functions.
- filterTruthy, validateAll: Functions to filter and validate arrays.

### Utilities and Extras Objects

- utilities: Contains utility functions for DOM manipulation and styling.
- extras: Defines additional functionalities (extras) such as currentColor, fields, hex, alpha, and close. Each extra has a corresponding function that handles specific features of the color picker.

### Color Picker Factory (colorchad)

- colorchad Function: Validates the presence of necessary callbacks (init, xy, z). If valid, returns a function to create a color picker instance.
- colorchad.rgb & colorchad.hsl: Define configurations for RGB and HSL color models, respectively. Each configuration specifies how to initialize the color model, handle XY slider changes, and manage hue/lightness adjustments.

### DragJS Module (dragjs)

- Handles the creation and management of draggable sliders (xyslider for 2D sliders and slider for single-axis sliders).
- initializeDrag: Sets up drag event listeners for touch and mouse events.
- createXYSlider & createSlider: Functions to create and configure XY and single-dimensional sliders.
- wrapCallbacks: Ensures that callbacks have access to the pointer element during events.

### Extras Registration

- colorchad.registerExtra: Allows users to register additional extras beyond the built-in ones.
- Registering Built-in Extras: Iterates over the extras object and registers each extra with the colorchad factory.

### Creating the Color Picker Instance (createColorPicker)

- createColorPicker: Initializes the color picker within a specified container, sets up sliders, handles events, and integrates extras.
- Event Handling: Manages color changes, updates the display, and triggers callbacks based on user interactions.

## Usage

Here's how you might use `colorchad` to create an RGB color picker:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>colorchad Example</title>
    <link rel="stylesheet" href="colorchad.css"> <!-- Ensure you include the necessary CSS -->
</head>
<body>
    <div id="color-picker-container"></div>
    <div class="js-controls"></div>

    <script src="path/to/onecolor.js"></script>
    <script src="path/to/dragjs.js"></script>
    <script src="path/to/colorchad.js"></script>
    <script>
        // Initialize the RGB color picker
        var colorPicker = colorchad.rgb("#color-picker-container", function(color) {
            console.log('Selected Color:', color.hex());
            // You can update other elements or perform actions based on the selected color here
        });

        // Optionally, register extras
        colorjoe.registerExtra('hex', function(container, callbacks) {
            return createHexField(container, callbacks);
        });

        colorjoe.registerExtra('close', function(container, callbacks) {
            return createCloseButton(container, callbacks);
        });

        // Show the color picker
        colorPicker.show();
    </script>
</body>
</html>
```

In this example, we create an RGB color picker using `colorchad.rgb` and set up event handling to log the selected color to the console. We also register two extras: `hex` for displaying the hex value and `close` for adding a close button to the color picker. Finally, we call `show()` to display the color picker in the specified container.

## Notes

### Dependencies

Ensure that you include the `onecolor` and `dragjs` libraries before the `colorchad` script.
Include necessary CSS for proper styling of the color picker.

### Extras

`colorchad` supports registering extras such as hex input fields and close buttons. You can register additional extras as needed using the `colorchad.registerExtra` method.

### Customization

The color picker is highly customizable. You can adjust the configuration objects to modify its behavior, appearance, and functionality based on your application's requirements.

### Event Handling

The callbacks provided during initialization (e.g., `function(color) { ... }`) are invoked whenever the selected color changes. You can use these callbacks to update other parts of your application in real-time.

### Error Handling

The code includes console warnings for missing elements or invalid configurations to aid in debugging.

### Modularity

`colorchad` is modular, making it easier to maintain, extend, and integrate into various projects.

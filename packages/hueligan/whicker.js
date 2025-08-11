'use strict';

function Whicker(options = {}) {
    // Color class for handling color conversions and storage
    function Color(hue = 360, saturation = 0, value = 100, alpha = 255) {
        this.h = hue;
        this.s = saturation;
        this.v = value;
        this.a = alpha;

        Object.assign(Color.prototype, {
            fromHSVa(hue = 0, saturation = 0, value = 0, alpha = 255) {
                this.h = hue;
                this.s = saturation;
                this.v = value;
                this.a = alpha;
            },

            toHSVa() {
                let formatter =
                    (values, toString) =>
                    (precision = -1) =>
                        toString(
                            ~precision
                                ? values.map((v) =>
                                      Number(v.toFixed(precision))
                                  )
                                : values
                        );
                let values = [this.h, this.s, this.v, this.a];
                values.toString = formatter(
                    values,
                    (v) => `hsva(${v[0]}, ${v[1]}%, ${v[2]}%, ${v[3] / 255})`
                );
                return values;
            },

            fromHSLa(hue = 0, saturation = 0, lightness = 0, alpha = 255) {
                let hsv = Utils.hslToHsv(hue, saturation, lightness);
                this.h = hsv[0];
                this.s = hsv[1];
                this.v = hsv[2];
                this.a = alpha;
            },

            toHSLa() {
                let formatter =
                    (values, toString) =>
                    (precision = -1) =>
                        toString(
                            ~precision
                                ? values.map((v) =>
                                      Number(v.toFixed(precision))
                                  )
                                : values
                        );
                let values = [
                    ...Utils.hsvToHsl(this.h, this.s, this.v),
                    this.a,
                ];
                values.toString = formatter(
                    values,
                    (v) => `hsla(${v[0]}, ${v[1]}%, ${v[2]}%, ${v[3] / 255})`
                );
                return values;
            },

            fromRGBa(red = 0, green = 0, blue = 0, alpha = 255) {
                let hsv = Utils.rgbToHsv(red, green, blue);
                if (hsv != null) {
                    this.h = hsv[0];
                    this.s = hsv[1];
                    this.v = hsv[2];
                    this.a = alpha;
                } else {
                    console.error('Error while parsing rgb into hsv');
                }
            },

            toRGBa() {
                let formatter =
                    (values, toString) =>
                    (precision = -1) =>
                        toString(
                            ~precision
                                ? values.map((v) =>
                                      Number(v.toFixed(precision))
                                  )
                                : values
                        );
                let values = [
                    ...Utils.hsvToRgb(this.h, this.s, this.v),
                    this.a,
                ];
                values.toString = formatter(
                    values,
                    (v) =>
                        `rgba(${Math.round(v[0])}, ${Math.round(
                            v[1]
                        )}, ${Math.round(v[2])}, ${v[3] / 255})`
                );
                return values;
            },

            fromHEX(hex) {
                let rgb = Utils.hexToRgb(hex);
                let hsv = Utils.rgbToHsv(rgb[0], rgb[1], rgb[2]);
                this.h = hsv[0];
                this.s = hsv[1];
                this.v = hsv[2];
                // Keep existing alpha value when converting from hex
            },

            toHEX() {
                let hex = Utils.hsvToHex(this.h, this.s, this.v);
                return `#${hex.join('').toUpperCase()}`;
            },

            fromHEXA(hex) {
                let rgba = Utils.hexaToRgba(hex);
                let hsv = Utils.rgbToHsv(rgba[0], rgba[1], rgba[2]);
                this.h = hsv[0];
                this.s = hsv[1];
                this.v = hsv[2];
                this.a = rgba[3];
            },

            toHEXA() {
                let hex = Utils.hsvToHex(this.h, this.s, this.v);
                let alphaHex = Math.round(this.a).toString(16).padStart(2, '0');
                return `#${hex
                    .join('')
                    .toUpperCase()}${alphaHex.toUpperCase()}`;
            },
        });

        this.dispose = function () {
            for (var property in this) {
                delete this[property];
            }
        };
    }

    // Color wheel control for hue and saturation selection
    function ColorWheelControl() {
        let mouseDownHandler,
            mouseMoveHandler,
            mouseUpHandler,
            touchStartHandler,
            keyDownHandler;
        let colorWheelImage;
        let wheelContainer = colorPickerInstance.root.querySelector(
            '.whicker-wheel-control'
        );
        let wheelCanvas = wheelContainer.querySelector('canvas');
        let wheelThumb = wheelContainer.querySelector(
            '.whicker-wheel-control-thumb'
        );
        let isDragging = false;
        let resizeObserver = null;
        let rafId = null;
        let self = this;
        let eventCallbacks = { change: [] };

        this.values = {};

        // Hue property with getter/setter
        let hueValue = colorPickerInstance.color.h;
        Object.defineProperty(this.values, 'hue', {
            get: function () {
                return hueValue;
            },
            set: function (value) {
                if (value > 360) value = 360;
                if (value < 0) value = 0;
                hueValue = value;
                self.update();
                triggerEvent('change', self.values);
            },
            enumerable: true,
            configurable: true,
        });

        // Saturation property with getter/setter
        let saturationValue = colorPickerInstance.color.s;
        Object.defineProperty(this.values, 'saturation', {
            get: function () {
                return saturationValue;
            },
            set: function (value) {
                if (value > 100) value = 100;
                if (value < 0) value = 0;
                saturationValue = value;
                self.update();
                triggerEvent('change', self.values);
            },
            enumerable: true,
            configurable: true,
        });

        let triggerEvent = function (eventName, ...args) {
            eventCallbacks[eventName].forEach((callback) =>
                callback(...args, self)
            );
        };

        this.on = function (eventName, callback) {
            eventCallbacks[eventName].push(callback);
            return this;
        };

        this.off = function (eventName, callback) {
            const callbacks = eventCallbacks[eventName] || [];
            const index = callbacks.indexOf(callback);
            if (~index) callbacks.splice(index, 1);
            return this;
        };

        let initialize = function () {
            setupAccessibility();
            generateColorWheel(() => {
                renderCanvas();
                updateThumbPosition();
                bindEvents();
                setupResizeObserver();
                if (colorPickerInstance.debug) drawDebugInfo();
            });
        };

        let setupAccessibility = function () {
            // Add ARIA attributes for wheel control
            wheelCanvas.setAttribute('role', 'slider');
            wheelCanvas.setAttribute('tabindex', '0');
            wheelCanvas.setAttribute(
                'aria-label',
                'Color hue and saturation selector'
            );
            wheelCanvas.setAttribute('aria-valuemin', '0');
            wheelCanvas.setAttribute('aria-valuemax', '360');
            wheelCanvas.setAttribute(
                'aria-valuenow',
                Math.round(colorPickerInstance.color.h)
            );
            wheelCanvas.setAttribute(
                'aria-valuetext',
                `Hue: ${Math.round(
                    colorPickerInstance.color.h
                )}°, Saturation: ${Math.round(colorPickerInstance.color.s)}%`
            );

            // Add thumb accessibility
            wheelThumb.setAttribute('role', 'slider');
            wheelThumb.setAttribute('tabindex', '-1');
            wheelThumb.setAttribute('aria-hidden', 'true');
        };

        let setupResizeObserver = function () {
            if (window.ResizeObserver) {
                resizeObserver = new ResizeObserver((entries) => {
                    if (!isDragging) {
                        requestAnimationFrame(() => {
                            renderCanvas();
                            updateThumbPosition();
                        });
                    }
                });
                resizeObserver.observe(wheelContainer);
            }
        };

        let generateColorWheel = function (callback) {
            let tempCanvas = document.createElement('canvas');
            tempCanvas.height = tempCanvas.width = 512;
            let context = tempCanvas.getContext('2d');
            let centerX = tempCanvas.width / 2;
            let stepSize = 1 / centerX;

            context.clearRect(0, 0, tempCanvas.width, tempCanvas.height);

            let radius = centerX;
            let centerY = centerX;

            // Draw color wheel segments
            for (let angle = 0; angle < 360; angle += stepSize) {
                let radians = (angle * (2 * Math.PI)) / 360;
                let x = radius * Math.cos(radians);
                let y = radius * Math.sin(radians);
                context.strokeStyle = 'hsl(' + angle + ', 100%, 50%)';
                context.beginPath();
                context.moveTo(centerX, centerX);
                context.lineTo(centerY + x, centerY + y);
                context.stroke();
            }

            // Add saturation gradient
            let gradient = context.createRadialGradient(
                centerY,
                centerY,
                0,
                centerY,
                centerY,
                centerX
            );
            gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            context.fillStyle = gradient;
            context.beginPath();
            context.arc(centerY, centerY, centerX, 0, 2 * Math.PI, true);
            context.closePath();
            context.fill();

            // Add border
            context.beginPath();
            context.strokeStyle = 'rgb(38, 41, 50)';
            context.arc(centerY, centerY, centerX, 0, 2 * Math.PI);
            context.stroke();

            colorWheelImage = new Image();
            colorWheelImage.onload = function () {
                callback();
            };
            colorWheelImage.src = tempCanvas.toDataURL();
        };

        let renderCanvas = function () {
            let bounds = Utils.getBoundingBox(wheelCanvas);

            // DPR-aware canvas sizing
            const dpr = window.devicePixelRatio || 1;
            wheelCanvas.width = bounds.width * dpr;
            wheelCanvas.height = bounds.height * dpr;
            wheelCanvas.style.width = bounds.width + 'px';
            wheelCanvas.style.height = bounds.height + 'px';

            let context = wheelCanvas.getContext('2d');
            context.scale(dpr, dpr);

            // Rotate canvas for proper orientation
            context.translate(bounds.width / 2, bounds.height / 2);
            context.rotate((90 * Math.PI) / 180);
            context.translate(-bounds.width / 2, -bounds.height / 2);

            // Clip to circle
            context.beginPath();
            context.arc(
                bounds.width / 2,
                bounds.width / 2,
                bounds.width / 2,
                0,
                2 * Math.PI
            );
            context.clip();
            context.closePath();

            // Create checkerboard pattern for transparency
            let checkerboard = document.createElement('canvas');
            let checkerSize = 10;
            checkerboard.width = 2 * checkerSize;
            checkerboard.height = 2 * checkerSize;
            let checkerContext = checkerboard.getContext('2d');
            let lightColor = 'rgba(255, 255, 255, 1)';
            let darkColor = 'rgba(205, 205,205, 1)';

            checkerContext.beginPath();
            checkerContext.fillStyle = lightColor;
            checkerContext.fillRect(0, 0, checkerSize, checkerSize);
            checkerContext.closePath();

            checkerContext.beginPath();
            checkerContext.fillStyle = darkColor;
            checkerContext.fillRect(checkerSize, 0, checkerSize, checkerSize);
            checkerContext.closePath();

            checkerContext.beginPath();
            checkerContext.fillStyle = darkColor;
            checkerContext.fillRect(0, checkerSize, checkerSize, checkerSize);
            checkerContext.closePath();

            checkerContext.beginPath();
            checkerContext.fillStyle = lightColor;
            checkerContext.fillRect(
                checkerSize,
                checkerSize,
                checkerSize,
                checkerSize
            );
            checkerContext.closePath();

            let pattern = context.createPattern(checkerboard, 'repeat');
            context.beginPath();
            context.fillStyle = pattern;
            context.fillRect(0, 0, bounds.width, bounds.height);
            context.closePath();

            // Apply brightness filter and alpha
            context.filter = 'brightness(' + colorPickerInstance.color.v + '%)';
            context.beginPath();
            context.strokeStyle = 'rgb(217, 214, 205)';
            context.arc(
                bounds.width / 2,
                bounds.width / 2,
                bounds.width / 2,
                0,
                2 * Math.PI
            );
            context.stroke();
            context.closePath();
            context.globalAlpha = colorPickerInstance.color.a / 255;
            context.drawImage(
                colorWheelImage,
                0,
                0,
                bounds.width,
                bounds.height
            );
        };

        let updateThumbPosition = function () {
            let canvasBounds = Utils.getBoundingBox(wheelCanvas);
            let thumbBounds = Utils.getBoundingBox(wheelThumb);
            let rgb = Utils.hsvToRgb(
                colorPickerInstance.color.h,
                colorPickerInstance.color.s,
                colorPickerInstance.color.v
            );

            wheelThumb.style.backgroundColor =
                'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')';

            if (!isDragging) {
                wheelThumb.style.left =
                    canvasBounds.width / 2 +
                    (canvasBounds.width / 2 / 100) *
                        colorPickerInstance.color.s *
                        Math.cos(
                            Utils.degreesToRadians(
                                colorPickerInstance.color.h + 90
                            )
                        ) -
                    thumbBounds.width / 2 +
                    'px';
                wheelThumb.style.top =
                    canvasBounds.height / 2 +
                    (canvasBounds.width / 2 / 100) *
                        colorPickerInstance.color.s *
                        Math.sin(
                            Utils.degreesToRadians(
                                colorPickerInstance.color.h + 90
                            )
                        ) -
                    thumbBounds.height / 2 +
                    'px';
            }

            wheelThumb.dataset.value1 = colorPickerInstance.color.h;
            wheelThumb.dataset.value2 = colorPickerInstance.color.s;

            // Update ARIA attributes
            wheelCanvas.setAttribute(
                'aria-valuenow',
                Math.round(colorPickerInstance.color.h)
            );
            wheelCanvas.setAttribute(
                'aria-valuetext',
                `Hue: ${Math.round(
                    colorPickerInstance.color.h
                )}°, Saturation: ${Math.round(colorPickerInstance.color.s)}%`
            );
        };

        let bindEvents = function () {
            mouseDownHandler = function (event) {
                if (document.selection) {
                    document.selection.empty();
                } else {
                    window.getSelection().removeAllRanges();
                }
                isDragging = true;
            };
            wheelThumb.addEventListener('mousedown', mouseDownHandler, true);
            wheelThumb.addEventListener('touchstart', mouseDownHandler, true);

            touchStartHandler = function (event) {
                if (document.selection) {
                    document.selection.empty();
                } else {
                    window.getSelection().removeAllRanges();
                }
                isDragging = true;
                handleColorSelection(event);
            };
            wheelCanvas.addEventListener('mousedown', touchStartHandler, true);
            wheelCanvas.addEventListener('touchstart', touchStartHandler, true);

            // Keyboard navigation handler for color wheel
            keyDownHandler = function (event) {
                let hueStep = event.shiftKey ? 10 : 1;
                let satStep = event.shiftKey ? 10 : 1;
                let handled = false;

                switch (event.key) {
                    case 'ArrowRight':
                        event.preventDefault();
                        self.values.hue = Math.min(
                            360,
                            self.values.hue + hueStep
                        );
                        handled = true;
                        break;
                    case 'ArrowLeft':
                        event.preventDefault();
                        self.values.hue = Math.max(
                            0,
                            self.values.hue - hueStep
                        );
                        handled = true;
                        break;
                    case 'ArrowUp':
                        event.preventDefault();
                        self.values.saturation = Math.min(
                            100,
                            self.values.saturation + satStep
                        );
                        handled = true;
                        break;
                    case 'ArrowDown':
                        event.preventDefault();
                        self.values.saturation = Math.max(
                            0,
                            self.values.saturation - satStep
                        );
                        handled = true;
                        break;
                }

                if (handled) {
                    // Announce change to screen readers
                    announceValueChange();
                }
            };
            wheelCanvas.addEventListener('keydown', keyDownHandler, true);

            mouseMoveHandler = function (event) {
                if (isDragging) {
                    event.preventDefault();
                    event.stopImmediatePropagation();
                    handleColorSelection(event);
                }
            };
            document.addEventListener('mousemove', mouseMoveHandler, true);
            document.addEventListener('touchmove', mouseMoveHandler, {
                passive: false,
            });

            mouseUpHandler = function (event) {
                isDragging = false;
            };
            document.addEventListener('mouseup', mouseUpHandler, true);
            document.addEventListener('touchend', mouseUpHandler, true);
        };

        // Throttled color selection with RAF
        let handleColorSelection = function (event) {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
                performColorSelection(event);
                rafId = null;
            });
        };

        let performColorSelection = function (event) {
            let pageX = event.touches ? event.touches[0].pageX : event.pageX;
            let pageY = event.touches ? event.touches[0].pageY : event.pageY;
            let canvasBounds = Utils.getBoundingBox(wheelCanvas);
            let thumbBounds = Utils.getBoundingBox(wheelThumb);
            let radius = canvasBounds.width / 2;
            let centerX = canvasBounds.left + canvasBounds.width / 2;
            let centerY = canvasBounds.top + canvasBounds.height / 2;

            let angle =
                (360 * Math.atan2(pageY - centerY, pageX - centerX)) /
                    (2 * Math.PI) -
                90;
            if (angle < 0) angle += 360;

            let distance = Math.sqrt(
                (pageX - centerX) * (pageX - centerX) +
                    (pageY - centerY) * (pageY - centerY)
            );

            if (distance > radius) {
                wheelThumb.style.left =
                    canvasBounds.width / 2 +
                    radius * Math.cos(Utils.degreesToRadians(angle + 90)) -
                    thumbBounds.width / 2 +
                    'px';
                wheelThumb.style.top =
                    canvasBounds.height / 2 +
                    radius * Math.sin(Utils.degreesToRadians(angle + 90)) -
                    thumbBounds.height / 2 +
                    'px';
            } else {
                wheelThumb.style.left =
                    pageX - canvasBounds.left - thumbBounds.width / 2 + 'px';
                wheelThumb.style.top =
                    pageY - canvasBounds.top - thumbBounds.height / 2 + 'px';
            }

            // Recalculate bounds after moving thumb
            canvasBounds = Utils.getBoundingBox(wheelCanvas);
            thumbBounds = Utils.getBoundingBox(wheelThumb);

            let deltaX =
                canvasBounds.left +
                canvasBounds.width / 2 -
                (thumbBounds.left + thumbBounds.width / 2);
            let deltaY =
                canvasBounds.top +
                canvasBounds.height / 2 -
                (thumbBounds.top + thumbBounds.height / 2);
            let thumbDistance = Math.sqrt(
                Math.pow(deltaX, 2) + Math.pow(deltaY, 2)
            );
            let hue = angle;
            let saturation = Math.min(
                100,
                Math.ceil((thumbDistance / radius) * 100)
            );

            self.values.hue = hue;
            self.values.saturation = saturation;
            wheelThumb.dataset.value1 = hue;
            wheelThumb.dataset.value2 = saturation;
            triggerEvent('change', self.values);
        };

        let announceValueChange = function () {
            // Create temporary element for screen reader announcement
            let announcement = document.createElement('div');
            announcement.setAttribute('aria-live', 'polite');
            announcement.setAttribute('aria-atomic', 'true');
            announcement.className = 'sr-only';
            announcement.textContent = `Hue: ${Math.round(
                self.values.hue
            )}°, Saturation: ${Math.round(self.values.saturation)}%`;
            document.body.appendChild(announcement);

            setTimeout(() => {
                if (document.body.contains(announcement)) {
                    document.body.removeChild(announcement);
                }
            }, 1000);
        };

        let unbindEvents = function () {
            wheelThumb.removeEventListener(
                'mousedown',
                mouseDownHandler,
                false
            );
            wheelThumb.removeEventListener(
                'touchstart',
                mouseDownHandler,
                false
            );
            wheelCanvas.removeEventListener(
                'mousedown',
                touchStartHandler,
                false
            );
            wheelCanvas.removeEventListener(
                'touchstart',
                touchStartHandler,
                false
            );
            wheelCanvas.removeEventListener('keydown', keyDownHandler, false);
            document.removeEventListener('mousemove', mouseMoveHandler, false);
            document.removeEventListener('touchmove', mouseMoveHandler, false);
            document.removeEventListener('mouseup', mouseUpHandler, false);
            document.removeEventListener('touchend', mouseUpHandler, false);
        };

        let drawDebugInfo = function () {
            let canvasBounds = Utils.getBoundingBox(wheelCanvas);
            let thumbBounds = Utils.getBoundingBox(wheelThumb);
            let context = wheelCanvas.getContext('2d');
            context.globalAlpha = 1;

            let radius = canvasBounds.width / 2;
            let thumbX = thumbBounds.left + thumbBounds.width / 2;
            let thumbY = thumbBounds.top + thumbBounds.height / 2;
            let centerX = canvasBounds.left + canvasBounds.width / 2;
            let centerY = canvasBounds.top + canvasBounds.height / 2;
            let angle =
                (360 * Math.atan2(thumbY - centerY, thumbX - centerX)) /
                    (2 * Math.PI) -
                90;
            if (angle < 0) angle += 360;

            let deltaX =
                canvasBounds.left +
                canvasBounds.width / 2 -
                (thumbBounds.left + thumbBounds.width / 2);
            let deltaY =
                canvasBounds.top +
                canvasBounds.height / 2 -
                (thumbBounds.top + thumbBounds.height / 2);
            let distance = Math.sqrt(Math.pow(deltaX, 2) + Math.pow(deltaY, 2));

            if (distance > 0) {
                // Draw debug line
                context.beginPath();
                context.setLineDash([3, 3]);
                context.moveTo(canvasBounds.width / 2, canvasBounds.height / 2);
                context.lineTo(
                    canvasBounds.width / 2 +
                        Math.cos(Utils.degreesToRadians(angle)) * distance,
                    canvasBounds.height / 2 +
                        Math.sin(Utils.degreesToRadians(angle)) * distance
                );
                context.strokeStyle = 'rgba(0,0,0,0.5)';
                context.stroke();
                context.closePath();

                // Draw debug arc
                let patternCanvas = document.createElement('canvas');
                patternCanvas.width = 20;
                patternCanvas.height = 20;
                let patternContext = patternCanvas.getContext('2d');
                patternContext.beginPath();
                let transparent = 'transparent';
                let gray = 'rgba(0,0,0,0.1)';
                let lines = 20;
                for (let i = 0; i < lines; i++) {
                    let lineHeight = 2;
                    patternContext.beginPath();
                    patternContext.strokeStyle = i % 2 ? transparent : gray;
                    patternContext.lineWidth = lineHeight;
                    patternContext.moveTo(0, i * lineHeight + lineHeight / 2);
                    patternContext.lineTo(100, i * lineHeight + lineHeight / 2);
                    patternContext.stroke();
                }
                patternContext.closePath();

                let pattern = context.createPattern(patternCanvas, 'repeat');
                context.beginPath();
                context.setLineDash([3, 3]);
                context.moveTo(canvasBounds.width / 2, canvasBounds.height / 2);
                context.arc(
                    canvasBounds.width / 2,
                    canvasBounds.height / 2,
                    Math.min(radius / 2, distance),
                    0,
                    Utils.degreesToRadians(angle),
                    false
                );
                context.closePath();
                context.strokeStyle = 'rgba(0,0,0,0.2)';
                context.fillStyle = pattern;
                context.fill();
                context.stroke();

                // Reset rotation for text
                context.translate(
                    canvasBounds.width / 2,
                    canvasBounds.height / 2
                );
                context.rotate((-90 * Math.PI) / 180);
                context.translate(
                    -canvasBounds.width / 2,
                    -canvasBounds.height / 2
                );

                // Draw debug text
                context.beginPath();
                context.font = '8px serif';
                context.fillStyle = 'rgba(0,0,0,0.8)';
                context.fillText(
                    'H: ' +
                        Math.ceil(Math.min(360, colorPickerInstance.color.h)),
                    canvasBounds.width / 2 - 8,
                    16
                );
                context.closePath();

                context.beginPath();
                context.font = '8px serif';
                context.fillStyle = 'rgba(0,0,0,0.8)';
                context.fillText(
                    'S: ' +
                        Math.ceil(Math.min(100, colorPickerInstance.color.s)),
                    canvasBounds.width / 2 - 8,
                    canvasBounds.height - 20 + 8
                );
                context.closePath();
            }
        };

        this.update = function (skipRender) {
            renderCanvas();
            updateThumbPosition();
            if (colorPickerInstance.debug) drawDebugInfo();
        };

        this.dispose = function () {
            unbindEvents();

            // Dispose ResizeObserver
            if (resizeObserver) {
                resizeObserver.disconnect();
                resizeObserver = null;
            }

            // Cancel any pending RAF
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }

            // Clear all references
            mouseDownHandler = null;
            touchStartHandler = null;
            mouseMoveHandler = null;
            mouseUpHandler = null;
            keyDownHandler = null;
            hueValue = null;
            saturationValue = null;
            wheelContainer = null;
            wheelCanvas = null;
            wheelThumb = null;
            isDragging = null;
            self = null;
            colorWheelImage = null;
            initialize = null;
            generateColorWheel = null;
            renderCanvas = null;
            updateThumbPosition = null;
            bindEvents = null;
            unbindEvents = null;
            drawDebugInfo = null;
            performColorSelection = null;
            announceValueChange = null;
            setupAccessibility = null;
            setupResizeObserver = null;
            handleColorSelection = null;

            for (var property in this) {
                delete this[property];
            }
        };

        initialize();
    }

    // Brightness control for value selection
    function BrightnessControl() {
        let mouseDownHandler,
            mouseMoveHandler,
            mouseUpHandler,
            touchStartHandler,
            keyDownHandler;
        let brightnessContainer = colorPickerInstance.root.querySelector(
            '.whicker-brightness-control'
        );
        let brightnessCanvas = brightnessContainer.querySelector('canvas');
        let brightnessThumb = brightnessContainer.querySelector(
            '.whicker-brightness-control-thumb'
        );
        let isDragging = false;
        let resizeObserver = null;
        let rafId = null;
        let self = this;
        let eventCallbacks = { change: [] };
        let brightnessValue = colorPickerInstance.color.v;

        Object.defineProperty(self, 'value', {
            get: function () {
                return brightnessValue;
            },
            set: function (value) {
                if (value > 100) value = 100;
                if (value < 0) value = 0;
                brightnessValue = value;
                self.update();
                triggerEvent('change', self.value);
            },
            enumerable: true,
            configurable: true,
        });

        let triggerEvent = function (eventName, ...args) {
            eventCallbacks[eventName].forEach((callback) =>
                callback(...args, self)
            );
        };

        this.on = function (eventName, callback) {
            eventCallbacks[eventName].push(callback);
            return this;
        };

        this.off = function (eventName, callback) {
            const callbacks = eventCallbacks[eventName] || [];
            const index = callbacks.indexOf(callback);
            if (~index) callbacks.splice(index, 1);
            return this;
        };

        let initialize = function () {
            setupAccessibility();
            renderCanvas();
            updateThumbPosition();
            bindEvents();
            setupResizeObserver();
            if (colorPickerInstance.debug) drawDebugInfo();
        };

        let setupAccessibility = function () {
            // Add ARIA attributes for brightness control
            brightnessCanvas.setAttribute('role', 'slider');
            brightnessCanvas.setAttribute('tabindex', '0');
            brightnessCanvas.setAttribute('aria-label', 'Brightness control');
            brightnessCanvas.setAttribute('aria-orientation', 'vertical');
            brightnessCanvas.setAttribute('aria-valuemin', '0');
            brightnessCanvas.setAttribute('aria-valuemax', '100');
            brightnessCanvas.setAttribute(
                'aria-valuenow',
                Math.round(brightnessValue)
            );
            brightnessCanvas.setAttribute(
                'aria-valuetext',
                `Brightness: ${Math.round(brightnessValue)}%`
            );

            // Add thumb accessibility
            brightnessThumb.setAttribute('role', 'slider');
            brightnessThumb.setAttribute('tabindex', '-1');
            brightnessThumb.setAttribute('aria-hidden', 'true');
        };

        let setupResizeObserver = function () {
            if (window.ResizeObserver) {
                resizeObserver = new ResizeObserver((entries) => {
                    if (!isDragging) {
                        requestAnimationFrame(() => {
                            renderCanvas();
                            updateThumbPosition();
                        });
                    }
                });
                resizeObserver.observe(brightnessContainer);
            }
        };

        let renderCanvas = function () {
            let bounds = Utils.getBoundingBox(brightnessCanvas);

            // DPR-aware canvas sizing
            const dpr = window.devicePixelRatio || 1;
            brightnessCanvas.width = bounds.width * dpr;
            brightnessCanvas.height = bounds.height * dpr;
            brightnessCanvas.style.width = bounds.width + 'px';
            brightnessCanvas.style.height = bounds.height + 'px';

            let context = brightnessCanvas.getContext('2d');
            context.scale(dpr, dpr);

            let gradient = context.createLinearGradient(0, 0, 0, bounds.height);
            let topColor = Utils.hsvToRgb(
                colorPickerInstance.color.h,
                colorPickerInstance.color.s,
                100
            );
            let bottomColor = [0, 0, 0];

            gradient.addColorStop(
                0,
                'rgb(' +
                    topColor[0] +
                    ',' +
                    topColor[1] +
                    ',' +
                    topColor[2] +
                    ')'
            );
            gradient.addColorStop(
                1,
                'rgb(' +
                    bottomColor[0] +
                    ',' +
                    bottomColor[1] +
                    ',' +
                    bottomColor[2] +
                    ')'
            );

            context.fillStyle = gradient;
            context.fillRect(0, 0, bounds.width, bounds.height);
        };

        let updateThumbPosition = function () {
            let canvasBounds = Utils.getBoundingBox(brightnessCanvas);
            let thumbBounds = Utils.getBoundingBox(brightnessThumb);
            let rgb = Utils.hsvToRgb(
                colorPickerInstance.color.h,
                colorPickerInstance.color.s,
                colorPickerInstance.color.v
            );

            brightnessThumb.style.backgroundColor =
                'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')';
            brightnessThumb.style.left =
                canvasBounds.width / 2 - thumbBounds.width / 2 + 'px';

            if (!isDragging) {
                brightnessThumb.style.top =
                    -thumbBounds.height / 2 +
                    canvasBounds.height * ((100 - self.value) / 100) +
                    'px';
            }

            brightnessThumb.dataset.value = self.value;

            // Update ARIA attributes
            brightnessCanvas.setAttribute(
                'aria-valuenow',
                Math.round(self.value)
            );
            brightnessCanvas.setAttribute(
                'aria-valuetext',
                `Brightness: ${Math.round(self.value)}%`
            );
        };

        let bindEvents = function () {
            mouseDownHandler = function (event) {
                if (document.selection) {
                    document.selection.empty();
                } else {
                    window.getSelection().removeAllRanges();
                }
                isDragging = true;
            };
            brightnessThumb.addEventListener(
                'mousedown',
                mouseDownHandler,
                true
            );
            brightnessThumb.addEventListener(
                'touchstart',
                mouseDownHandler,
                true
            );

            touchStartHandler = function (event) {
                if (document.selection) {
                    document.selection.empty();
                } else {
                    window.getSelection().removeAllRanges();
                }
                isDragging = true;
                handleBrightnessSelection(event);
            };
            brightnessCanvas.addEventListener(
                'mousedown',
                touchStartHandler,
                true
            );
            brightnessCanvas.addEventListener(
                'touchstart',
                touchStartHandler,
                true
            );

            // Keyboard navigation handler
            keyDownHandler = function (event) {
                let step = event.shiftKey ? 10 : 1;
                let handled = false;

                switch (event.key) {
                    case 'ArrowUp':
                        event.preventDefault();
                        self.value = Math.min(100, self.value + step);
                        handled = true;
                        break;
                    case 'ArrowDown':
                        event.preventDefault();
                        self.value = Math.max(0, self.value - step);
                        handled = true;
                        break;
                }

                if (handled) {
                    // Announce change to screen readers
                    announceValueChange();
                }
            };
            brightnessCanvas.addEventListener('keydown', keyDownHandler, true);

            mouseMoveHandler = function (event) {
                if (isDragging) {
                    event.preventDefault();
                    event.stopImmediatePropagation();
                    handleBrightnessSelection(event);
                }
            };
            document.addEventListener('mousemove', mouseMoveHandler, true);
            document.addEventListener('touchmove', mouseMoveHandler, {
                passive: false,
            });

            mouseUpHandler = function (event) {
                isDragging = false;
            };
            document.addEventListener('mouseup', mouseUpHandler, true);
            document.addEventListener('touchend', mouseUpHandler, true);
        };

        // Throttled brightness selection with RAF
        let handleBrightnessSelection = function (event) {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
                performBrightnessSelection(event);
                rafId = null;
            });
        };

        let performBrightnessSelection = function (event) {
            let pageY = event.touches ? event.touches[0].pageY : event.pageY;
            let canvasBounds = Utils.getBoundingBox(brightnessCanvas);
            let thumbBounds = Utils.getBoundingBox(brightnessThumb);

            brightnessThumb.style.left =
                canvasBounds.width / 2 - thumbBounds.width / 2 + 'px';

            if (
                canvasBounds.top <= pageY + thumbBounds.height / 2 &&
                pageY + thumbBounds.height / 2 <=
                    canvasBounds.top + canvasBounds.height
            ) {
                brightnessThumb.style.top = pageY - canvasBounds.top + 'px';
            } else if (canvasBounds.top > pageY + thumbBounds.height / 2) {
                brightnessThumb.style.top = -thumbBounds.height / 2 + 'px';
            } else {
                brightnessThumb.style.top =
                    canvasBounds.height - thumbBounds.height / 2 + 'px';
            }

            // Recalculate bounds
            canvasBounds = Utils.getBoundingBox(brightnessCanvas);
            thumbBounds = Utils.getBoundingBox(brightnessThumb);

            let brightness =
                100 -
                ((thumbBounds.top + thumbBounds.height / 2 - canvasBounds.top) /
                    canvasBounds.height) *
                    100;
            self.value = brightness;
            brightnessThumb.dataset.value = brightness;
            triggerEvent('change', self.value);
        };

        let announceValueChange = function () {
            // Create temporary element for screen reader announcement
            let announcement = document.createElement('div');
            announcement.setAttribute('aria-live', 'polite');
            announcement.setAttribute('aria-atomic', 'true');
            announcement.className = 'sr-only';
            announcement.textContent = `Brightness: ${Math.round(self.value)}%`;
            document.body.appendChild(announcement);

            setTimeout(() => {
                if (document.body.contains(announcement)) {
                    document.body.removeChild(announcement);
                }
            }, 1000);
        };

        let unbindEvents = function () {
            brightnessThumb.removeEventListener(
                'mousedown',
                mouseDownHandler,
                false
            );
            brightnessThumb.removeEventListener(
                'touchstart',
                mouseDownHandler,
                false
            );
            brightnessCanvas.removeEventListener(
                'mousedown',
                touchStartHandler,
                false
            );
            brightnessCanvas.removeEventListener(
                'touchstart',
                touchStartHandler,
                false
            );
            brightnessCanvas.removeEventListener(
                'keydown',
                keyDownHandler,
                false
            );
            document.removeEventListener('mousemove', mouseMoveHandler, false);
            document.removeEventListener('touchmove', mouseMoveHandler, false);
            document.removeEventListener('mouseup', mouseUpHandler, false);
            document.removeEventListener('touchend', mouseUpHandler, false);
        };

        let drawDebugInfo = function () {
            let canvasBounds = Utils.getBoundingBox(brightnessCanvas);
            let thumbBounds = Utils.getBoundingBox(brightnessThumb);
            let distance =
                canvasBounds.top +
                canvasBounds.height -
                (thumbBounds.top + thumbBounds.height / 2);
            let context = brightnessCanvas.getContext('2d');

            if (distance > 0) {
                context.beginPath();
                context.setLineDash([3, 3]);
                context.moveTo(canvasBounds.width / 2, canvasBounds.height);
                context.lineTo(
                    canvasBounds.width / 2,
                    canvasBounds.height - distance
                );
                context.strokeStyle = 'rgba(0,0,0,0.5)';
                context.stroke();
                context.closePath();
            }
        };

        this.update = function (skipRender) {
            renderCanvas();
            updateThumbPosition();
            if (colorPickerInstance.debug) drawDebugInfo();
        };

        this.dispose = function () {
            unbindEvents();

            // Dispose ResizeObserver
            if (resizeObserver) {
                resizeObserver.disconnect();
                resizeObserver = null;
            }

            // Cancel any pending RAF
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }

            mouseDownHandler = null;
            mouseMoveHandler = null;
            mouseUpHandler = null;
            touchStartHandler = null;
            keyDownHandler = null;
            brightnessValue = null;
            brightnessContainer = null;
            brightnessCanvas = null;
            brightnessThumb = null;
            self = null;
            isDragging = null;
            initialize = null;
            renderCanvas = null;
            updateThumbPosition = null;
            bindEvents = null;
            unbindEvents = null;
            drawDebugInfo = null;
            performBrightnessSelection = null;
            announceValueChange = null;
            setupAccessibility = null;
            setupResizeObserver = null;
            handleBrightnessSelection = null;

            for (var property in this) {
                delete this[property];
            }
        };

        initialize();
    }

    // Range input control for numeric values with drag interaction
    function RangeInputControl(element) {
        this.root = element;
        this.min = Number(element.dataset.min);
        this.max = Number(element.dataset.max);
        this.step = Number(element.dataset.step) || 1;

        let mouseDownHandler,
            focusOutHandler,
            keyUpHandler,
            keyDownHandler,
            startX;
        let self = this;
        let rangeInput = element.querySelector('.range-input');
        let progressBar = element.querySelector('.range-input-progress');
        let valueDisplay = element.querySelector('.range-input-value');
        let cursorElement = document.createElement('div');
        let isClicked = false;
        let isDragging = false;
        let eventCallbacks = { focus: [], blur: [], change: [] };
        let inputValue = Number(element.dataset.value) || 0;

        Object.defineProperty(self, 'value', {
            get: function () {
                return inputValue;
            },
            set: function (value) {
                if (self.max != null && value > self.max) value = self.max;
                if (self.min != null && value < self.min) value = self.min;
                inputValue = Utils.round(
                    Number(value),
                    Utils.countDecimals(self.step)
                );
                rangeInput.value = inputValue;
                valueDisplay.innerHTML = inputValue;
                if (self.max != null) {
                    progressBar.style.width =
                        (inputValue / self.max) * 100 + '%';
                }

                // Update ARIA attributes
                self.root.setAttribute('aria-valuenow', inputValue);
                self.root.setAttribute('aria-valuetext', inputValue.toString());

                triggerEvent('change', self.value);
            },
            enumerable: true,
            configurable: true,
        });

        let isFocused = false;
        Object.defineProperty(self, 'isFocused', {
            get: function () {
                return isFocused;
            },
            set: function (value) {
                isFocused = value;
                if (isFocused) {
                    self.root.classList.add('range-input-control--focused');
                    triggerEvent('focus', self);
                } else {
                    triggerEvent('blur', self);
                    self.root.classList.remove('range-input-control--focused');
                }
            },
            enumerable: true,
            configurable: true,
        });

        let triggerEvent = function (eventName, ...args) {
            eventCallbacks[eventName].forEach((callback) =>
                callback(...args, self)
            );
        };

        this.on = function (eventName, callback) {
            eventCallbacks[eventName].push(callback);
            return this;
        };

        this.off = function (eventName, callback) {
            const callbacks = eventCallbacks[eventName] || [];
            const index = callbacks.indexOf(callback);
            if (~index) callbacks.splice(index, 1);
            return this;
        };

        let initialize = function () {
            setupAccessibility();
            rangeInput.value = self.value;
            valueDisplay.innerHTML = Number(self.value).toFixed(
                Utils.countDecimals(self.step)
            );
            if (self.max != null) {
                progressBar.style.width = (self.value / self.max) * 100 || 0;
            }
            cursorElement.classList.add('cursor-folding-screen');
            bindEvents();
        };

        let setupAccessibility = function () {
            // Add ARIA attributes to range input control
            const label =
                element.querySelector('.range-input-label').textContent;
            self.root.setAttribute('role', 'slider');
            self.root.setAttribute('aria-label', label + ' input');
            self.root.setAttribute('aria-valuemin', self.min);
            self.root.setAttribute('aria-valuemax', self.max);
            self.root.setAttribute('aria-valuenow', self.value);
            self.root.setAttribute('aria-valuetext', self.value.toString());
            self.root.setAttribute('tabindex', '0');

            // Make sure the inner input doesn't interfere with tab order
            rangeInput.setAttribute('tabindex', '-1');

            // Add description for input constraints
            let description = document.createElement('span');
            description.id =
                'range-desc-' + Math.random().toString(36).substr(2, 9);
            description.className = 'sr-only';
            description.textContent = `Enter value between ${self.min} and ${self.max}. Use arrow keys to adjust, Enter to type a value.`;
            self.root.appendChild(description);
            self.root.setAttribute('aria-describedby', description.id);
        };

        let announceValueChange = function () {
            // Throttle announcements to avoid overwhelming screen readers
            if (announceValueChange.timeout) {
                clearTimeout(announceValueChange.timeout);
            }

            announceValueChange.timeout = setTimeout(() => {
                let announcement = document.createElement('div');
                announcement.setAttribute('aria-live', 'polite');
                announcement.setAttribute('aria-atomic', 'true');
                announcement.className = 'sr-only';
                const label =
                    element.querySelector('.range-input-label').textContent;
                announcement.textContent = `${label} ${
                    Math.round(self.value * 100) / 100
                }`;
                document.body.appendChild(announcement);

                setTimeout(() => {
                    if (document.body.contains(announcement)) {
                        document.body.removeChild(announcement);
                    }
                }, 1000);
            }, 100);
        };

        let bindEvents = function () {
            // Keyboard handler for arrow key adjustment when focused
            keyDownHandler = function (event) {
                if (
                    self.root.classList.contains(
                        'range-input-control--disabled'
                    )
                ) {
                    return;
                }

                // Only handle if not in key-input-mode (text entry mode)
                if (
                    self.root.classList.contains(
                        'range-input-control--key-input-mode'
                    )
                ) {
                    return;
                }

                let step = event.shiftKey ? self.step * 10 : self.step;
                let handled = false;

                switch (event.key) {
                    case 'ArrowRight':
                    case 'ArrowUp':
                        event.preventDefault();
                        self.value = Math.min(self.max, self.value + step);
                        handled = true;
                        break;
                    case 'ArrowLeft':
                    case 'ArrowDown':
                        event.preventDefault();
                        self.value = Math.max(self.min, self.value - step);
                        handled = true;
                        break;
                    case 'Home':
                        event.preventDefault();
                        self.value = self.min;
                        handled = true;
                        break;
                    case 'End':
                        event.preventDefault();
                        self.value = self.max;
                        handled = true;
                        break;
                    case 'PageUp':
                        event.preventDefault();
                        self.value = Math.min(
                            self.max,
                            self.value + self.step * 10
                        );
                        handled = true;
                        break;
                    case 'PageDown':
                        event.preventDefault();
                        self.value = Math.max(
                            self.min,
                            self.value - self.step * 10
                        );
                        handled = true;
                        break;
                    case 'Enter':
                        event.preventDefault();
                        // Activate text input mode
                        self.root.classList.add(
                            'range-input-control--key-input-mode'
                        );
                        self.isFocused = true;
                        rangeInput.focus();
                        rangeInput.select();
                        handled = true;
                        break;
                }

                if (handled && event.key !== 'Enter') {
                    // Announce value change
                    announceValueChange();
                }
            };
            self.root.addEventListener('keydown', keyDownHandler);

            mouseDownHandler = function (event) {
                event.stopPropagation();
                if (
                    self.root.classList.contains(
                        'range-input-control--disabled'
                    ) ||
                    self.root.classList.contains(
                        'range-input-control--mouse-move-mode'
                    ) ||
                    self.root.classList.contains(
                        'range-input-control--key-input-mode'
                    )
                ) {
                    return;
                }

                self.isFocused = true;
                let pageX = event.touches
                    ? event.touches[0].pageX
                    : event.pageX;
                isClicked = true;
                isDragging = true;
                startX = pageX;
                document.body.appendChild(cursorElement);
                cursorElement.focus();

                if (
                    !self.root.classList.contains(
                        'range-input-control--mouse-move-mode'
                    )
                ) {
                    self.root.classList.add(
                        'range-input-control--mouse-move-mode'
                    );
                }

                let bounds = self.root.getBoundingClientRect();

                let mouseMoveHandler = function (event) {
                    if (!isDragging) return;
                    isClicked = false;
                    if (event.stopPropagation) event.stopPropagation();
                    if (event.preventDefault) event.preventDefault();

                    let currentX = event.touches
                        ? event.touches[0].pageX
                        : event.pageX;
                    let deltaX =
                        ((currentX - startX) / bounds.width) *
                        (self.max - self.min);

                    if (currentX == 0) {
                        self.value = self.value - self.step;
                    } else if (currentX == window.screen.width - 1) {
                        self.value = self.value + self.step;
                    } else {
                        self.value = self.value + deltaX;
                    }
                    startX = currentX;
                };

                let mouseUpHandler = function (event) {
                    if (isDragging) {
                        isDragging = false;
                        if (
                            self.root.classList.contains(
                                'range-input-control--mouse-move-mode'
                            )
                        ) {
                            self.root.classList.remove(
                                'range-input-control--mouse-move-mode'
                            );
                        }
                        if (
                            cursorElement != null &&
                            cursorElement.parentNode != null
                        ) {
                            document.body.removeChild(cursorElement);
                        }
                    }

                    if (isClicked) {
                        if (
                            !self.root.classList.contains(
                                'range-input-control--key-input-mode'
                            )
                        ) {
                            self.root.classList.add(
                                'range-input-control--key-input-mode'
                            );
                        }
                        rangeInput.focus();
                        rangeInput.select();
                    } else {
                        self.isFocused = false;
                    }

                    document.removeEventListener(
                        'mousemove',
                        mouseMoveHandler,
                        false
                    );
                    document.removeEventListener(
                        'touchmove',
                        mouseMoveHandler,
                        false
                    );
                };

                document.addEventListener('mouseup', mouseUpHandler, {
                    once: true,
                });
                document.addEventListener('touchend', mouseUpHandler, {
                    once: true,
                });
                document.addEventListener('mousemove', mouseMoveHandler, {
                    passive: false,
                });
                document.addEventListener('touchmove', mouseMoveHandler, {
                    passive: false,
                });
            };
            self.root.addEventListener('mousedown', mouseDownHandler, true);
            self.root.addEventListener('touchstart', mouseDownHandler, true);

            focusOutHandler = function (event) {
                if (
                    self.root.classList.contains(
                        'range-input-control--key-input-mode'
                    )
                ) {
                    self.root.classList.remove(
                        'range-input-control--key-input-mode'
                    );
                }
                let newValue = parseFloat(this.value);
                if (!isNaN(newValue)) {
                    self.value = newValue; // Validate and update
                } else {
                    this.value = self.value; // Reset invalid input
                }
                self.isFocused = false;
            };
            rangeInput.addEventListener('focusout', focusOutHandler);

            keyUpHandler = function (event) {
                if (event.keyCode === 27) {
                    // Escape
                    event.preventDefault();
                    if (
                        self.root.classList.contains(
                            'range-input-control--key-input-mode'
                        )
                    ) {
                        self.root.classList.remove(
                            'range-input-control--key-input-mode'
                        );
                    }
                    rangeInput.value = self.value; // Reset to original value
                    self.root.focus(); // Return focus to slider

                    // Shake animation for cancel feedback
                    self.root.style.animation = 'shake 200ms ease-in-out';
                    setTimeout(() => {
                        self.root.style.animation = '';
                    }, 200);
                }
                if (event.keyCode === 13) {
                    // Enter
                    event.preventDefault();
                    if (
                        self.root.classList.contains(
                            'range-input-control--key-input-mode'
                        )
                    ) {
                        self.root.classList.remove(
                            'range-input-control--key-input-mode'
                        );
                    }
                    let newValue = parseFloat(this.value);
                    if (!isNaN(newValue)) {
                        self.value = newValue;
                    }
                    self.root.focus(); // Return focus to slider

                    // Brief highlight flash for commit feedback
                    self.root.style.transition = 'background-color 100ms ease';
                    self.root.style.backgroundColor = 'var(--focus-ring)';
                    setTimeout(() => {
                        self.root.style.backgroundColor = '';
                        self.root.style.transition = '';
                    }, 100);
                }
            };
            rangeInput.addEventListener('keyup', keyUpHandler);
        };

        let rangeUnbindEvents = function () {
            self.root.removeEventListener('mousedown', mouseDownHandler, false);
            self.root.removeEventListener(
                'touchstart',
                mouseDownHandler,
                false
            );
            self.root.removeEventListener('keydown', keyDownHandler, false);
            rangeInput.removeEventListener('focusout', focusOutHandler, false);
            rangeInput.removeEventListener('keyup', keyUpHandler, false);
        };

        this.dispose = function () {
            rangeUnbindEvents();
            mouseDownHandler = null;
            focusOutHandler = null;
            keyUpHandler = null;
            keyDownHandler = null;
            this.root.parentNode.removeChild(this.root);
            this.root = null;
            this.min = null;
            this.max = null;
            this.step = null;
            rangeInput = null;
            progressBar = null;
            valueDisplay = null;
            cursorElement = null;
            isClicked = null;
            isDragging = null;
            startX = null;
            eventCallbacks.focus.splice(0, eventCallbacks.focus.length);
            eventCallbacks.focus = null;
            eventCallbacks.blur.splice(0, eventCallbacks.blur.length);
            eventCallbacks.blur = null;
            eventCallbacks.change.splice(0, eventCallbacks.change.length);
            eventCallbacks.change = null;
            eventCallbacks = null;
            inputValue = null;
            isFocused = null;
            self = null;
            triggerEvent = null;
            initialize = null;
            bindEvents = null;
            rangeUnbindEvents = null;
            setupAccessibility = null;
            announceValueChange = null;

            for (var property in this) {
                delete this[property];
            }
        };

        initialize();
    }

    // Text input control for hex values
    function TextInputControl(element) {
        this.root = element;
        this.isAlphanumeric = element.dataset.isAlphanumeric || false;

        let mouseDownHandler,
            focusOutHandler,
            keyDownHandler,
            keyUpHandler,
            containerKeyDownHandler;
        let self = this;
        let textInput = element.querySelector('.text-input');
        let valueDisplay = element.querySelector('.text-input-value');
        let eventCallbacks = { focus: [], blur: [], change: [] };
        let inputValue = element.dataset.value || '';

        Object.defineProperty(self, 'value', {
            get: function () {
                return inputValue;
            },
            set: function (value) {
                inputValue = value;
                textInput.value = inputValue;
                valueDisplay.innerHTML = inputValue;

                // Update ARIA attributes
                self.root.setAttribute('aria-valuetext', inputValue);

                triggerEvent('change', self.value);
            },
            enumerable: true,
            configurable: true,
        });

        let isFocused = false;
        Object.defineProperty(self, 'isFocused', {
            get: function () {
                return isFocused;
            },
            set: function (value) {
                isFocused = value;
                if (isFocused) {
                    self.root.classList.add('text-input-control--focused');
                    triggerEvent('focus', self);
                } else {
                    triggerEvent('blur', self);
                    self.root.classList.remove('text-input-control--focused');
                }
            },
            enumerable: true,
            configurable: true,
        });

        let triggerEvent = function (eventName, ...args) {
            eventCallbacks[eventName].forEach((callback) =>
                callback(...args, self)
            );
        };

        this.on = function (eventName, callback) {
            eventCallbacks[eventName].push(callback);
            return this;
        };

        this.off = function (eventName, callback) {
            const callbacks = eventCallbacks[eventName] || [];
            const index = callbacks.indexOf(callback);
            if (~index) callbacks.splice(index, 1);
            return this;
        };

        let initialize = function () {
            setupAccessibility();
            textInput.value = self.value;
            valueDisplay.innerHTML = self.value;
            bindEvents();
        };

        let setupAccessibility = function () {
            // Add ARIA attributes to text input control
            const label =
                element.querySelector('.text-input-label').textContent;
            self.root.setAttribute('role', 'textbox');
            self.root.setAttribute('aria-label', label + ' input');
            self.root.setAttribute('aria-valuetext', self.value);
            self.root.setAttribute('tabindex', '0');

            // Make sure the inner input doesn't interfere with tab order
            textInput.setAttribute('tabindex', '-1');

            // Add description for input constraints
            let description = document.createElement('span');
            description.id =
                'text-desc-' + Math.random().toString(36).substr(2, 9);
            description.className = 'sr-only';
            const maxLength = self.root.dataset.maxLength || 'unlimited';
            description.textContent = `Enter ${
                self.isAlphanumeric ? 'alphanumeric' : 'text'
            } value, max length: ${maxLength}. Press Enter to edit.`;
            self.root.appendChild(description);
            self.root.setAttribute('aria-describedby', description.id);
        };

        let bindEvents = function () {
            // Add keyboard handler for Enter to activate
            containerKeyDownHandler = function (event) {
                if (
                    self.root.classList.contains('text-input-control--disabled')
                ) {
                    return;
                }

                if (event.key === 'Enter' && !self.isFocused) {
                    event.preventDefault();
                    self.isFocused = true;
                    textInput.focus();
                    textInput.select();
                }
            };
            self.root.addEventListener('keydown', containerKeyDownHandler);

            mouseDownHandler = function (event) {
                event.stopPropagation();
                if (
                    self.root.classList.contains('text-input-control--disabled')
                ) {
                    return;
                }
                self.isFocused = true;

                let mouseUpHandler = function (event) {
                    textInput.focus();
                    textInput.select();
                };
                document.addEventListener('mouseup', mouseUpHandler, {
                    once: true,
                });
                document.addEventListener('touchend', mouseUpHandler, {
                    once: true,
                });
            };
            self.root.addEventListener('mousedown', mouseDownHandler, true);
            self.root.addEventListener('touchstart', mouseDownHandler, true);

            focusOutHandler = function (event) {
                self.value = textInput.value; // Save any changes
                self.isFocused = false;
            };
            textInput.addEventListener('focusout', focusOutHandler, true);

            keyDownHandler = function (event) {
                let keyCode = event.keyCode || event.charCode;
                if (self.isAlphanumeric) {
                    let maxLength = self.root.dataset.maxLength
                        ? parseInt(self.root.dataset.maxLength)
                        : 6;
                    if (
                        !event.key.match(/[a-zA-Z0-9]/) ||
                        (document.getSelection().toString().length == 0 &&
                            keyCode !== 37 &&
                            keyCode !== 39 && // Arrow keys
                            this.value.length >= maxLength &&
                            keyCode != 8 &&
                            keyCode != 46)
                    ) {
                        // Backspace and Delete
                        event.preventDefault();
                    }
                }
            };
            textInput.addEventListener('keydown', keyDownHandler, true);

            keyUpHandler = function (event) {
                if (event.keyCode === 27) {
                    // Escape - shake animation for cancel feedback
                    event.preventDefault();
                    textInput.value = self.value; // Reset to original
                    self.isFocused = false;
                    self.root.focus(); // Return focus to container

                    self.root.style.animation = 'shake 200ms ease-in-out';
                    setTimeout(() => {
                        self.root.style.animation = '';
                    }, 200);
                }
                if (event.keyCode === 13) {
                    // Enter
                    event.preventDefault();
                    self.value = textInput.value;
                    self.isFocused = false;
                    self.root.focus(); // Return focus to container

                    // Brief highlight flash for commit feedback
                    self.root.style.transition = 'background-color 100ms ease';
                    self.root.style.backgroundColor = 'var(--focus-ring)';
                    setTimeout(() => {
                        self.root.style.backgroundColor = '';
                        self.root.style.transition = '';
                    }, 100);
                }
            };
            textInput.addEventListener('keyup', keyUpHandler, true);
        };

        let textUnbindEvents = function () {
            self.root.removeEventListener('mousedown', mouseDownHandler, false);
            self.root.removeEventListener(
                'touchstart',
                mouseDownHandler,
                false
            );
            self.root.removeEventListener(
                'keydown',
                containerKeyDownHandler,
                false
            );
            textInput.removeEventListener('focusout', focusOutHandler, false);
            textInput.removeEventListener('keydown', keyDownHandler, false);
            textInput.removeEventListener('keyup', keyUpHandler, false);
        };

        this.dispose = function () {
            textUnbindEvents();
            mouseDownHandler = null;
            focusOutHandler = null;
            keyDownHandler = null;
            keyUpHandler = null;
            containerKeyDownHandler = null;
            this.value = null;
            this.isFocused = null;
            this.root.parentNode.removeChild(this.root);
            this.root = null;
            this.isAlphanumeric = null;
            inputValue = null;
            isFocused = null;
            element = null;
            eventCallbacks.focus.splice(0, eventCallbacks.focus.length);
            eventCallbacks.focus = null;
            eventCallbacks.blur.splice(0, eventCallbacks.blur.length);
            eventCallbacks.blur = null;
            eventCallbacks.change.splice(0, eventCallbacks.change.length);
            eventCallbacks.change = null;
            eventCallbacks = null;
            textInput = null;
            valueDisplay = null;
            self = null;
            triggerEvent = null;
            initialize = null;
            bindEvents = null;
            textUnbindEvents = null;
            setupAccessibility = null;

            for (var property in this) {
                delete this[property];
            }
        };

        initialize();
    }

    // Main variables and instances
    let colorWheelControl,
        brightnessControl,
        tabButtons,
        tabClickHandler,
        themeButton,
        themeDropdown,
        themeOptions,
        themeToggleHandler,
        themeOptionHandler;
    let redInput,
        greenInput,
        blueInput,
        hueInput,
        saturationInput,
        valueInput,
        hexInput,
        hexaInput,
        alphaInput;
    let hueChangeHandler, saturationChangeHandler, valueChangeHandler;
    let redChangeHandler,
        greenChangeHandler,
        blueChangeHandler,
        hexChangeHandler,
        hexaChangeHandler,
        alphaChangeHandler;
    let wheelChangeHandler, brightnessChangeHandler;

    let config = Object.assign(
        {
            container: document.body,
            theme: 'dark',
            debug: false,
        },
        options
    );

    let colorPickerInstance = this;
    let self = this;

    // Utility functions
    let Utils = {
        hsvToHsl: function (hue, saturation, value) {
            saturation /= 100;
            value /= 100;
            const lightness = ((2 - saturation) * value) / 2;
            if (lightness !== 0) {
                if (lightness === 1) {
                    saturation = 0;
                } else if (lightness < 0.5) {
                    saturation = (saturation * value) / (2 * lightness);
                } else {
                    saturation = (saturation * value) / (2 - 2 * lightness);
                }
            }
            return [hue, saturation * 100, lightness * 100];
        },

        hslToHsv: function (hue, saturation, lightness) {
            saturation /= 100;
            lightness /= 100;
            saturation *= lightness < 0.5 ? lightness : 1 - lightness;
            const newSaturation =
                ((2 * saturation) / (lightness + saturation)) * 100;
            const newValue = (lightness + saturation) * 100;
            return [hue, isNaN(newSaturation) ? 0 : newSaturation, newValue];
        },

        hsvToRgb: function (hue, saturation, value) {
            hue = (hue / 360) * 6;
            saturation /= 100;
            value /= 100;
            const chroma = Math.floor(hue);
            const remainder = hue - chroma;
            const p = value * (1 - saturation);
            const q = value * (1 - remainder * saturation);
            const t = value * (1 - (1 - remainder) * saturation);
            const mod = chroma % 6;
            const r = [value, q, p, p, t, value][mod];
            const g = [t, value, value, q, p, p][mod];
            const b = [p, p, t, value, value, q][mod];
            return [r * 255, g * 255, b * 255];
        },

        rgbToHsv: function (red, green, blue) {
            red /= 255;
            green /= 255;
            blue /= 255;
            const min = Math.min(red, green, blue);
            const max = Math.max(red, green, blue);
            const delta = max - min;
            let hue, saturation;
            const value = max;

            if (delta === 0) {
                hue = saturation = 0;
            } else {
                saturation = delta / max;
                const deltaR = ((max - red) / 6 + delta / 2) / delta;
                const deltaG = ((max - green) / 6 + delta / 2) / delta;
                const deltaB = ((max - blue) / 6 + delta / 2) / delta;

                if (red === max) {
                    hue = deltaB - deltaG;
                } else if (green === max) {
                    hue = 1 / 3 + deltaR - deltaB;
                } else if (blue === max) {
                    hue = 2 / 3 + deltaG - deltaR;
                }

                if (hue < 0) hue += 1;
                if (hue > 1) hue -= 1;
            }
            return [hue * 360, saturation * 100, value * 100];
        },

        hsvToHex: function (hue, saturation, value) {
            return Utils.hsvToRgb(hue, saturation, value).map((component) =>
                Math.round(component).toString(16).padStart(2, '0')
            );
        },

        hexToHsv: function (hex) {
            return Utils.rgbToHsv(
                ...hex
                    .match(/.{2}/g)
                    .map((component) => parseInt(component, 16))
            );
        },

        hexToRgb: function (hex) {
            let r, g, b;
            if (hex.charAt(0) == '#') {
                hex = hex.substr(1);
            }
            if (hex.length == 3) {
                hex =
                    hex.substr(0, 1) +
                    hex.substr(0, 1) +
                    hex.substr(1, 2) +
                    hex.substr(1, 2) +
                    hex.substr(2, 3) +
                    hex.substr(2, 3);
            }
            r = hex.charAt(0) + '' + hex.charAt(1);
            g = hex.charAt(2) + '' + hex.charAt(3);
            b = hex.charAt(4) + '' + hex.charAt(5);
            r = parseInt(r, 16);
            g = parseInt(g, 16);
            b = parseInt(b, 16);
            return [r, g, b];
        },

        hexaToRgba: function (hex) {
            let r, g, b, a;
            if (hex.charAt(0) == '#') {
                hex = hex.substr(1);
            }
            if (hex.length == 4) {
                // Short format #RGBA
                hex =
                    hex.substr(0, 1) +
                    hex.substr(0, 1) +
                    hex.substr(1, 1) +
                    hex.substr(1, 1) +
                    hex.substr(2, 1) +
                    hex.substr(2, 1) +
                    hex.substr(3, 1) +
                    hex.substr(3, 1);
            }
            r = hex.charAt(0) + '' + hex.charAt(1);
            g = hex.charAt(2) + '' + hex.charAt(3);
            b = hex.charAt(4) + '' + hex.charAt(5);
            a = hex.charAt(6) + '' + hex.charAt(7);
            r = parseInt(r, 16);
            g = parseInt(g, 16);
            b = parseInt(b, 16);
            a = parseInt(a, 16);
            return [r, g, b, a];
        },

        getBoundingBox: function (element) {
            let rect = element.getBoundingClientRect();
            return {
                top:
                    rect.top +
                    (window.pageYOffset || document.documentElement.scrollTop),
                left:
                    rect.left +
                    (window.pageXOffset || document.documentElement.scrollLeft),
                width: rect.width,
                height: rect.height,
            };
        },

        degreesToRadians: function (degrees) {
            return degrees * (Math.PI / 180);
        },

        countDecimals: function (value) {
            if (Math.floor(value.valueOf()) === value.valueOf()) return 0;
            return value.toString().split('.')[1].length || 0;
        },

        round: function (number, decimals) {
            let result = Number(
                Math.round(number + 'e' + decimals) + 'e-' + decimals
            );
            return isNaN(result) ? 0 : result;
        },
    };

    let eventCallbacks = { open: [], change: [], close: [] };

    // Public properties
    this.root;
    this.container = config.container;
    this.debug = config.debug;
    this.theme = config.theme;

    let colorInstance = new Color();
    Object.defineProperty(self, 'color', {
        get: function () {
            return colorInstance;
        },
        set: function (color) {
            if (color instanceof Color) {
                colorInstance = color;
                triggerEvent('change', self.value);
            }
        },
        enumerable: true,
        configurable: true,
    });

    let triggerEvent = function (eventName, ...args) {
        eventCallbacks[eventName].forEach((callback) =>
            callback(...args, self)
        );
    };

    this.on = function (eventName, callback) {
        eventCallbacks[eventName].push(callback);
        return this;
    };

    this.off = function (eventName, callback) {
        const callbacks = eventCallbacks[eventName] || [];
        const index = callbacks.indexOf(callback);
        if (~index) callbacks.splice(index, 1);
        return this;
    };

    this.setTheme = function (theme) {
        const availableThemes = ['light', 'dark', 'ocean', 'forest', 'sunset', 'lavender'];
        if (availableThemes.includes(theme)) {
            if (self.theme === theme) return; // No change needed
            console.log('Switching to ' + theme + ' theme');
            self.theme = theme;
            self.root.dataset.theme = theme;
        }
    };

    this.getAvailableThemes = function () {
        return [
            { id: 'dark', name: 'Dark', icon: '🌙' },
            { id: 'light', name: 'Light', icon: '☀️' },
            { id: 'ocean', name: 'Ocean', icon: '🌊' },
            { id: 'forest', name: 'Forest', icon: '🌲' },
            { id: 'sunset', name: 'Sunset', icon: '🌅' },
            { id: 'lavender', name: 'Lavender', icon: '💜' }
        ];
    };

    let createColorPicker = function () {
        let container = document.createElement('div');
        container.innerHTML = `
            <div class="whicker">
                <div class="whicker-controls">
                    <div class="whicker-controls-group">

                        <div class="whicker-wheel-control">
                            <canvas id="wheel-canvas" class="wheel-canvas"></canvas>
                            <div class="whicker-wheel-control-thumb" style="top:50%; left: 50%;"></div>
                        </div>

                        <div class="whicker-brightness-control">
                            <canvas id="brightness-canvas" class="brightness-canvas"></canvas>
                            <div class="whicker-brightness-control-thumb" style="bottom: 0; left: 50%;"></div>
                        </div>

                    </div>
                    <div class="whicker-controls-group" style="flex: 1; padding-top: 0;">

                        <div class="whicker-input-controls">
                            <div class="whicker-input-controls-tab-headers">
                                <button data-tab="rgb">RGB</button>
                                <button data-tab="hsv" class="selected">HSV</button>
                                <button data-tab="hex">HEX</button>
                                <div class="whicker-theme-selector">
                                    <button class="whicker-theme-button" title="Choose theme">🎨</button>
                                    <div class="whicker-theme-dropdown">
                                        <div class="whicker-theme-option" data-theme="dark">🌙 Dark</div>
                                        <div class="whicker-theme-option" data-theme="light">☀️ Light</div>
                                        <div class="whicker-theme-option" data-theme="ocean">🌊 Ocean</div>
                                        <div class="whicker-theme-option" data-theme="forest">🌲 Forest</div>
                                        <div class="whicker-theme-option" data-theme="sunset">🌅 Sunset</div>
                                        <div class="whicker-theme-option" data-theme="lavender">💜 Lavender</div>
                                    </div>
                                </div>
                            </div>
                            <div class="whicker-input-controls-tabs">

                                <div class="whicker-input-controls-tab" data-tab="rgb">
                                    <div class="whicker-red-input range-input-control" data-value="0" data-step="0.01" data-min="0" data-max="255">
                                        <div class="range-input-enter-block">
                                            <input class="range-input" type="number">
                                        </div>
                                        <div class="range-input-details-block">
                                            <span class="range-input-progress"></span>
                                            <span class="range-input-label">R:</span>
                                            <span class="range-input-value">0.00</span>
                                        </div>
                                    </div>
                                    <div class="whicker-green-input range-input-control" data-value="0" data-step="0.01" data-min="0" data-max="255">
                                        <div class="range-input-enter-block">
                                            <input class="range-input" type="number">
                                        </div>
                                        <div class="range-input-details-block">
                                            <span class="range-input-progress"></span>
                                            <span class="range-input-label">G:</span>
                                            <span class="range-input-value">0.00</span>
                                        </div>
                                    </div>
                                    <div class="whicker-blue-input range-input-control" data-value="0" data-step="0.01" data-min="0" data-max="255">
                                        <div class="range-input-enter-block">
                                            <input class="range-input" type="number">
                                        </div>
                                        <div class="range-input-details-block">
                                            <span class="range-input-progress"></span>
                                            <span class="range-input-label">B:</span>
                                            <span class="range-input-value">0.00</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="whicker-input-controls-tab selected" data-tab="hsv">
                                    <div class="whicker-hue-input range-input-control" data-value="0" data-step="0.01" data-min="0" data-max="360">
                                        <div class="range-input-enter-block">
                                            <input class="range-input" type="number">
                                        </div>
                                        <div class="range-input-details-block">
                                            <span class="range-input-progress"></span>
                                            <span class="range-input-label">H:</span>
                                            <span class="range-input-value">0.00</span>
                                        </div>
                                    </div>
                                    <div class="whicker-saturation-input range-input-control" data-value="0" data-step="0.01" data-min="0" data-max="100">
                                        <div class="range-input-enter-block">
                                            <input class="range-input" type="number">
                                        </div>
                                        <div class="range-input-details-block">
                                            <span class="range-input-progress"></span>
                                            <span class="range-input-label">S:</span>
                                            <span class="range-input-value">0.00</span>
                                        </div>
                                    </div>
                                    <div class="whicker-brightness-input range-input-control" data-value="0" data-step="0.01" data-min="0" data-max="100">
                                        <div class="range-input-enter-block">
                                            <input class="range-input" type="number">
                                        </div>
                                        <div class="range-input-details-block">
                                            <span class="range-input-progress"></span>
                                            <span class="range-input-label">V:</span>
                                            <span class="range-input-value">0.00</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="whicker-input-controls-tab" data-tab="hex">
                                    <div class="whicker-hex-input text-input-control" data-value="000000" data-is-alphanumeric="true" data-max-length="6">
                                        <div class="text-input-enter-block">
                                            <input class="text-input" type="text">
                                        </div>
                                        <div class="text-input-details-block">
                                            <span class="text-input-label">Hex:</span>
                                            <span class="text-input-value">000000</span>
                                        </div>
                                    </div>
                                    <div class="whicker-hexa-input text-input-control" data-value="000000FF" data-is-alphanumeric="true" data-max-length="8">
                                        <div class="text-input-enter-block">
                                            <input class="text-input" type="text">
                                        </div>
                                        <div class="text-input-details-block">
                                            <span class="text-input-label">HexA:</span>
                                            <span class="text-input-value">000000FF</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="whicker-alpha-input range-input-control" data-value="255" data-step="0.01" data-min="0" data-max="255">
                                    <div class="range-input-enter-block">
                                        <input class="range-input" type="number">
                                    </div>
                                    <div class="range-input-details-block">
                                        <span class="range-input-progress"></span>
                                        <span class="range-input-label">A:</span>
                                        <span class="range-input-value">0.00</span>
                                    </div>
                                </div>

                            </div>
                        </div>

                    </div>
                </div>
        </div>
        `.trim();

        self.root = container.firstElementChild;
        self.root.dataset.theme = config.theme;
        self.container.appendChild(self.root);

        // Add top-level accessibility attributes
        self.root.setAttribute('role', 'application');
        self.root.setAttribute('aria-label', 'Color picker');

        // Initialize controls
        colorWheelControl = new ColorWheelControl();
        brightnessControl = new BrightnessControl();
        tabButtons = self.root.querySelectorAll(
            '.whicker-input-controls-tab-headers button[data-tab]'
        );
        themeButton = self.root.querySelector('.whicker-theme-button');
        themeDropdown = self.root.querySelector('.whicker-theme-dropdown');
        themeOptions = self.root.querySelectorAll('.whicker-theme-option');
        

        // Initialize input controls
        redInput = new RangeInputControl(
            self.root.querySelector('.whicker-red-input')
        );
        greenInput = new RangeInputControl(
            self.root.querySelector('.whicker-green-input')
        );
        blueInput = new RangeInputControl(
            self.root.querySelector('.whicker-blue-input')
        );
        hueInput = new RangeInputControl(
            self.root.querySelector('.whicker-hue-input')
        );
        saturationInput = new RangeInputControl(
            self.root.querySelector('.whicker-saturation-input')
        );
        valueInput = new RangeInputControl(
            self.root.querySelector('.whicker-brightness-input')
        );
        hexInput = new TextInputControl(
            self.root.querySelector('.whicker-hex-input')
        );
        hexaInput = new TextInputControl(
            self.root.querySelector('.whicker-hexa-input')
        );
        alphaInput = new RangeInputControl(
            self.root.querySelector('.whicker-alpha-input')
        );

        // Setup tab button accessibility
        setupTabButtonAccessibility();

        bindEvents();
        self.update();
        triggerEvent('open');
    };

    let setupTabButtonAccessibility = function () {
        // Get only the actual tab buttons (exclude theme toggle)
        let actualTabButtons = Array.from(tabButtons);

        actualTabButtons.forEach((button, index) => {
            button.setAttribute('role', 'tab');
            button.setAttribute(
                'aria-selected',
                button.classList.contains('selected')
            );
            button.setAttribute(
                'tabindex',
                button.classList.contains('selected') ? '0' : '-1'
            );
            button.setAttribute('id', `tab-${button.dataset.tab}`);
        });

        // Add keyboard navigation for tab buttons including theme toggle
        let tabKeyHandler = function (event) {
            let allButtons = [...actualTabButtons, themeButton];
            let currentIndex = allButtons.findIndex(
                (btn) => btn === event.target
            );
            let handled = false;

            // If we're on a tab button
            if (actualTabButtons.includes(event.target)) {
                switch (event.key) {
                    case 'ArrowLeft':
                        event.preventDefault();
                        if (currentIndex > 0) {
                            activateTab(allButtons[currentIndex - 1]);
                            allButtons[currentIndex - 1].focus();
                        }
                        handled = true;
                        break;
                    case 'ArrowRight':
                        event.preventDefault();
                        if (currentIndex < allButtons.length - 1) {
                            if (currentIndex < actualTabButtons.length - 1) {
                                activateTab(allButtons[currentIndex + 1]);
                            }
                            allButtons[currentIndex + 1].focus();
                        }
                        handled = true;
                        break;
                    case 'Home':
                        event.preventDefault();
                        activateTab(actualTabButtons[0]);
                        actualTabButtons[0].focus();
                        handled = true;
                        break;
                    case 'End':
                        event.preventDefault();
                        themeButton.focus();
                        handled = true;
                        break;
                }
            }
            // If we're on the theme toggle
            else if (event.target === themeButton) {
                switch (event.key) {
                    case 'ArrowLeft':
                        event.preventDefault();
                        let lastTab =
                            actualTabButtons[actualTabButtons.length - 1];
                        lastTab.focus();
                        handled = true;
                        break;
                    case ' ':
                    case 'Enter':
                        event.preventDefault();
                        themeToggleHandler(event);
                        handled = true;
                        break;
                }
            }

            if (handled) {
                // Announce tab change to screen readers if tab changed
                if (
                    actualTabButtons.includes(event.target) &&
                    (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
                ) {
                    let announcement = document.createElement('div');
                    announcement.setAttribute('aria-live', 'assertive');
                    announcement.className = 'sr-only';
                    announcement.textContent = `${event.target.textContent} tab selected`;
                    document.body.appendChild(announcement);

                    setTimeout(() => {
                        if (document.body.contains(announcement)) {
                            document.body.removeChild(announcement);
                        }
                    }, 1000);
                }
            }
        };

        // Helper function to activate a tab
        let activateTab = function (button) {
            // Only activate if it's an actual tab button, not the theme toggle
            if (!actualTabButtons.includes(button)) return;

            // Remove previous selection from actual tab buttons only
            actualTabButtons.forEach((btn) => {
                btn.classList.remove('selected');
                btn.setAttribute('aria-selected', 'false');
                btn.setAttribute('tabindex', '-1');
            });

            self.root
                .querySelectorAll('.whicker-input-controls-tab')
                .forEach((tab) => tab.classList.remove('selected'));

            // Set new selection
            button.classList.add('selected');
            button.setAttribute('aria-selected', 'true');
            button.setAttribute('tabindex', '0');

            self.root
                .querySelector(
                    '.whicker-input-controls-tab[data-tab="' +
                        button.dataset.tab +
                        '"]'
                )
                .classList.add('selected');
        };

        // Add keyboard handlers to actual tab buttons only
        actualTabButtons.forEach((button) => {
            button.addEventListener('keydown', tabKeyHandler);
        });

        // Theme selector accessibility and keyboard handling
        themeButton.setAttribute('aria-label', 'Choose color theme');
        themeButton.setAttribute('role', 'button');
        themeButton.setAttribute('tabindex', '0');
        themeButton.addEventListener('keydown', tabKeyHandler);
    };

    let bindEvents = function () {
        // Tab switching with enhanced accessibility
        tabClickHandler = function (event) {
            // Remove previous selection
            tabButtons.forEach((button) => {
                button.classList.remove('selected');
                button.setAttribute('aria-selected', 'false');
                button.setAttribute('tabindex', '-1');
            });

            self.root
                .querySelectorAll('.whicker-input-controls-tab')
                .forEach((tab) => tab.classList.remove('selected'));

            // Set new selection
            event.target.classList.add('selected');
            event.target.setAttribute('aria-selected', 'true');
            event.target.setAttribute('tabindex', '0');

            self.root
                .querySelector(
                    '.whicker-input-controls-tab[data-tab="' +
                        event.target.dataset.tab +
                        '"]'
                )
                .classList.add('selected');

            // Announce tab change to screen readers
            let announcement = document.createElement('div');
            announcement.setAttribute('aria-live', 'polite');
            announcement.className = 'sr-only';
            announcement.textContent = `${event.target.textContent} tab selected`;
            document.body.appendChild(announcement);

            setTimeout(() => {
                if (document.body.contains(announcement)) {
                    document.body.removeChild(announcement);
                }
            }, 1000);
        };
        tabButtons.forEach((button) => {
            button.addEventListener('click', tabClickHandler);
        });

        // Theme selector with dropdown functionality
        themeToggleHandler = function (event) {
            event.stopPropagation();
            
            // Toggle dropdown visibility
            const isVisible = themeDropdown.style.display === 'block';
            themeDropdown.style.display = isVisible ? 'none' : 'block';
            
            // Toggle overflow on container for dropdown visibility
            const inputControls = self.root.querySelector('.whicker-input-controls');
            if (isVisible) {
                inputControls.classList.remove('theme-dropdown-open');
            } else {
                inputControls.classList.add('theme-dropdown-open');
            }
        };

        // Handle theme option selection
        themeOptionHandler = function (event) {
            const selectedTheme = event.target.dataset.theme;
            if (selectedTheme) {
                self.setTheme(selectedTheme);
                
                // Close dropdown
                themeDropdown.style.display = 'none';
                
                // Remove overflow class
                const inputControls = self.root.querySelector('.whicker-input-controls');
                inputControls.classList.remove('theme-dropdown-open');
                
                // Update button icon based on theme
                const themeData = self.getAvailableThemes().find(t => t.id === selectedTheme);
                if (themeData) {
                    themeButton.textContent = themeData.icon;
                    themeButton.title = `Current theme: ${themeData.name}`;
                }

                // Announce theme change to screen readers
                let announcement = document.createElement('div');
                announcement.setAttribute('aria-live', 'polite');
                announcement.className = 'sr-only';
                announcement.textContent = `Theme changed to ${themeData.name}`;
                document.body.appendChild(announcement);

                setTimeout(() => {
                    if (document.body.contains(announcement)) {
                        document.body.removeChild(announcement);
                    }
                }, 1000);
            }
        };

        // Close dropdown when clicking outside
        document.addEventListener('click', function(event) {
            if (!event.target.closest('.whicker-theme-selector')) {
                themeDropdown.style.display = 'none';
                // Remove overflow class
                const inputControls = self.root.querySelector('.whicker-input-controls');
                inputControls.classList.remove('theme-dropdown-open');
            }
        });

        // Initialize theme button with current theme icon
        const currentThemeData = self.getAvailableThemes().find(t => t.id === self.theme);
        if (currentThemeData) {
            themeButton.textContent = currentThemeData.icon;
            themeButton.title = `Current theme: ${currentThemeData.name}`;
        }
        
        themeButton.addEventListener('click', themeToggleHandler);
        themeOptions.forEach(option => {
            option.addEventListener('click', themeOptionHandler);
        });
        

        // Color wheel events
        wheelChangeHandler = function (values) {
            self.color.h = values.hue;
            self.color.s = values.saturation;
            self.update();
        };
        colorWheelControl.on('change', wheelChangeHandler);

        // Brightness control events
        brightnessChangeHandler = function (value) {
            self.color.v = value;
            self.update();
        };
        brightnessControl.on('change', brightnessChangeHandler);

        // HSV input events
        hueChangeHandler = function (value) {
            self.color.h = value;
            self.update();
        };
        hueInput.on('change', hueChangeHandler);

        saturationChangeHandler = function (value) {
            self.color.s = value;
            self.update();
        };
        saturationInput.on('change', saturationChangeHandler);

        valueChangeHandler = function (value) {
            self.color.v = value;
            self.update();
        };
        valueInput.on('change', valueChangeHandler);

        // RGB input events
        redChangeHandler = function (value) {
            let hsv = Utils.rgbToHsv(
                redInput.value,
                greenInput.value,
                blueInput.value
            );
            self.color.h = hsv[0];
            self.color.s = hsv[1];
            self.color.v = hsv[2];
            self.update();
        };
        redInput.on('change', redChangeHandler);

        greenChangeHandler = function (value) {
            let hsv = Utils.rgbToHsv(
                redInput.value,
                greenInput.value,
                blueInput.value
            );
            self.color.h = hsv[0];
            self.color.s = hsv[1];
            self.color.v = hsv[2];
            self.update();
        };
        greenInput.on('change', greenChangeHandler);

        blueChangeHandler = function (value) {
            let hsv = Utils.rgbToHsv(
                redInput.value,
                greenInput.value,
                blueInput.value
            );
            self.color.h = hsv[0];
            self.color.s = hsv[1];
            self.color.v = hsv[2];
            self.update();
        };
        blueInput.on('change', blueChangeHandler);

        // Hex input events
        hexChangeHandler = function (value) {
            let rgb = Utils.hexToRgb(hexInput.value);
            let hsv = Utils.rgbToHsv(rgb[0], rgb[1], rgb[2]);
            self.color.h = hsv[0];
            self.color.s = hsv[1];
            self.color.v = hsv[2];
            self.update();
        };
        hexInput.on('change', hexChangeHandler);

        // HexA input events
        hexaChangeHandler = function (value) {
            let rgba = Utils.hexaToRgba(hexaInput.value);
            let hsv = Utils.rgbToHsv(rgba[0], rgba[1], rgba[2]);
            self.color.h = hsv[0];
            self.color.s = hsv[1];
            self.color.v = hsv[2];
            self.color.a = rgba[3];
            self.update();
        };
        hexaInput.on('change', hexaChangeHandler);

        // Alpha input events
        alphaChangeHandler = function (value) {
            self.color.a = value;
            self.update();
        };
        alphaInput.on('change', alphaChangeHandler);
    };

    let unbindEvents = function () {
        tabButtons.forEach((button) =>
            button.removeEventListener('click', tabClickHandler)
        );
        themeButton.removeEventListener('click', themeToggleHandler);
        themeOptions.forEach(option => {
            option.removeEventListener('click', themeOptionHandler);
        });
        colorWheelControl.off('change', wheelChangeHandler);
        brightnessControl.off('change', brightnessChangeHandler);
        hueInput.off('change', hueChangeHandler);
        saturationInput.off('change', saturationChangeHandler);
        valueInput.off('change', valueChangeHandler);
        redInput.off('change', redChangeHandler);
        greenInput.off('change', greenChangeHandler);
        blueInput.off('change', blueChangeHandler);
        hexInput.off('change', hexChangeHandler);
        hexaInput.off('change', hexaChangeHandler);
        alphaInput.off('change', alphaChangeHandler);
    };

    this.update = function (triggerChangeEvent = true) {
        unbindEvents();

        let rgb = Utils.hsvToRgb(self.color.h, self.color.s, self.color.v);
        let hex = Utils.hsvToHex(self.color.h, self.color.s, self.color.v);

        // Update input values
        hueInput.value = self.color.h;
        saturationInput.value = self.color.s;
        valueInput.value = self.color.v;
        redInput.value = rgb[0];
        greenInput.value = rgb[1];
        blueInput.value = rgb[2];
        hexInput.value = hex.join('').toUpperCase();
        hexaInput.value = self.color.toHEXA().substring(1); // Remove the # prefix

        // Update control values
        colorWheelControl.values.hue = self.color.h;
        colorWheelControl.values.saturation = self.color.s;
        brightnessControl.value = self.color.v;
        alphaInput.value = self.color.a;

        bindEvents();

        if (triggerChangeEvent) {
            triggerEvent('change', this.color);
        }
    };

    this.dispose = function () {
        unbindEvents();
        this.color.dispose();
        this.color = null;
        this.debug = null;
        this.theme = null;
        this.root.parentNode.removeChild(this.root);
        this.root = null;

        // Clear all handlers
        tabClickHandler = null;
        themeToggleHandler = null;
        wheelChangeHandler = null;
        brightnessChangeHandler = null;
        hueChangeHandler = null;
        saturationChangeHandler = null;
        valueChangeHandler = null;
        redChangeHandler = null;
        greenChangeHandler = null;
        blueChangeHandler = null;
        alphaChangeHandler = null;
        hexChangeHandler = null;
        hexaChangeHandler = null;

        // Clear config and instances
        config = null;
        colorPickerInstance = null;
        self = null;
        Utils = null;

        // Clear event callbacks
        eventCallbacks.open.splice(0, eventCallbacks.open.length);
        eventCallbacks.open = null;
        eventCallbacks.change.splice(0, eventCallbacks.change.length);
        eventCallbacks.change = null;
        eventCallbacks.close.splice(0, eventCallbacks.close.length);
        eventCallbacks.close = null;
        eventCallbacks = null;

        // Dispose controls
        colorWheelControl.dispose();
        colorWheelControl = null;
        brightnessControl.dispose();
        brightnessControl = null;
        tabButtons = null;
        themeButton = null;
        themeDropdown = null;
        themeOptions = null;
        redInput.dispose();
        redInput = null;
        greenInput.dispose();
        greenInput = null;
        blueInput.dispose();
        blueInput = null;
        hueInput.dispose();
        hueInput = null;
        saturationInput.dispose();
        saturationInput = null;
        valueInput.dispose();
        valueInput = null;
        hexInput.dispose();
        hexInput = null;
        hexaInput.dispose();
        hexaInput = null;
        alphaInput.dispose();
        alphaInput = null;

        // Clear methods
        triggerEvent = null;
        createColorPicker = null;
        bindEvents = null;
        unbindEvents = null;
        setupTabButtonAccessibility = null;

        for (var property in this) {
            delete this[property];
        }
    };

    createColorPicker();
}

// CSS styles for shake animation and other visual feedback
const styles = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-2px); }
    75% { transform: translateX(2px); }
}

.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0,0,0,0);
    white-space: nowrap;
    border: 0;
}
`;

// Add styles if not already present
if (!document.querySelector('#whicker-styles')) {
    const styleSheet = document.createElement('style');
    styleSheet.id = 'whicker-styles';
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
}

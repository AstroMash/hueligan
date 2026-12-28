// Enhanced Brightness Control with improved styling and scaling
export class BrightnessControl {
    constructor(canvas, options = {}) {
        this.canvas = canvas;
        this.options = options;
        this.onChange = options.onChange || (() => {});
        this.onCommit = options.onCommit || (() => {});
        this.debug = options.debug || false;
        this.color = options.color || { h: 0, s: 100, v: 100 };

        this.value = 100;
        this.isDragging = false;
        this.isHovering = false;
        this.rafId = null;
        this.resizeObserver = null;

        this.init();
    }

    init() {
        this.setupCanvas();
        this.setupAccessibility();
        this.bindEvents();
        this.setupResizeObserver();
        this.render();
    }

    setupCanvas() {
        const dpr = window.devicePixelRatio || 1;

        // Calculate proportional width based on wheel size
        const wheelSize = this.options.wheelSize || 215;
        const width = Math.round(wheelSize * 0.074); // Proper scaling ratio
        const height = this.options.height || wheelSize;

        this.canvas.width = width * dpr;
        this.canvas.height = height * dpr;
        this.canvas.style.width = width + 'px';
        this.canvas.style.height = height + 'px';

        this.ctx = this.canvas.getContext('2d');
        this.ctx.scale(dpr, dpr);

        this.width = width;
        this.height = height;
    }

    setSize(newWheelSize) {
        // Update the wheel size option
        this.options.wheelSize = newWheelSize;

        // Recalculate canvas dimensions based on new wheel size
        this.setupCanvas();

        // Re-render with new dimensions
        this.render();
    }

    setupAccessibility() {
        this.canvas.setAttribute('role', 'slider');
        this.canvas.setAttribute('tabindex', '0');
        this.canvas.setAttribute('aria-label', 'Brightness control');
        this.canvas.setAttribute('aria-orientation', 'vertical');
        this.canvas.setAttribute('aria-valuemin', '0');
        this.canvas.setAttribute('aria-valuemax', '100');
        this.canvas.setAttribute('aria-valuenow', Math.round(this.value));
        this.canvas.setAttribute('aria-valuetext', `Brightness: ${Math.round(this.value)}%`);
        // Create a persistent live region (once per instance)
        if (!this.liveRegion) {
            this.liveRegion = document.createElement('div');
            this.liveRegion.setAttribute('aria-live', 'polite');
            this.liveRegion.setAttribute('aria-atomic', 'true');
            this.liveRegion.className = 'hueligan-sr-only';
            const parent = this.canvas.parentElement || document.body;
            parent.appendChild(this.liveRegion);
        }
    }

    setupResizeObserver() {
        if (!window.ResizeObserver) return;
        let resizeTimeout;
        this.resizeObserver = new ResizeObserver(() => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                if (!this.isDragging) {
                    requestAnimationFrame(() => {
                        // The picker may have been taken away while this waited
                        if (!this.canvas) return;
                        this.setupCanvas();
                        this.render();
                    });
                }
            }, 100);
        });
        this.resizeObserver.observe(this.canvas.parentElement);
    }

    bindEvents() {
        // Bind all event handlers
        this.handleMouseDown = this.handleMouseDown.bind(this);
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleMouseUp = this.handleMouseUp.bind(this);
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleMouseEnter = this.handleMouseEnter.bind(this);
        this.handleMouseLeave = this.handleMouseLeave.bind(this);

        this.canvas.addEventListener('mousedown', this.handleMouseDown);
        // Not passive: it has to stop the page scrolling and the extra mouse events after a tap
        this.canvas.addEventListener('touchstart', this.handleMouseDown, { passive: false });
        this.canvas.addEventListener('mouseenter', this.handleMouseEnter);
        this.canvas.addEventListener('mouseleave', this.handleMouseLeave);
        document.addEventListener('mousemove', this.handleMouseMove);
        document.addEventListener('touchmove', this.handleMouseMove, { passive: true });
        document.addEventListener('mouseup', this.handleMouseUp);
        document.addEventListener('touchend', this.handleMouseUp);
        document.addEventListener('touchcancel', this.handleMouseUp);
        this.canvas.addEventListener('keydown', this.handleKeyDown);
    }

    handleMouseEnter() {
        this.isHovering = true;
        this.render();
    }

    handleMouseLeave() {
        this.isHovering = false;
        this.render();
    }

    handleKeyDown(e) {
        const step = e.shiftKey ? 10 : 1;
        let handled = false;

        switch (e.key) {
            case 'ArrowUp':
                e.preventDefault();
                this.value = Math.min(100, this.value + step);
                handled = true;
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.value = Math.max(0, this.value - step);
                handled = true;
                break;
            case 'Home':
                e.preventDefault();
                this.value = 100;
                handled = true;
                break;
            case 'End':
                e.preventDefault();
                this.value = 0;
                handled = true;
                break;
            case 'PageUp':
                e.preventDefault();
                this.value = Math.min(100, this.value + 10);
                handled = true;
                break;
            case 'PageDown':
                e.preventDefault();
                this.value = Math.max(0, this.value - 10);
                handled = true;
                break;
        }

        if (handled) {
            this.onChange(this.value);
            this.onCommit(this.value);
            this.render();
            this.updateAccessibility();
            this.announceValueChange();
        }
    }

    handleMouseDown(e) {
        this.isDragging = true;
        this.dragStartValue = this.value;
        this.handleBrightnessSelection(e);
        e.preventDefault();
        // preventDefault also stops the browser focusing it, and the arrow keys need focus
        this.canvas.focus({ preventScroll: true, focusVisible: false });
    }

    handleMouseMove(e) {
        if (!this.isDragging) return;
        this.handleBrightnessSelection(e);
        if (!e.touches) e.preventDefault();
    }

    handleMouseUp() {
        if (!this.isDragging) return;
        this.isDragging = false;

        // Apply the last position now, so the final value goes out before the commit
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
            this.performBrightnessSelection(this.pendingEvent);
        }

        if (this.value !== this.dragStartValue) {
            this.onCommit(this.value);
        }
        this.render();
    }

    // Runs at most once per frame, using the latest position
    handleBrightnessSelection(e) {
        this.pendingEvent = e;
        if (this.rafId) return;

        this.rafId = requestAnimationFrame(() => {
            this.rafId = null;
            this.performBrightnessSelection(this.pendingEvent);
        });
    }

    performBrightnessSelection(e) {
        // The picker may have been removed since this was scheduled
        if (!this.canvas) return;

        const rect = this.canvas.getBoundingClientRect();
        const pageY = e.touches ? e.touches[0].clientY : e.clientY;
        const y = pageY - rect.top;

        // Clamp to bounds
        const clampedY = Math.max(0, Math.min(this.height, y));

        // Calculate brightness (inverted - top is bright, bottom is dark)
        const brightness = 100 - (clampedY / this.height) * 100;

        this.value = brightness;
        this.onChange(this.value);
        this.render();
        this.updateAccessibility();
    }

    updateAccessibility() {
        this.canvas.setAttribute('aria-valuenow', Math.round(this.value));
        this.canvas.setAttribute('aria-valuetext', `Brightness: ${Math.round(this.value)}%`);
    }

    announceValueChange() {
        if (this.liveRegion) {
            this.liveRegion.textContent = `Brightness: ${Math.round(this.value)}%`;
        }
    }

    setValue(value) {
        this.value = value;
        this.render();
        this.updateAccessibility();
    }

    setColor(color) {
        this.color = color;
        this.render();
    }

    render() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        // Create gradient from the current color at full brightness to black
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);

        // Use the current hue and saturation for the gradient
        const topColor = this.hsvToRgb(this.color.h, this.color.s, 100);
        const bottomColor = { r: 0, g: 0, b: 0 };

        gradient.addColorStop(0, `rgb(${topColor.r}, ${topColor.g}, ${topColor.b})`);
        gradient.addColorStop(1, `rgb(${bottomColor.r}, ${bottomColor.g}, ${bottomColor.b})`);

        // Draw track with border
        this.ctx.save();
        this.drawRoundedRect(0, 0, this.width, this.height, 6);
        this.ctx.clip();

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);

        this.ctx.restore();

        // Draw track border (similar to color wheel)
        this.ctx.save();
        this.drawRoundedRect(0, 0, this.width, this.height, 6);
        this.ctx.strokeStyle = 'rgb(217, 214, 205)';
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
        this.ctx.restore();

        // Draw thumb
        this.drawThumb();

        // Draw debug info if enabled
        if (this.debug) {
            this.drawDebugInfo();
        }
    }

    drawRoundedRect(x, y, width, height, radius) {
        this.ctx.beginPath();
        this.ctx.moveTo(x + radius, y);
        this.ctx.lineTo(x + width - radius, y);
        this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.ctx.lineTo(x + width, y + height - radius);
        this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.ctx.lineTo(x + radius, y + height);
        this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.ctx.lineTo(x, y + radius);
        this.ctx.quadraticCurveTo(x, y, x + radius, y);
        this.ctx.closePath();
    }

    drawThumb() {
        const wheelSize = this.options.wheelSize || 215;
        const thumbY = this.height * (1 - this.value / 100);

        // Proportional thumb height and width based on wheel size
        const thumbHeight = Math.round(wheelSize * 0.047); // ~10px at 215px
        const thumbWidth = this.width + 6; // Extend 3px beyond each side
        const thumbRadius = Math.round(wheelSize * 0.023); // ~5px at 215px (more pill-shaped)
        const thumbTop = Math.max(0, Math.min(this.height - thumbHeight, thumbY - thumbHeight / 2));
        const thumbLeft = -3; // Start 3px to the left of track

        // Scale factor for hover/drag
        const scale = this.isHovering || this.isDragging ? 1.1 : 1.0;
        const scaledHeight = thumbHeight * scale;
        const scaledWidth = thumbWidth * scale;
        const scaledRadius = thumbRadius * scale;
        const scaledTop = thumbTop - (scaledHeight - thumbHeight) / 2;
        const scaledLeft = thumbLeft - (scaledWidth - thumbWidth) / 2;

        // Calculate the actual color at this brightness
        const rgb = this.hsvToRgb(this.color.h, this.color.s, this.value);

        // Draw shadow
        this.ctx.save();
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        this.ctx.shadowBlur = 6;
        this.ctx.shadowOffsetY = 2;

        // Main thumb body - pill shaped, extends beyond track
        this.ctx.fillStyle = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
        this.drawRoundedRect(scaledLeft, scaledTop, scaledWidth, scaledHeight, scaledRadius);
        this.ctx.fill();

        this.ctx.restore();

        // Draw white border for contrast
        this.ctx.save();
        this.drawRoundedRect(scaledLeft, scaledTop, scaledWidth, scaledHeight, scaledRadius);
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        this.ctx.restore();

        // Draw subtle outer border
        this.ctx.save();
        this.drawRoundedRect(scaledLeft, scaledTop, scaledWidth, scaledHeight, scaledRadius);
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
        this.ctx.restore();
    }

    drawDebugInfo() {
        const thumbY = this.height * (1 - this.value / 100);

        // Draw line showing current position
        this.ctx.beginPath();
        this.ctx.setLineDash([2, 2]);
        this.ctx.moveTo(this.width / 2, this.height);
        this.ctx.lineTo(this.width / 2, thumbY);
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        // Draw value text (rotated for vertical display)
        this.ctx.save();
        this.ctx.translate(this.width / 2, this.height / 2);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.font = '10px monospace';
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`V: ${Math.round(this.value)}%`, 0, 4);
        this.ctx.restore();
    }

    // Helper function for RGB conversion
    hsvToRgb(h, s, v) {
        h = (h / 360) * 6;
        s = s / 100;
        v = v / 100;

        const c = Math.floor(h);
        const f = h - c;
        const p = v * (1 - s);
        const q = v * (1 - f * s);
        const t = v * (1 - (1 - f) * s);
        const mod = c % 6;

        const r = [v, q, p, p, t, v][mod];
        const g = [t, v, v, q, p, p][mod];
        const b = [p, p, t, v, v, q][mod];

        return {
            r: Math.round(r * 255),
            g: Math.round(g * 255),
            b: Math.round(b * 255),
        };
    }

    dispose() {
        // Cleanup
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
        }

        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
        }

        // Remove event listeners
        this.canvas.removeEventListener('mousedown', this.handleMouseDown);
        this.canvas.removeEventListener('touchstart', this.handleMouseDown);
        this.canvas.removeEventListener('mouseenter', this.handleMouseEnter);
        this.canvas.removeEventListener('mouseleave', this.handleMouseLeave);
        document.removeEventListener('mousemove', this.handleMouseMove);
        document.removeEventListener('touchmove', this.handleMouseMove);
        document.removeEventListener('mouseup', this.handleMouseUp);
        document.removeEventListener('touchend', this.handleMouseUp);
        document.removeEventListener('touchcancel', this.handleMouseUp);
        this.canvas.removeEventListener('keydown', this.handleKeyDown);

        // Remove live region if it exists
        if (this.liveRegion && this.liveRegion.parentElement) {
            this.liveRegion.parentElement.removeChild(this.liveRegion);
        }
        this.liveRegion = null;

        // Clear references
        this.pendingEvent = null;
        this.ctx = null;
        this.canvas = null;
    }
}

export class ColorWheel {
    constructor(canvas, options = {}) {
        this.canvas = canvas;
        this.options = options;
        this.size = options.size || 215;
        this.onChange = options.onChange || (() => {});
        this.onCommit = options.onCommit || (() => {});
        this.debug = options.debug || false;

        this.color = { h: 0, s: 0, v: 100 };
        this.isDragging = false;
        this.rafId = null;
        this.wheelImage = null;
        this.resizeObserver = null;
        this.wheelCache = null;
        this.wheelCacheSize = 0;

        this.init();
    }

    init() {
        this.setupCanvas();
        this.setupAccessibility();
        this.bindEvents();
        this.setupResizeObserver();
        this.generateColorWheel(() => {
            this.render();
        });
    }

    setupCanvas() {
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = this.size * dpr;
        this.canvas.height = this.size * dpr;
        this.canvas.style.width = this.size + 'px';
        this.canvas.style.height = this.size + 'px';

        this.ctx = this.canvas.getContext('2d', { desynchronized: true });
        this.ctx.scale(dpr, dpr);

        this.radius = this.size / 2 - 10;
        this.centerX = this.size / 2;
        this.centerY = this.size / 2;
    }

    setSize(newSize) {
        // Update the size property
        this.size = newSize;

        // Recalculate canvas dimensions and context
        this.setupCanvas();

        // Regenerate the color wheel at the new size and re-render
        this.generateColorWheel(() => {
            this.render();
        });
    }

    setupAccessibility() {
        this.canvas.setAttribute('role', 'slider');
        this.canvas.setAttribute('tabindex', '0');
        this.canvas.setAttribute('aria-label', 'Color hue and saturation selector');
        this.canvas.setAttribute('aria-valuemin', '0');
        this.canvas.setAttribute('aria-valuemax', '360');
        this.canvas.setAttribute('aria-valuenow', Math.round(this.color.h));
        this.canvas.setAttribute(
            'aria-valuetext',
            `Hue: ${Math.round(this.color.h)}°, Saturation: ${Math.round(this.color.s)}%`
        );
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
                        this.generateColorWheel(() => {
                            this.render();
                        });
                    });
                }
            }, 100);
        });
        this.resizeObserver.observe(this.canvas.parentElement);
    }

    generateColorWheel(callback) {
        // Create high-quality wheel once and cache it
        if (this.wheelCache && this.wheelCacheSize === this.size) {
            this.wheelImage = this.wheelCache;
            if (callback) callback();
            return;
        }
        const tempCanvas = document.createElement('canvas');
        const wheelSize = 512; // High res for quality
        tempCanvas.width = wheelSize;
        tempCanvas.height = wheelSize;
        const tempCtx = tempCanvas.getContext('2d');

        const tempCenterX = wheelSize / 2;
        const tempCenterY = wheelSize / 2;
        const tempRadius = tempCenterX;

        // Clear canvas
        tempCtx.clearRect(0, 0, wheelSize, wheelSize);

        // Draw color wheel using radial lines
        // Start from -90° (top) instead of 0° (right) to put red at the top
        const stepSize = 1 / tempRadius; // Very small steps for smooth gradient

        for (let angle = -90; angle < 270; angle += stepSize) {
            const radians = (angle * Math.PI) / 180;
            const x = tempRadius * Math.cos(radians);
            const y = tempRadius * Math.sin(radians);

            // Convert angle to 0-360 range for HSL
            const hslAngle = (angle + 90 + 360) % 360;
            tempCtx.strokeStyle = `hsl(${hslAngle}, 100%, 50%)`;
            tempCtx.beginPath();
            tempCtx.moveTo(tempCenterX, tempCenterY);
            tempCtx.lineTo(tempCenterX + x, tempCenterY + y);
            tempCtx.stroke();
        }

        // Add saturation gradient (white center to transparent edge)
        const gradient = tempCtx.createRadialGradient(
            tempCenterX,
            tempCenterY,
            0,
            tempCenterX,
            tempCenterY,
            tempRadius
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

        tempCtx.fillStyle = gradient;
        tempCtx.beginPath();
        tempCtx.arc(tempCenterX, tempCenterY, tempRadius, 0, 2 * Math.PI);
        tempCtx.closePath();
        tempCtx.fill();

        // Add nice border
        tempCtx.beginPath();
        tempCtx.strokeStyle = 'rgb(38, 41, 50)';
        tempCtx.arc(tempCenterX, tempCenterY, tempRadius - 1, 0, 2 * Math.PI);
        tempCtx.stroke();

        // Convert to image for fast rendering and cache
        const img = new Image();
        img.onload = () => {
            // The picker may have been removed while the image was loading
            if (!this.canvas) return;
            this.wheelImage = img;
            this.wheelCache = img;
            this.wheelCacheSize = this.size;
            if (callback) callback();
        };
        img.src = tempCanvas.toDataURL();
    }

    bindEvents() {
        // Mouse/touch events
        this.handleMouseDown = this.handleMouseDown.bind(this);
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleMouseUp = this.handleMouseUp.bind(this);
        this.handleKeyDown = this.handleKeyDown.bind(this);

        this.canvas.addEventListener('mousedown', this.handleMouseDown);
        // Not passive: it has to stop the page scrolling and the extra mouse events after a tap
        this.canvas.addEventListener('touchstart', this.handleMouseDown, { passive: false });
        document.addEventListener('mousemove', this.handleMouseMove);
        document.addEventListener('touchmove', this.handleMouseMove, { passive: true });
        document.addEventListener('mouseup', this.handleMouseUp);
        document.addEventListener('touchend', this.handleMouseUp);
        document.addEventListener('touchcancel', this.handleMouseUp);
        this.canvas.addEventListener('keydown', this.handleKeyDown);
    }

    handleKeyDown(e) {
        const hueStep = e.shiftKey ? 10 : 1;
        const satStep = e.shiftKey ? 10 : 1;
        let handled = false;

        switch (e.key) {
            case 'ArrowRight':
                e.preventDefault();
                this.color.h = (this.color.h + hueStep) % 360;
                handled = true;
                break;
            case 'ArrowLeft':
                e.preventDefault();
                this.color.h = (this.color.h - hueStep + 360) % 360;
                handled = true;
                break;
            case 'ArrowUp':
                e.preventDefault();
                this.color.s = Math.min(100, this.color.s + satStep);
                handled = true;
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.color.s = Math.max(0, this.color.s - satStep);
                handled = true;
                break;
        }

        if (handled) {
            this.onChange(this.color);
            this.onCommit(this.color);
            this.render();
            this.updateAccessibility();
            this.announceValueChange();
        }
    }

    handleMouseDown(e) {
        this.isDragging = true;
        this.dragStartColor = { ...this.color };
        this.handleColorSelection(e);
        e.preventDefault();
        // preventDefault also stops the browser focusing it, and the arrow keys need focus
        this.canvas.focus({ preventScroll: true, focusVisible: false });
    }

    handleMouseMove(e) {
        if (!this.isDragging) return;
        this.handleColorSelection(e);
        if (!e.touches) e.preventDefault();
    }

    handleMouseUp() {
        if (!this.isDragging) return;
        this.isDragging = false;

        // Apply the last position now, so the final color goes out before the commit
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
            this.performColorSelection(this.pendingEvent);
        }

        const { h, s } = this.dragStartColor;
        if (this.color.h !== h || this.color.s !== s) {
            this.onCommit(this.color);
        }
    }

    // Runs at most once per frame, using the latest position
    handleColorSelection(e) {
        this.pendingEvent = e;
        if (this.rafId) return;

        this.rafId = requestAnimationFrame(() => {
            this.rafId = null;
            this.performColorSelection(this.pendingEvent);
        });
    }

    performColorSelection(e) {
        // Check if canvas still exists (may be disposed during async operations)
        if (!this.canvas) return;

        const rect = this.canvas.getBoundingClientRect();
        const pageX = e.touches ? e.touches[0].clientX : e.clientX;
        const pageY = e.touches ? e.touches[0].clientY : e.clientY;

        const x = pageX - rect.left;
        const y = pageY - rect.top;

        const deltaX = x - this.centerX;
        const deltaY = y - this.centerY;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        // Calculate angle and adjust for the new wheel orientation (red at top)
        let angle = (Math.atan2(deltaY, deltaX) * 180) / Math.PI;
        // Convert from atan2 coordinate system (0° = right) to our wheel system (0° = top/red)
        angle = (angle + 90 + 360) % 360;
        if (angle < 0) angle += 360;

        // Clamp distance to radius
        const saturation = Math.min(100, (distance / this.radius) * 100);

        this.color.h = angle;
        this.color.s = saturation;

        this.onChange(this.color);
        this.render();
        this.updateAccessibility();
    }

    updateAccessibility() {
        this.canvas.setAttribute('aria-valuenow', Math.round(this.color.h));
        this.canvas.setAttribute(
            'aria-valuetext',
            `Hue: ${Math.round(this.color.h)}°, Saturation: ${Math.round(this.color.s)}%`
        );
    }

    announceValueChange() {
        if (this.liveRegion) {
            this.liveRegion.textContent = `Hue: ${Math.round(
                this.color.h
            )}°, Saturation: ${Math.round(this.color.s)}%`;
        }
    }

    setColor(color) {
        this.color = { ...color };
        this.render();
        this.updateAccessibility();
    }

    render() {
        if (!this.wheelImage) return;

        this.ctx.clearRect(0, 0, this.size, this.size);

        // Save context state
        this.ctx.save();

        // Clip to circle
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, this.radius, 0, 2 * Math.PI);
        this.ctx.clip();
        this.ctx.closePath();

        // Draw checkerboard pattern for transparency
        this.drawCheckerboard();

        // Remove the rotation since we're generating the wheel with correct orientation
        // this.ctx.translate(this.centerX, this.centerY);
        // this.ctx.rotate((90 * Math.PI) / 180);
        // this.ctx.translate(-this.centerX, -this.centerY);

        // Apply brightness filter and alpha
        this.ctx.filter = `brightness(${this.color.v}%)`;
        this.ctx.globalAlpha = this.color.a !== undefined ? this.color.a : 1;

        // Draw the cached wheel image
        this.ctx.drawImage(
            this.wheelImage,
            0,
            0,
            this.wheelImage.width,
            this.wheelImage.height,
            0,
            0,
            this.size,
            this.size
        );

        // Reset filter and alpha
        this.ctx.filter = 'none';
        this.ctx.globalAlpha = 1;

        // Restore context state
        this.ctx.restore();

        // Draw outer border
        this.ctx.beginPath();
        this.ctx.strokeStyle = 'rgb(217, 214, 205)';
        this.ctx.arc(this.centerX, this.centerY, this.radius, 0, 2 * Math.PI);
        this.ctx.stroke();
        this.ctx.closePath();

        // Draw thumb
        this.drawThumb();

        // Draw debug info if enabled
        if (this.debug) {
            this.drawDebugInfo();
        }
    }

    drawCheckerboard() {
        // Create checkerboard pattern
        const checkerSize = 10;
        const checkerCanvas = document.createElement('canvas');
        checkerCanvas.width = checkerSize * 2;
        checkerCanvas.height = checkerSize * 2;
        const checkerCtx = checkerCanvas.getContext('2d');

        const lightColor = 'rgba(255, 255, 255, 1)';
        const darkColor = 'rgba(205, 205, 205, 1)';

        // Draw checker pattern
        checkerCtx.fillStyle = lightColor;
        checkerCtx.fillRect(0, 0, checkerSize, checkerSize);
        checkerCtx.fillRect(checkerSize, checkerSize, checkerSize, checkerSize);

        checkerCtx.fillStyle = darkColor;
        checkerCtx.fillRect(checkerSize, 0, checkerSize, checkerSize);
        checkerCtx.fillRect(0, checkerSize, checkerSize, checkerSize);

        const pattern = this.ctx.createPattern(checkerCanvas, 'repeat');
        this.ctx.fillStyle = pattern;
        this.ctx.fillRect(0, 0, this.size, this.size);
    }

    drawThumb() {
        // Calculate thumb position - need to adjust for coordinate system difference
        // Our wheel starts at -90° (top), but we need to convert to standard coordinates
        const angle = ((this.color.h - 90) * Math.PI) / 180;
        const radius = this.radius * (this.color.s / 100);

        const thumbX = this.centerX + radius * Math.cos(angle);
        const thumbY = this.centerY + radius * Math.sin(angle);

        // Calculate RGB color for thumb
        const rgb = this.hsvToRgb(this.color.h, this.color.s, this.color.v);

        // Draw outer white ring
        this.ctx.beginPath();
        this.ctx.arc(thumbX, thumbY, 10, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#fff';
        this.ctx.fill();
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
        this.ctx.lineWidth = 1;
        this.ctx.stroke();

        // Draw inner color circle
        this.ctx.beginPath();
        this.ctx.arc(thumbX, thumbY, 7, 0, 2 * Math.PI);
        this.ctx.fillStyle = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
        this.ctx.fill();
    }

    drawDebugInfo() {
        // Debug info
        this.ctx.save();

        // Draw line from center to thumb
        const angle = ((this.color.h - 90) * Math.PI) / 180;
        const radius = this.radius * (this.color.s / 100);
        const thumbX = this.centerX + radius * Math.cos(angle);
        const thumbY = this.centerY + radius * Math.sin(angle);

        this.ctx.beginPath();
        this.ctx.setLineDash([3, 3]);
        this.ctx.moveTo(this.centerX, this.centerY);
        this.ctx.lineTo(thumbX, thumbY);
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.stroke();

        // Draw arc showing angle
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, 30, 0, angle, false);
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.stroke();

        // Draw text info
        this.ctx.font = '10px monospace';
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillText(`H: ${Math.round(this.color.h)}°`, 5, 15);
        this.ctx.fillText(`S: ${Math.round(this.color.s)}%`, 5, 30);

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
        this.wheelImage = null;
        this.wheelCache = null;
        this.pendingEvent = null;
        this.ctx = null;
        this.canvas = null;
    }
}

/**
 * Enhanced Canvas Wheel Control with Performance Optimizations
 * Includes resize debouncing, passive event listeners, and canvas caching
 */

export class CanvasWheelControl {
    constructor(canvas, options = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', {
            alpha: false, // Better performance for opaque content
            desynchronized: true, // Allow desynchronized rendering
        });

        this.size = options.size || 240;
        this.hue = 0;
        this.saturation = 100;

        // Event handlers
        this.onChange = options.onChange || (() => {});
        this.onInput = options.onInput || (() => {});

        // Performance optimizations
        this.isDragging = false;
        this.isDisposed = false;
        this.rafId = null;
        this.resizeTimeout = null;
        this.renderCache = new Map();
        this.cacheInvalidated = true;

        // Resize observer with debouncing
        this.setupResizeObserver();

        // Initialize
        this.setupCanvas();
        this.setupEventListeners();
        this.render();
    }

    /**
     * Setup resize observer with debouncing
     */
    setupResizeObserver() {
        if (!window.ResizeObserver || this.isDisposed) return;

        this.resizeObserver = new ResizeObserver((_entries) => {
            // Clear any pending resize
            if (this.resizeTimeout) {
                clearTimeout(this.resizeTimeout);
            }

            // Debounce resize operations (100ms)
            this.resizeTimeout = setTimeout(() => {
                if (!this.isDragging && !this.isDisposed) {
                    this.invalidateCache();
                    this.setupCanvas();
                    this.scheduleRender();
                }
            }, 100);
        });

        // Observe the canvas parent for size changes
        const parent = this.canvas.parentElement;
        if (parent) {
            this.resizeObserver.observe(parent);
        }
    }

    /**
     * Setup event listeners with passive optimization where possible
     */
    setupEventListeners() {
        // Mouse events
        this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));

        // Touch events with passive optimization
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this), {
            passive: false, // Need to prevent default for touch
        });

        this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this), {
            passive: false, // Need coordinates
        });

        this.canvas.addEventListener('touchend', this.handleTouchEnd.bind(this), {
            passive: true, // Can be passive
        });

        // Document level events for drag handling
        this.mouseMoveHandler = this.handleMouseMove.bind(this);
        this.mouseUpHandler = this.handleMouseUp.bind(this);

        // Keyboard events
        this.canvas.addEventListener('keydown', this.handleKeyDown.bind(this), {
            passive: false,
        });

        // Focus events (passive)
        this.canvas.addEventListener(
            'focus',
            () => {
                this.canvas.classList.add('focused');
            },
            { passive: true }
        );

        this.canvas.addEventListener(
            'blur',
            () => {
                this.canvas.classList.remove('focused');
            },
            { passive: true }
        );
    }

    /**
     * Cache management
     */
    invalidateCache() {
        this.cacheInvalidated = true;
        this.renderCache.clear();
    }

    getCacheKey(type, ...params) {
        return `${type}:${params.join(',')}`;
    }

    getCachedCanvas(key, width, height, generator) {
        if (this.renderCache.has(key) && !this.cacheInvalidated) {
            return this.renderCache.get(key);
        }

        // Create cached canvas
        const cachedCanvas = document.createElement('canvas');
        cachedCanvas.width = width;
        cachedCanvas.height = height;
        const cachedCtx = cachedCanvas.getContext('2d');

        generator(cachedCtx, width, height);

        this.renderCache.set(key, cachedCanvas);
        return cachedCanvas;
    }

    /**
     * Optimized canvas setup
     */
    setupCanvas() {
        if (this.isDisposed) return;

        const dpr = window.devicePixelRatio || 1;

        // Set display size
        this.canvas.style.width = `${this.size}px`;
        this.canvas.style.height = `${this.size}px`;

        // Set actual size (for HiDPI)
        const actualSize = this.size * dpr;
        this.canvas.width = actualSize;
        this.canvas.height = actualSize;

        // Scale context for HiDPI
        this.ctx.scale(dpr, dpr);

        // Invalidate cache when canvas size changes
        this.invalidateCache();
    }

    /**
     * Scheduled rendering using RAF
     */
    scheduleRender() {
        if (this.rafId || this.isDisposed) return;

        this.rafId = requestAnimationFrame(() => {
            this.rafId = null;
            if (!this.isDisposed) {
                this.render();
            }
        });
    }

    /**
     * Optimized rendering with caching
     */
    render() {
        if (this.isDisposed) return;

        const size = this.size;
        const center = size / 2;
        const radius = center - 10;

        // Clear canvas
        this.ctx.clearRect(0, 0, size, size);

        // Render cached color wheel
        const wheelKey = this.getCacheKey('wheel', size);
        const wheelCanvas = this.getCachedCanvas(wheelKey, size, size, (ctx, w, h) => {
            this.renderColorWheel(ctx, w / 2, h / 2, radius);
        });

        this.ctx.drawImage(wheelCanvas, 0, 0);

        // Render cursor (not cached as it changes frequently)
        this.renderCursor();

        this.cacheInvalidated = false;
    }

    /**
     * Render color wheel to cached canvas
     */
    renderColorWheel(ctx, centerX, centerY, radius) {
        // Create radial gradient for saturation
        const saturationGradient = ctx.createRadialGradient(
            centerX,
            centerY,
            0,
            centerX,
            centerY,
            radius
        );
        saturationGradient.addColorStop(0, '#ffffff');
        saturationGradient.addColorStop(1, 'transparent');

        // Draw hue wheel
        for (let angle = 0; angle < 360; angle++) {
            const startAngle = ((angle - 1) * Math.PI) / 180;
            const endAngle = (angle * Math.PI) / 180;

            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            ctx.arc(centerX, centerY, 0, endAngle, startAngle, true);
            ctx.closePath();

            const hsl = `hsl(${angle}, 100%, 50%)`;
            ctx.fillStyle = hsl;
            ctx.fill();
        }

        // Apply saturation gradient
        ctx.globalCompositeOperation = 'source-atop';
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.fillStyle = saturationGradient;
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
    }

    /**
     * Render cursor (not cached)
     */
    renderCursor() {
        const center = this.size / 2;
        const maxRadius = center - 10;
        const distance = (this.saturation / 100) * maxRadius;
        const angle = (this.hue * Math.PI) / 180;

        const x = center + Math.cos(angle) * distance;
        const y = center + Math.sin(angle) * distance;

        // Draw cursor
        this.ctx.save();
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.fillStyle = `hsl(${this.hue}, ${this.saturation}%, 50%)`;
        this.ctx.lineWidth = 3;
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        this.ctx.shadowBlur = 4;

        this.ctx.beginPath();
        this.ctx.arc(x, y, 8, 0, 2 * Math.PI);
        this.ctx.fill();
        this.ctx.stroke();
        this.ctx.restore();
    }

    /**
     * Event handlers with throttling
     */
    handleMouseDown(e) {
        e.preventDefault();
        this.isDragging = true;
        this.updateFromEvent(e);

        document.addEventListener('mousemove', this.mouseMoveHandler, { passive: false });
        document.addEventListener('mouseup', this.mouseUpHandler, { passive: true });
    }

    handleMouseMove(e) {
        if (this.isDragging) {
            e.preventDefault();
            this.updateFromEvent(e);
        }
    }

    handleMouseUp(_e) {
        if (this.isDragging) {
            this.isDragging = false;
            this.onChange(this.hue, this.saturation);

            document.removeEventListener('mousemove', this.mouseMoveHandler);
            document.removeEventListener('mouseup', this.mouseUpHandler);
        }
    }

    handleTouchStart(e) {
        e.preventDefault();
        this.isDragging = true;
        this.updateFromEvent(e.touches[0]);
    }

    handleTouchMove(e) {
        if (this.isDragging) {
            e.preventDefault();
            this.updateFromEvent(e.touches[0]);
        }
    }

    handleTouchEnd(_e) {
        if (this.isDragging) {
            this.isDragging = false;
            this.onChange(this.hue, this.saturation);
        }
    }

    /**
     * Optimized coordinate calculation
     */
    updateFromEvent(e) {
        const rect = this.canvas.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const x = e.clientX - rect.left - centerX;
        const y = e.clientY - rect.top - centerY;

        const distance = Math.sqrt(x * x + y * y);
        const maxRadius = this.size / 2 - 10;

        if (distance <= maxRadius) {
            const angle = Math.atan2(y, x);
            this.hue = ((angle * 180) / Math.PI + 360) % 360;
            this.saturation = Math.min((distance / maxRadius) * 100, 100);

            this.scheduleRender();
            this.onInput(this.hue, this.saturation);
        }
    }

    /**
     * Keyboard navigation with throttling
     */
    handleKeyDown(e) {
        let changed = false;
        const step = e.shiftKey ? 10 : 1;

        switch (e.key) {
            case 'ArrowLeft':
                this.hue = (this.hue - step + 360) % 360;
                changed = true;
                break;
            case 'ArrowRight':
                this.hue = (this.hue + step) % 360;
                changed = true;
                break;
            case 'ArrowUp':
                this.saturation = Math.min(this.saturation + step, 100);
                changed = true;
                break;
            case 'ArrowDown':
                this.saturation = Math.max(this.saturation - step, 0);
                changed = true;
                break;
        }

        if (changed) {
            e.preventDefault();
            this.scheduleRender();
            this.onInput(this.hue, this.saturation);
            this.onChange(this.hue, this.saturation);
        }
    }

    /**
     * Public API methods
     */
    setValue(hue, saturation) {
        if (this.hue !== hue || this.saturation !== saturation) {
            this.hue = hue;
            this.saturation = saturation;
            this.scheduleRender();
        }
    }

    setSize(size) {
        if (this.size !== size) {
            this.size = size;
            this.setupCanvas();
            this.scheduleRender();
        }
    }

    /**
     * Cleanup
     */
    dispose() {
        this.isDisposed = true;

        // Cancel any pending animations
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }

        if (this.resizeTimeout) {
            clearTimeout(this.resizeTimeout);
            this.resizeTimeout = null;
        }

        // Cleanup resize observer
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
            this.resizeObserver = null;
        }

        // Remove event listeners
        document.removeEventListener('mousemove', this.mouseMoveHandler);
        document.removeEventListener('mouseup', this.mouseUpHandler);

        // Clear cache
        this.renderCache.clear();

        // Clear references
        this.canvas = null;
        this.ctx = null;
    }
}

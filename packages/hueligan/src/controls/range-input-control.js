import { ColorUtils } from '../utils/color-utils';
import { createElement, getDocument } from '../utils/dom-validation';

export class RangeInputControl {
    constructor(element, options = {}) {
        this.root = element;
        this.min = Number(element.dataset.min);
        this.max = Number(element.dataset.max);
        this.step = Number(element.dataset.step) || 1;
        this.onChange = options.onChange || (() => {});
        this.onInput = options.onInput || (() => {});

        this.value = Number(element.dataset.value) || 0;
        this.isDragging = false;
        this.hasDragged = false;
        this.isKeyInput = false;
        this.isFocused = false;
        this.startX = 0;
        this.startValue = 0;
        this.rafId = null;
        this.resizeTimeout = null;

        this.progressBar = element.querySelector('.range-input-progress');
        this.valueDisplay = element.querySelector('.range-input-value');
        this.hiddenInput = element.querySelector('.range-input');
        this.detailsBlock = element.querySelector('.range-input-details-block');
        this.enterBlock = element.querySelector('.range-input-enter-block');

        this.cursorElement = createElement('div');
        this.cursorElement.classList.add('cursor-folding-screen');

        this.init();
    }

    init() {
        this.setupAccessibility();
        this.updateDisplay();
        this.bindEvents();
    }

    setupAccessibility() {
        const label = this.root.querySelector('.range-input-label')?.textContent || 'Value';
        this.root.setAttribute('role', 'slider');
        this.root.setAttribute('aria-label', label + ' input');
        this.root.setAttribute('aria-valuemin', this.min);
        this.root.setAttribute('aria-valuemax', this.max);
        this.root.setAttribute('aria-valuenow', this.value);
        this.root.setAttribute('aria-valuetext', this.value.toString());
        this.root.setAttribute('tabindex', '0');

        // Hide inner input from screen readers
        this.hiddenInput?.setAttribute('tabindex', '-1');
        this.hiddenInput?.setAttribute('aria-hidden', 'true');
    }

    bindEvents() {
        // Bind all event handlers
        this.handleMouseDown = this.handleMouseDown.bind(this);
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleMouseUp = this.handleMouseUp.bind(this);
        this.handleKeyDown = this.handleKeyDown.bind(this);

        this.root.addEventListener('mousedown', this.handleMouseDown);
        this.root.addEventListener('touchstart', this.handleMouseDown, {
            passive: false,
        });

        // Keyboard events
        this.root.addEventListener('keydown', this.handleKeyDown);

        // Focus events
        this.root.addEventListener('focus', () => {
            this.isFocused = true;
            this.root.classList.add('range-input-control--focused');
        });

        this.root.addEventListener('blur', () => {
            this.isFocused = false;
            this.root.classList.remove('range-input-control--focused');
        });

        // Hidden input events for keyboard entry
        if (this.hiddenInput) {
            this.hiddenInput.addEventListener('blur', () => {
                this.exitKeyInputMode();
                const newValue = parseFloat(this.hiddenInput.value);
                if (!isNaN(newValue)) {
                    this.setValue(newValue);
                    this.onChange(this.value);
                } else {
                    this.hiddenInput.value = this.value;
                }
            });

            this.hiddenInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const newValue = parseFloat(this.hiddenInput.value);
                    if (!isNaN(newValue)) {
                        this.setValue(newValue);
                        this.onChange(this.value);
                    }
                    this.exitKeyInputMode();
                    this.root.focus();
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    this.hiddenInput.value = this.value;
                    this.exitKeyInputMode();
                    this.root.focus();

                    // Shake animation for cancel
                    this.root.style.animation = 'shake 200ms ease-in-out';
                    setTimeout(() => {
                        this.root.style.animation = '';
                    }, 200);
                }
            });
        }
    }

    handleKeyDown(e) {
        if (this.root.classList.contains('range-input-control--disabled')) return;

        // If in text input mode and Enter is pressed, exit the mode
        if (this.isKeyInput && e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            this.exitKeyInputMode();
            this.root.focus();
            return;
        }

        // Skip other keys if in text input mode
        if (this.isKeyInput) return;

        const step = e.shiftKey ? this.step * 10 : this.step;
        let handled = false;

        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowUp':
                e.preventDefault();
                this.setValue(Math.min(this.max, this.value + step));
                this.onInput(this.value);
                this.onChange(this.value);
                handled = true;
                break;
            case 'ArrowLeft':
            case 'ArrowDown':
                e.preventDefault();
                this.setValue(Math.max(this.min, this.value - step));
                this.onInput(this.value);
                this.onChange(this.value);
                handled = true;
                break;
            case 'Home':
                e.preventDefault();
                this.setValue(this.min);
                this.onChange(this.value);
                handled = true;
                break;
            case 'End':
                e.preventDefault();
                this.setValue(this.max);
                this.onChange(this.value);
                break;
            case 'PageUp':
                e.preventDefault();
                this.setValue(Math.min(this.max, this.value + this.step * 10));
                this.onChange(this.value);
                handled = true;
                break;
            case 'PageDown':
                e.preventDefault();
                this.setValue(Math.max(this.min, this.value - this.step * 10));
                this.onChange(this.value);
                handled = true;
                break;
            case 'Enter':
                e.preventDefault();
                e.stopPropagation();
                this.enterKeyInputMode();
                handled = true;
                break;
        }

        if (handled) {
            this.announceValueChange();
        }
    }

    handleMouseMove(e) {
        if (!this.isDragging) return;

        const currentX = e.touches ? e.touches[0].pageX : e.pageX;
        // Mark as dragged if moved more than 5 pixels
        if (Math.abs(currentX - this.startX) > 5) {
            this.hasDragged = true;
        }

        this.handleDrag(e);
    }

    handleMouseUp(_e) {
        if (!this.isDragging) return;
        this.isDragging = false;
        this.root.classList.remove('range-input-control--mouse-move-mode');

        if (this.cursorElement.parentNode) {
            getDocument().body.removeChild(this.cursorElement);
        }

        // Only enter text mode if it was a click (no drag)
        if (!this.hasDragged) {
            this.enterKeyInputMode();
        } else {
            this.onChange(this.value);
        }

        const doc = getDocument();
        doc.removeEventListener('mousemove', this.handleMouseMove);
        doc.removeEventListener('touchmove', this.handleMouseMove);
        doc.removeEventListener('mouseup', this.handleMouseUp);
        doc.removeEventListener('touchend', this.handleMouseUp);
    }

    handleMouseDown(e) {
        e.preventDefault();
        // Don't stop propagation - let parent elements handle their own events

        if (this.root.classList.contains('range-input-control--disabled')) return;

        this.isDragging = true;
        this.startX = e.touches ? e.touches[0].pageX : e.pageX;
        this.startValue = this.value;
        this.hasDragged = false; // Track if we actually dragged

        // Add dragging class and cursor
        this.root.classList.add('range-input-control--mouse-move-mode');
        getDocument().body.appendChild(this.cursorElement);
        this.cursorElement.focus();

        // Bind document events
        const handleMouseMove = (event) => {
            this.handleMouseMove(event);
        };

        const handleMouseUp = (_e) => {
            this.handleMouseUp(_e);
        };

        const doc = getDocument();
        doc.addEventListener('mousemove', handleMouseMove, { passive: false });
        doc.addEventListener('touchmove', handleMouseMove, { passive: false });
        doc.addEventListener('mouseup', handleMouseUp);
        doc.addEventListener('touchend', handleMouseUp);
    }

    handleDrag(e) {
        if (this.rafId) return;

        this.rafId = requestAnimationFrame(() => {
            const currentX = e.touches ? e.touches[0].pageX : e.pageX;
            const bounds = this.root.getBoundingClientRect();
            const deltaX = ((currentX - this.startX) / bounds.width) * (this.max - this.min);

            // Handle edge scrolling
            if (currentX === 0) {
                this.setValue(this.value - this.step);
            } else if (currentX === window.innerWidth - 1) {
                this.setValue(this.value + this.step);
            } else {
                this.setValue(this.startValue + deltaX);
                this.startX = currentX;
                this.startValue = this.value;
            }

            this.onInput(this.value);
            this.rafId = null;
        });
    }

    enterKeyInputMode() {
        this.isKeyInput = true;
        this.root.classList.add('range-input-control--key-input-mode');

        if (this.enterBlock && this.detailsBlock && this.hiddenInput) {
            this.enterBlock.style.display = 'block';
            this.detailsBlock.style.display = 'none';
            this.hiddenInput.value = this.value;
            this.hiddenInput.focus();
            this.hiddenInput.select();
        }
    }

    exitKeyInputMode() {
        this.isKeyInput = false;
        this.root.classList.remove('range-input-control--key-input-mode');

        if (this.enterBlock && this.detailsBlock) {
            this.enterBlock.style.display = 'none';
            this.detailsBlock.style.display = 'flex';
        }
    }

    setValue(value) {
        // Clamp and round value
        value = Math.max(this.min, Math.min(this.max, value));
        value = ColorUtils.round(Number(value), ColorUtils.countDecimals(this.step));

        this.value = value;
        this.root.dataset.value = value;
        this.updateDisplay();
    }

    updateDisplay() {
        const percentage = ((this.value - this.min) / (this.max - this.min)) * 100;

        if (this.progressBar) {
            this.progressBar.style.width = `${percentage}%`;
        }

        if (this.valueDisplay) {
            this.valueDisplay.textContent = Math.round(this.value);
        }

        if (this.hiddenInput) {
            this.hiddenInput.value = this.value;
        }

        // Update ARIA
        this.root.setAttribute('aria-valuenow', this.value);
        this.root.setAttribute('aria-valuetext', this.value.toString());
    }

    announceValueChange() {
        const doc = getDocument();
        const announcement = createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        const label = this.root.querySelector('.range-input-label')?.textContent || 'Value';
        announcement.textContent = `${label} ${Math.round(this.value * 100) / 100}`;
        doc.body.appendChild(announcement);

        setTimeout(() => {
            if (doc.body.contains(announcement)) {
                doc.body.removeChild(announcement);
            }
        }, 1000);
    }

    dispose() {
        // Cancel any pending animations
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }

        if (this.resizeTimeout) {
            clearTimeout(this.resizeTimeout);
            this.resizeTimeout = null;
        }

        // Remove cursor element if present
        if (this.cursorElement.parentNode) {
            getDocument().body.removeChild(this.cursorElement);
        }

        // Remove event listeners and clean up
        this.root = null;
        this.progressBar = null;
        this.valueDisplay = null;
        this.hiddenInput = null;
    }
}

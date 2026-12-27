export class TextInputControl {
    constructor(element, options = {}) {
        this.root = element;
        this.isAlphanumeric = element.dataset.isAlphanumeric === 'true';
        this.maxLength = parseInt(element.dataset.maxLength) || (this.isAlphanumeric ? 6 : null);
        this.onChange = options.onChange || (() => {});
        this.onInput = options.onInput || (() => {});

        this.value = element.dataset.value || '';
        this.isFocused = false;

        this.valueDisplay = element.querySelector('.text-input-value');
        this.hiddenInput = element.querySelector('.text-input');
        this.detailsBlock = element.querySelector('.text-input-details-block');
        this.enterBlock = element.querySelector('.text-input-enter-block');

        this.init();
    }

    init() {
        this.setupAccessibility();
        this.updateDisplay();
        this.bindEvents();
    }

    setupAccessibility() {
        const label = this.root.querySelector('.text-input-label')?.textContent || 'Text';
        this.root.setAttribute('role', 'textbox');
        this.root.setAttribute('aria-label', label + ' input');
        this.root.setAttribute('aria-valuetext', this.value);
        this.root.setAttribute('tabindex', '0');

        if (this.hiddenInput) {
            this.hiddenInput.setAttribute('tabindex', '-1');
            this.hiddenInput.setAttribute('aria-hidden', 'true');
        }
    }

    bindEvents() {
        // Container keyboard handler
        this.root.addEventListener('keydown', (e) => {
            if (this.root.classList.contains('text-input-control--disabled')) return;

            // If already in edit mode and Enter is pressed, exit
            if (this.isFocused && e.key === 'Enter') {
                e.preventDefault();
                this.exitEditMode();
                this.root.focus();
            } else if (e.key === 'Enter' && !this.isFocused) {
                e.preventDefault();
                this.enterEditMode();
            }
        });

        // Click handler
        this.root.addEventListener('click', (e) => {
            e.stopPropagation();
            if (this.root.classList.contains('text-input-control--disabled')) return;
            this.enterEditMode();
        });

        // Hidden input handlers
        if (this.hiddenInput) {
            this.hiddenInput.addEventListener('blur', () => {
                this.setValue(this.hiddenInput.value);
                this.onChange(this.value);
                this.exitEditMode();
            });

            this.hiddenInput.addEventListener('input', () => {
                if (this.isAlphanumeric) {
                    // Filter to alphanumeric only
                    this.hiddenInput.value = this.hiddenInput.value
                        .replace(/[^a-zA-Z0-9]/g, '')
                        .toUpperCase();
                }

                if (this.maxLength && this.hiddenInput.value.length > this.maxLength) {
                    this.hiddenInput.value = this.hiddenInput.value.substr(0, this.maxLength);
                }

                this.onInput(this.hiddenInput.value);
            });

            this.hiddenInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.hiddenInput.blur();
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    this.hiddenInput.value = this.value;
                    this.hiddenInput.blur();

                    // Shake animation
                    this.root.style.animation = 'hueligan-shake 200ms ease-in-out';
                    setTimeout(() => {
                        this.root.style.animation = '';
                    }, 200);
                }
            });
        }

        // Focus handlers
        this.root.addEventListener('focus', () => {
            this.root.classList.add('text-input-control--focused');
        });

        this.root.addEventListener('blur', () => {
            this.root.classList.remove('text-input-control--focused');
        });
    }

    enterEditMode() {
        this.isFocused = true;

        if (this.enterBlock && this.detailsBlock && this.hiddenInput) {
            this.enterBlock.style.display = 'block';
            this.detailsBlock.style.display = 'none';
            this.hiddenInput.value = this.value;
            this.hiddenInput.focus();
            this.hiddenInput.select();
        }
    }

    exitEditMode() {
        this.isFocused = false;

        if (this.enterBlock && this.detailsBlock) {
            this.enterBlock.style.display = 'none';
            this.detailsBlock.style.display = 'flex';
        }
    }

    setValue(value) {
        if (this.isAlphanumeric) {
            value = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
        }

        if (this.maxLength) {
            value = value.substr(0, this.maxLength);
        }

        this.value = value;
        this.root.dataset.value = value;
        this.updateDisplay();
    }

    updateDisplay() {
        if (this.valueDisplay) {
            this.valueDisplay.textContent = this.value;
        }

        if (this.hiddenInput) {
            this.hiddenInput.value = this.value;
        }

        // Update ARIA
        this.root.setAttribute('aria-valuetext', this.value);
    }

    dispose() {
        this.root = null;
        this.valueDisplay = null;
        this.hiddenInput = null;
    }
}

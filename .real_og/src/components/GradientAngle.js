class GradientAngle {
    constructor(gradient, initialAngle) {
        this.gradient = gradient;
        this.angle = initialAngle;
        this.element = null;
        this.pointer = null;
        this.input = null;
        this.dragging = false;
        this.centerX = 0;
        this.centerY = 0;
    }

    render(element) {
        this.element = element || document.createElement('div');
        this.element.classList.add('sp-angle');

        this.pointer = document.createElement('div');
        this.pointer.className = 'sp-angle__pointer';

        this.input = document.createElement('input');
        this.input.type = 'number';
        this.input.min = 0;
        this.input.max = 360;
        this.input.value = this.angle;

        this.element.appendChild(this.pointer);
        this.element.appendChild(this.input);

        this.setupEventListeners();
        this.updateAngle(this.angle);

        return this.element;
    }

    setupEventListeners() {
        this.element.addEventListener('mousedown', this.startDrag.bind(this));
        document.addEventListener('mousemove', this.drag.bind(this));
        document.addEventListener('mouseup', this.endDrag.bind(this));
        this.input.addEventListener(
            'change',
            this.handleInputChange.bind(this)
        );
    }

    startDrag(e) {
        this.dragging = true;
        const rect = this.element.getBoundingClientRect();
        this.centerX = rect.left + rect.width / 2;
        this.centerY = rect.top + rect.height / 2;
        this.drag(e);
    }

    drag(e) {
        if (!this.dragging) return;
        const dx = e.clientX - this.centerX;
        const dy = e.clientY - this.centerY;
        const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
        this.updateAngle(angle);
    }

    endDrag() {
        this.dragging = false;
    }

    handleInputChange(e) {
        this.updateAngle(parseFloat(e.target.value));
    }

    updateAngle(angle) {
        this.angle = (angle + 360) % 360;
        this.pointer.style.transform = `rotate(${this.angle}deg)`;
        this.input.value = Math.round(this.angle);
        this.gradient.setAngle(this.angle);
    }
}

export default GradientAngle;

import { rgbToHex, rgbToString } from '../utils/colorHelpers';
import Drag from './Drag';

class Point {
    constructor(gradient, colorAndPosition) {
        this.gradient = gradient;
        this.color = colorAndPosition ? colorAndPosition[0] : [0, 0, 0, 1];
        this.position = colorAndPosition ? colorAndPosition[1] : 0;
        this.isActive = false;

        this.dom = null;
        this.pointBG = null;
        this.input = null;

        this.initialize();
    }

    initialize() {
        this.createDomElement();
        this.setupEventListeners();
        this.updateVisuals();
    }

    createDomElement() {
        this.dom = document.createElement('div');
        this.dom.classList.add('gradient-point');

        this.pointBG = document.createElement('div');
        this.pointBG.classList.add('gradient-point-color');

        this.input = document.createElement('input');
        this.input.type = 'number';
        this.input.min = 0;
        this.input.max = 100;
        this.input.value = this.position;

        this.dom.appendChild(this.pointBG);
        this.dom.appendChild(this.input);

        this.positionPoint();
    }

    positionPoint() {
        this.dom.style.left = `${this.position}%`;
    }

    setupEventListeners() {
        new Drag(this, this.dom, this.gradient.width);
        this.dom.addEventListener('pointerdown', () => this.setActive());
        this.input.addEventListener(
            'change',
            this.handleInputChange.bind(this)
        );
    }

    handleInputChange(event) {
        this.setPosition(parseFloat(event.target.value));
    }

    updateVisuals() {
        const rgbString = rgbToString(this.color);
        this.pointBG.style.backgroundColor = rgbString;
        this.input.value = this.position;
    }

    setActive() {
        this.gradient.points.forEach((point) => point.removeActive());
        this.isActive = true;
        this.dom.classList.add('is-active');
    }

    removeActive() {
        this.isActive = false;
        this.dom.classList.remove('is-active');
    }

    setColor(color) {
        this.color = color;
        this.updateVisuals();
        this.gradient.updateColor(this);
    }

    setPosition(position) {
        this.position = Math.max(0, Math.min(100, position));
        this.positionPoint();
        this.updateVisuals();
        this.gradient.updateGradient();
    }

    destroy() {
        this.dom.remove();
        this.gradient.removePoint(this);
    }
}

export default Point;

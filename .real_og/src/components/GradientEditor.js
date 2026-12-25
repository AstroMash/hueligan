import Point from './Point';
import GradientTrack from './GradientTrack';
import GradientStops from './GradientStops';
import GradientOptions from './GradientOptions';
import GradientPresets from './GradientPresets';
import { getGradientString } from '../utils/gradientHelpers';
import EventEmitter from '../utils/EventEmitter';
import '../styles/GradientEditor.css';

class GradientEditor {
    constructor(stops, type, angle, index) {
        this.stops = stops;
        this.type = type;
        this.angle = angle;
        this.index = index;
        this.points = this.stops.map((stop) => new Point(this, stop));
        this.components = {
            track: new GradientTrack(this),
            stops: new GradientStops(this),
            options: new GradientOptions(this),
            presets: new GradientPresets(this),
        };
        this.elements = {
            container: null,
            preview: null,
            track: null,
            stops: null,
            options: null,
            presets: null,
        };
        this.eventEmitter = new EventEmitter();
    }

    render(parent) {
        this.createElements(parent);
        this.renderComponents();
        this.emit('gradientInit');
    }

    createElements(parent) {
        // Outer container
        this.elements.container = this.createDiv('sp-gradient');

        // Top level elements
        this.elements.preview = this.createDiv('sg-preview');
        this.elements.track = this.createDiv('sg-track');
        this.elements.options = this.createDiv('sg-options');
        this.elements.stops = this.createDiv('sg-stops');
        this.elements.presets = this.createDiv('sg-presets');

        this.elements.container.appendChild(this.elements.preview);
        this.elements.container.appendChild(this.elements.track);
        this.elements.container.appendChild(this.elements.options);
        this.elements.container.appendChild(this.elements.stops);
        this.elements.container.appendChild(this.elements.presets);

        parent.appendChild(this.elements.container);
    }

    renderComponents() {
        this.renderPreview();
        this.components.track.render(this.elements.track);
        this.components.options.render(this.elements.options);
        this.components.stops.render(this.elements.stops);
        this.components.presets.render(this.elements.presets);
    }

    createDiv(className) {
        const div = document.createElement('div');
        div.className = className;
        return div;
    }
    getGradientString() {
        return getGradientString(this.type, this.angle, this.points);
    }

    getCSS() {
        return `background: ${this.getGradientString()};`;
    }

    updateGradient() {
        this.points.sort((a, b) => a.position - b.position);
        this.components.track.update();
        this.components.stops.update();
        this.renderPreview();
        this.emit('gradientChange');
    }

    renderPreview() {
        this.elements.preview.style.background = this.getGradientString();
    }

    addPoint(color, position) {
        const newPoint = new Point(this, [color, position]);
        this.points.push(newPoint);
        this.updateGradient();
    }

    removePoint(index) {
        if (this.points.length <= 2) {
            console.warn('You must have at least 2 points');
            return;
        }
        this.points.splice(index, 1);
        this.updateGradient();
    }

    getType() {
        return this.type;
    }

    getAngle() {
        return this.angle;
    }

    getStops() {
        return this.points;
    }

    setType(type) {
        this.type = type;
        this.updateGradient();
    }

    setAngle(angle) {
        this.angle = angle;
        this.updateGradient();
    }

    updateColor(color) {
        // Assuming this is called by a Point
        this.updateGradient();
    }

    getActivePoint() {
        return this.points.find((point) => point.isActive);
    }

    setActivePointByIndex(index) {
        const point = this.points[index];
        this.setActivePoint(point);
    }

    setActivePoint(point) {
        this.points.forEach((p) => p.removeActive());
        point.setActive();
    }

    // Event emitter methods
    on(eventName, listener) {
        this.eventEmitter.on(eventName, listener);
    }

    off(eventName, listener) {
        this.eventEmitter.off(eventName, listener);
    }

    once(eventName, listener) {
        this.eventEmitter.once(eventName, listener);
    }

    emit(eventName, args) {
        this.eventEmitter.emitEvent(eventName, args);
    }
}

export default GradientEditor;

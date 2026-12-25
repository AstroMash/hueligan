import { getGradientString } from '../utils/gradientHelpers';

class GradientTrack {
    constructor(gradient) {
        this.gradient = gradient;
        this.element = null;
        this.trackBar = null;
        this.stopsContainer = null;
    }

    render(element) {
        this.element = element || document.createElement('div');
        this.element.classList.add('sg-track');

        this.trackBar = document.createElement('div');
        this.trackBar.className = 'sg-track__bar';

        this.stopsContainer = document.createElement('div');
        this.stopsContainer.className = 'sg-track__stops';

        this.element.appendChild(this.trackBar);
        this.element.appendChild(this.stopsContainer);

        this.update();
        this.setupEventListeners();

        return this.element;
    }

    update() {
        const gradientString = getGradientString(
            this.gradient.type,
            this.gradient.angle,
            this.gradient.points
        );
        this.trackBar.style.background = gradientString;
        this.updateStops();
    }

    updateStops() {
        this.stopsContainer.innerHTML = '';
        this.gradient.points.forEach((point, index) => {
            const stop = document.createElement('div');
            stop.className = 'sg-track__stop';
            stop.style.left = `${point.position}%`;
            stop.style.backgroundColor = `rgb(${point.color
                .slice(0, 3)
                .join(',')})`;
            stop.dataset.index = index;
            this.stopsContainer.appendChild(stop);
        });
    }

    setupEventListeners() {
        this.stopsContainer.addEventListener(
            'mousedown',
            this.handleStopDragStart.bind(this)
        );
        document.addEventListener('mousemove', this.handleStopDrag.bind(this));
        document.addEventListener('mouseup', this.handleStopDragEnd.bind(this));
    }

    handleStopDragStart(e) {
        if (e.target.classList.contains('sg-track__stop')) {
            this.draggingStop = e.target;
            this.draggingStop.classList.add('dragging');
            this.gradient.setActivePointByIndex(
                parseInt(this.draggingStop.dataset.index)
            );
        }
    }

    handleStopDrag(e) {
        if (this.draggingStop) {
            const rect = this.stopsContainer.getBoundingClientRect();
            let position = ((e.clientX - rect.left) / rect.width) * 100;
            position = Math.max(0, Math.min(100, position));
            this.draggingStop.style.left = `${position}%`;
            this.gradient.points[
                parseInt(this.draggingStop.dataset.index)
            ].setPosition(position);
        }
    }

    handleStopDragEnd() {
        if (this.draggingStop) {
            this.draggingStop.classList.remove('dragging');
            this.draggingStop = null;
            this.gradient.updateGradient();
        }
    }
}

export default GradientTrack;

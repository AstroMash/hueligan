import interact from 'interactjs';

class Drag {
    constructor(point, dom, width) {
        this.point = point;
        this.dom = dom;
        this.width = width;

        this.setupDraggable();
    }

    setupDraggable() {
        interact(this.dom).draggable({
            inertia: {
                resistance: 5,
                minSpeed: 200,
            },
            restrict: {
                restriction: 'parent',
                elementRect: { top: 0, left: 0, bottom: 1, right: 1 },
            },
            onstart: this.handleDragStart.bind(this),
            onmove: this.handleDragMove.bind(this),
            onend: this.handleDragEnd.bind(this),
        });
    }

    handleDragStart() {
        // This function is empty in the original code
        // but kept for potential future use
    }

    handleDragMove(event) {
        const target = event.target;
        const x = (parseFloat(target.getAttribute('data-x')) || 0) + event.dx;

        target.style.webkitTransform =
            target.style.transform = `translateX(${x}px)`;
        target.setAttribute('data-x', x);

        let position = Math.round((x / (this.width - 28)) * 100);
        position = Math.min(position, 100);
        this.point.setPosition(position);
    }

    handleDragEnd() {
        this.point.updateStop();
    }
}

export default Drag;

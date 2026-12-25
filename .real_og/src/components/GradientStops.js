import { rgbToHex } from '../utils/colorHelpers';
import '../styles/GradientStops.css';

class GradientStops {
    constructor(gradient) {
        this.gradient = gradient;
        this.element = null;
    }

    render(element) {
        this.element = element || document.createElement('div');
        this.element.classList.add('sg-stops');

        const header = document.createElement('div');
        header.className = 'sg-stops__header';
        header.innerHTML = `
            <div>Color</div>
            <div>Hex</div>
            <div>Stop</div>
            <div>⊕</div>
        `;

        this.element.appendChild(header);
        this.update();

        return this.element;
    }

    update() {
        const stopsContainer = document.createElement('div');
        stopsContainer.className = 'sg-stops__list';

        this.gradient.points.forEach((point, index) => {
            const stop = document.createElement('div');
            stop.className = 'sg-stops__stop';
            stop.innerHTML = `
                <div>
                    <div class="sg-stops__stop__preview" style="background-color: ${rgbToHex(
                        point.color
                    )}"></div>
                </div>
                <div>
                    <input type="text" class="sg-stops__stop__hex" value="${rgbToHex(
                        point.color
                    )}">
                </div>
                <div>
                    <input type="number" class="sg-stops__stop__position" value="${
                        point.position
                    }" min="0" max="100">
                </div>
                <div>
                    <button class="sg-stops__stop__remove">×</button>
                </div>
            `;

            const inputs = {
                hex: stop.querySelector('.sg-stops__stop__hex'),
                position: stop.querySelector('.sg-stops__stop__position'),
            };

            if (inputs.hex) {
                inputs.hex.addEventListener('change', (e) =>
                    this.handleHexChange(e, index)
                );
            } else {
                console.error('Hex input not found');
            }

            if (inputs.position) {
                inputs.position.addEventListener('change', (e) =>
                    this.handlePositionChange(e, index)
                );
            } else {
                console.error('Position input not found');
            }

            stop.querySelector('.sg-stops__stop__remove').addEventListener(
                'click',
                () => this.removeStop(index)
            );

            stopsContainer.appendChild(stop);
        });

        // Replace the existing stops list with the new one
        const existingList = this.element.querySelector('.sg-stops__list');
        if (existingList) {
            this.element.replaceChild(stopsContainer, existingList);
        } else {
            this.element.appendChild(stopsContainer);
        }
    }

    handleHexChange(event, index) {
        const hex = event.target.value;
        const rgb = hexToRgb(hex);
        if (rgb) {
            this.gradient.points[index].setColor([
                ...rgb,
                this.gradient.points[index].color[3],
            ]);
        }
    }

    handlePositionChange(event, index) {
        const position = parseFloat(event.target.value);
        this.gradient.points[index].setPosition(position);
    }

    removeStop(index) {
        if (this.gradient.points.length > 2) {
            this.gradient.removePoint(index);
        }
    }
}

export default GradientStops;

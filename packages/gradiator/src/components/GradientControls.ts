import { Component } from '@huetopia/hueligan';
import { ColorPickerClass } from '@huetopia/hueligan';
import type { ColorPickerConfig } from '@huetopia/hueligan';
import { RGBColor } from '@huetopia/huetils';
import { GradientType, Gradient } from '../types';

interface ControlsState {
    gradient: Gradient;
    selectedStopId: string | null;
}

interface ControlsConfig {
    container: HTMLElement;
    onTypeChange: (type: GradientType) => void;
    onAngleChange: (angle: number) => void;
    onStopColorChange: (id: string, color: RGBColor) => void;
}

export class GradientControls extends Component<ControlsState> {
    protected config: ControlsConfig;
    private colorPicker: ColorPickerClass;

    constructor(config: ControlsConfig) {
        super({
            container: config.container,
            className: 'gradiator-controls',
        });

        this.config = config;
        this.colorPicker = new ColorPickerClass({
            container: document.createElement('div'),
            components: {
                preview: true,
                sliders: true,
                inputs: {
                    hex: true,
                    rgb: true,
                },
            },
            callbacks: {
                onChange: (color: RGBColor) => {
                    const { selectedStopId } = this.state.getState();
                    if (selectedStopId) {
                        this.config.onStopColorChange(selectedStopId, color);
                    }
                },
            },
        });

        this.setupControls();
    }

    protected getInitialState(): ControlsState {
        return {
            gradient: {
                type: 'linear-gradient',
                angle: 90,
                stops: [],
            },
            selectedStopId: null,
        };
    }

    private setupControls(): void {
        // Create type selector
        const typeSelect = document.createElement('select');
        typeSelect.className = 'gradiator-type-select';
        ['linear-gradient', 'radial-gradient', 'conic-gradient'].forEach(
            (type) => {
                const option = document.createElement('option');
                option.value = type;
                option.textContent =
                    type.split('-')[0].charAt(0).toUpperCase() +
                    type.split('-')[0].slice(1);
                typeSelect.appendChild(option);
            }
        );
        typeSelect.addEventListener('change', () => {
            this.config.onTypeChange(typeSelect.value as GradientType);
        });

        // Create angle control
        const angleControl = document.createElement('div');
        angleControl.className = 'gradiator-angle-control';

        const angleLabel = document.createElement('label');
        angleLabel.textContent = 'Angle';

        const angleInput = document.createElement('input');
        angleInput.type = 'number';
        angleInput.min = '0';
        angleInput.max = '360';
        angleInput.value = '90';
        angleInput.className = 'gradiator-angle-input';

        const angleWheel = document.createElement('div');
        angleWheel.className = 'gradiator-angle-wheel';
        const anglePointer = document.createElement('div');
        anglePointer.className = 'gradiator-angle-pointer';
        angleWheel.appendChild(anglePointer);

        angleInput.addEventListener('change', () => {
            const angle = parseInt(angleInput.value) || 0;
            this.updateAngle(angle);
        });

        angleWheel.addEventListener(
            'mousedown',
            this.initializeAngleDrag.bind(this)
        );

        angleControl.appendChild(angleLabel);
        angleControl.appendChild(angleInput);
        angleControl.appendChild(angleWheel);

        // Add all controls to the container
        const controlsWrapper = document.createElement('div');
        controlsWrapper.className = 'gradiator-controls-wrapper';

        const topControls = document.createElement('div');
        topControls.className = 'gradiator-top-controls';
        topControls.appendChild(typeSelect);
        topControls.appendChild(angleControl);

        controlsWrapper.appendChild(topControls);
        controlsWrapper.appendChild(this.colorPicker.getElement());

        this.element.appendChild(controlsWrapper);
    }

    private initializeAngleDrag(e: MouseEvent): void {
        const wheel = e.currentTarget as HTMLElement;
        const rect = wheel.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const updateAngle = (moveEvent: MouseEvent) => {
            const dx = moveEvent.clientX - centerX;
            const dy = moveEvent.clientY - centerY;
            const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
            const normalizedAngle = ((angle % 360) + 360) % 360;
            this.updateAngle(Math.round(normalizedAngle));
        };

        const stopDragging = () => {
            document.removeEventListener('mousemove', updateAngle);
            document.removeEventListener('mouseup', stopDragging);
        };

        document.addEventListener('mousemove', updateAngle);
        document.addEventListener('mouseup', stopDragging);

        updateAngle(e);
    }

    public updateGradient(gradient: Gradient): void {
        const { gradient: currentGradient } = this.state.getState();

        // Only update if something actually changed
        if (JSON.stringify(currentGradient) === JSON.stringify(gradient)) {
            return;
        }

        this.state.setState({ gradient });

        // Update type selector
        const typeSelect = this.element.querySelector(
            '.gradiator-type-select'
        ) as HTMLSelectElement;
        if (typeSelect) {
            typeSelect.value = gradient.type;
        }

        // Only update angle if the type is linear and angle has changed
        if (
            gradient.type === 'linear-gradient' &&
            gradient.angle !== currentGradient.angle
        ) {
            this.updateAngle(gradient.angle, false); // Pass false to prevent callback
        }
    }

    private updateAngle(angle: number, emitChange: boolean = true): void {
        const { gradient } = this.state.getState();
        if (gradient.type === 'linear-gradient') {
            // Update UI
            const input = this.element.querySelector(
                '.gradiator-angle-input'
            ) as HTMLInputElement;
            const pointer = this.element.querySelector(
                '.gradiator-angle-pointer'
            ) as HTMLElement;

            if (input) {
                input.value = angle.toString();
            }
            if (pointer) {
                pointer.style.transform = `rotate(${angle}deg)`;
            }

            // Only emit change if requested
            if (emitChange) {
                this.config.onAngleChange(angle);
            }
        }
    }

    public updateSelectedStop(stopId: string | null): void {
        this.state.setState({ selectedStopId: stopId });

        // Update color picker with selected stop's color
        if (stopId) {
            const { gradient } = this.state.getState();
            const selectedStop = gradient.stops.find(
                (stop) => stop.id === stopId
            );
            if (selectedStop) {
                this.colorPicker.setColor(selectedStop.color);
            }
        }
    }

    protected render(): void {
        // Most rendering is handled in setupControls and update methods
    }

    public destroy(): void {
        this.colorPicker.destroy();
        super.destroy();
    }
}

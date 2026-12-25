import { Component } from '@huetopia/hueligan';
import { RGBColor } from '@huetopia/huetils';
import { Gradient, GradientStop } from '../types';

interface TrackState {
    gradient: Gradient;
    selectedStopId: string | null;
    isDragging: boolean;
}

interface TrackConfig {
    container: HTMLElement;
    onStopSelect: (id: string) => void;
    onStopMove: (id: string, position: number) => void;
    onStopAdd: (position: number) => void;
}

export class GradientTrack extends Component<TrackState> {
    protected config: TrackConfig;

    constructor(config: TrackConfig) {
        super({
            container: config.container,
            className: 'gradiator-track',
        });

        this.config = config;
        this.setupTrackEvents();
    }

    protected getInitialState(): TrackState {
        return {
            gradient: {
                type: 'linear-gradient',
                angle: 90,
                stops: [],
            },
            selectedStopId: null,
            isDragging: false,
        };
    }

    private setupTrackEvents(): void {
        this.element.addEventListener('click', (e) => {
            if (e.target === this.element) {
                const rect = this.element.getBoundingClientRect();
                const position = ((e.clientX - rect.left) / rect.width) * 100;
                this.config.onStopAdd(position);
            }
        });

        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('mouseup', this.handleMouseUp.bind(this));
    }

    private handleMouseMove(e: MouseEvent): void {
        if (!this.state.getState().isDragging) return;

        const rect = this.element.getBoundingClientRect();
        const position = Math.max(
            0,
            Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)
        );

        const { selectedStopId } = this.state.getState();
        if (selectedStopId) {
            this.config.onStopMove(selectedStopId, position);
        }
    }

    private handleMouseUp(): void {
        this.state.setState({ isDragging: false });
    }

    private createStopElement(stop: GradientStop): HTMLElement {
        const stopEl = document.createElement('div');
        stopEl.className = 'gradiator-stop';
        stopEl.style.left = `${stop.position}%`;
        const rgbColor = stop.color as RGBColor;
        stopEl.style.backgroundColor = `rgba(${rgbColor.r},${rgbColor.g},${rgbColor.b},${rgbColor.a})`;

        stopEl.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            this.config.onStopSelect(stop.id);
            this.state.setState({
                selectedStopId: stop.id,
                isDragging: true,
            });
        });

        if (stop.id === this.state.getState().selectedStopId) {
            stopEl.classList.add('selected');
        }

        return stopEl;
    }

    public updateGradient(gradient: Gradient): void {
        this.state.setState({ gradient });
    }

    protected render(): void {
        this.element.innerHTML = '';
        const { gradient } = this.state.getState();

        // Create background gradient
        this.element.style.backgroundImage = this.getGradientString(gradient);

        // Add stop markers
        gradient.stops.forEach((stop) => {
            this.element.appendChild(this.createStopElement(stop));
        });
    }

    private getGradientString(gradient: Gradient): string {
        const stopStrings = gradient.stops
            .map((stop) => {
                const rgbColor = stop.color as RGBColor;
                return `rgba(${rgbColor.r},${rgbColor.g},${rgbColor.b},${rgbColor.a}) ${stop.position}%`;
            })
            .join(', ');

        return `linear-gradient(to right, ${stopStrings})`;
    }
}

import { Component } from '@huetopia/hueligan';
import { RGBColor } from '@huetopia/huetils';
import { v4 as uuidv4 } from 'uuid';
import {
    Gradient,
    GradientStop,
    GradientType,
    GradiatorConfig,
} from '../types';

interface GradiatorState {
    gradient: Gradient;
    selectedStopId: string | null;
    isDragging: boolean;
}

export class GradiatorCore extends Component<GradiatorState> {
    protected config: GradiatorConfig;

    constructor(config: GradiatorConfig) {
        super({
            container: config.container,
            className: 'gradiator',
        });

        this.config = config;
        this.setupCallbacks();
    }

    protected getInitialState(): GradiatorState {
        return {
            gradient: this.createInitialGradient(),
            selectedStopId: null,
            isDragging: false,
        };
    }

    private createInitialGradient(): Gradient {
        const defaultGradient: Gradient = {
            type: 'linear-gradient',
            angle: 90,
            stops: [
                {
                    color: { r: 0, g: 0, b: 255, a: 1 },
                    position: 0,
                    id: uuidv4(),
                },
                {
                    color: { r: 255, g: 0, b: 0, a: 1 },
                    position: 100,
                    id: uuidv4(),
                },
            ],
        };

        return {
            ...defaultGradient,
            ...this.config.gradient,
        };
    }

    private setupCallbacks(): void {
        if (this.config.callbacks?.onGradientChange) {
            this.on('gradientChange', this.config.callbacks.onGradientChange);
        }
        if (this.config.callbacks?.onStopAdd) {
            this.on('stopAdd', this.config.callbacks.onStopAdd);
        }
        if (this.config.callbacks?.onStopRemove) {
            this.on('stopRemove', this.config.callbacks.onStopRemove);
        }
        if (this.config.callbacks?.onStopSelect) {
            this.on('stopSelect', this.config.callbacks.onStopSelect);
        }
    }

    public getGradient(): Gradient {
        return this.state.getState().gradient;
    }

    public setGradient(gradient: Partial<Gradient>): void {
        this.state.setState((state) => ({
            gradient: { ...state.gradient, ...gradient },
        }));
        this.emitGradientChange();
    }

    public setType(type: GradientType): void {
        this.state.setState((state) => ({
            gradient: { ...state.gradient, type },
        }));
        this.emitGradientChange();
    }

    public setAngle(angle: number): void {
        if (this.state.getState().gradient.type !== 'linear-gradient') return;

        const { gradient } = this.state.getState();
        if (gradient.angle === angle) return; // Prevent unnecessary updates

        this.state.setState((state) => ({
            gradient: { ...state.gradient, angle },
        }));
        this.emitGradientChange();
    }

    public addStop(color: RGBColor, position: number): GradientStop {
        const newStop: GradientStop = {
            color,
            position,
            id: uuidv4(),
        };

        this.state.setState((state) => ({
            gradient: {
                ...state.gradient,
                stops: [...state.gradient.stops, newStop].sort(
                    (a, b) => a.position - b.position
                ),
            },
        }));

        this.events.emit('stopAdd', newStop);
        this.emitGradientChange();
        return newStop;
    }

    public removeStop(id: string): void {
        const { gradient } = this.state.getState();
        if (gradient.stops.length <= 2) return; // Maintain minimum of 2 stops

        const stopToRemove = gradient.stops.find((stop) => stop.id === id);
        if (!stopToRemove) return;

        this.state.setState((state) => ({
            gradient: {
                ...state.gradient,
                stops: state.gradient.stops.filter((stop) => stop.id !== id),
            },
            selectedStopId:
                state.selectedStopId === id ? null : state.selectedStopId,
        }));

        this.events.emit('stopRemove', stopToRemove);
        this.emitGradientChange();
    }

    public updateStop(
        id: string,
        updates: Partial<Omit<GradientStop, 'id'>>
    ): void {
        this.state.setState((state) => ({
            gradient: {
                ...state.gradient,
                stops: state.gradient.stops
                    .map((stop) =>
                        stop.id === id ? { ...stop, ...updates } : stop
                    )
                    .sort((a, b) => a.position - b.position),
            },
        }));
        this.emitGradientChange();
    }

    public selectStop(id: string | null): void {
        this.state.setState({ selectedStopId: id });
        if (id) {
            const stop = this.state
                .getState()
                .gradient.stops.find((s) => s.id === id);
            if (stop) {
                this.events.emit('stopSelect', stop);
            }
        }
    }

    public toString(): string {
        const { gradient } = this.state.getState();
        const { type, angle, stops } = gradient;

        const stopStrings = stops
            .map((stop) => {
                const { r, g, b, a } = stop.color as RGBColor;
                return `rgba(${r}, ${g}, ${b}, ${a}) ${stop.position}%`;
            })
            .join(', ');

        if (type === 'linear-gradient') {
            return `${type}(${angle}deg, ${stopStrings})`;
        } else if (type === 'radial-gradient') {
            const { centerX = 50, centerY = 50 } = gradient;
            return `${type}(circle at ${centerX}% ${centerY}%, ${stopStrings})`;
        } else {
            return `${type}(${stopStrings})`;
        }
    }

    public toCSS(): string {
        return `background: ${this.toString()};`;
    }

    private emitGradientChange(): void {
        const gradient = this.getGradient();
        this.events.emit('gradientChange', gradient);
    }

    protected render(): void {
        // Base component doesn't render anything
        // Rendering is handled by subcomponents
    }
}

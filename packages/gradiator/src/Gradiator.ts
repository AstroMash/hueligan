import { GradiatorCore } from './core/GradiatorCore';
import { GradientPreview } from './components/GradientPreview';
import { GradientTrack } from './components/GradientTrack';
import { GradientControls } from './components/GradientControls';
import { GradiatorConfig } from './types';

export class Gradiator extends GradiatorCore {
    private preview: GradientPreview = null!;
    private track: GradientTrack = null!;
    private controls: GradientControls = null!;

    constructor(config: GradiatorConfig) {
        super(config);
        this.initializeComponents();
        this.setupEventHandlers();
    }

    private initializeComponents(): void {
        // Create containers for components
        const previewContainer = document.createElement('div');
        const trackContainer = document.createElement('div');
        const controlsContainer = document.createElement('div');

        this.element.appendChild(previewContainer);
        this.element.appendChild(trackContainer);
        this.element.appendChild(controlsContainer);

        // Initialize components
        this.preview = new GradientPreview(previewContainer);

        this.track = new GradientTrack({
            container: trackContainer,
            onStopSelect: (id) => this.selectStop(id),
            onStopMove: (id, position) => this.updateStop(id, { position }),
            onStopAdd: (position) =>
                this.addStop({ r: 255, g: 255, b: 255, a: 1 }, position),
        });

        this.controls = new GradientControls({
            container: controlsContainer,
            onTypeChange: (type) => this.setType(type),
            onAngleChange: (angle) => this.setAngle(angle),
            onStopColorChange: (id, color) => this.updateStop(id, { color }),
        });

        // Initial render
        this.updateComponents();
    }

    private setupEventHandlers(): void {
        this.on('gradientChange', () => this.updateComponents());
        this.on('stopSelect', () => {
            const { selectedStopId } = this.state.getState();
            this.controls.updateSelectedStop(selectedStopId);
        });
    }

    private updateComponents(): void {
        const { gradient } = this.state.getState();
        this.preview.updateGradient(gradient);
        this.track.updateGradient(gradient);
        this.controls.updateGradient(gradient);
    }

    public destroy(): void {
        this.preview.destroy();
        this.track.destroy();
        this.controls.destroy();
        super.destroy();
    }
}

export * from './types';
export { GradiatorCore } from './core/GradiatorCore';
export { GradientPreview } from './components/GradientPreview';
export { GradientTrack } from './components/GradientTrack';
export { GradientControls } from './components/GradientControls';

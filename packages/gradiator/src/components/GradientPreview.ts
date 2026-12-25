import { Component } from '@huetopia/hueligan';
import { RGBColor } from '@huetopia/huetils';
import { Gradient } from '../types';

interface PreviewState {
    gradient: Gradient;
}

export class GradientPreview extends Component<PreviewState> {
    constructor(container: HTMLElement) {
        super({
            container,
            className: 'gradiator-preview',
        });
    }

    protected getInitialState(): PreviewState {
        return {
            gradient: {
                type: 'linear-gradient',
                angle: 90,
                stops: [],
            },
        };
    }

    public updateGradient(gradient: Gradient): void {
        this.state.setState({ gradient });
    }

    protected render(): void {
        const backgroundImage = this.getGradientString(
            this.state.getState().gradient
        );
        this.element.style.backgroundImage = backgroundImage;
    }

    private getGradientString(gradient: Gradient): string {
        const { type, angle, stops } = gradient;
        const stopStrings = stops
            .map((stop) => {
                const rgbColor = stop.color as RGBColor;
                return `rgba(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b}, ${rgbColor.a}) ${stop.position}%`;
            })
            .join(', ');

        if (type === 'linear-gradient') {
            return `${type}(${angle}deg, ${stopStrings})`;
        } else if (type === 'radial-gradient') {
            const { centerX = 50, centerY = 50 } = gradient;
            return `${type}(circle at ${centerX}% ${centerY}%, ${stopStrings})`;
        }
        return `${type}(${stopStrings})`;
    }
}

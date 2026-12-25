import { Color } from '@huetopia/huetils';

export type GradientType =
    | 'linear-gradient'
    | 'radial-gradient'
    | 'conic-gradient';

export interface GradientStop {
    color: Color;
    position: number;
    id: string;
}

export interface Gradient {
    type: GradientType;
    angle: number;
    stops: GradientStop[];
    centerX?: number; // For radial gradients
    centerY?: number; // For radial gradients
}

export interface GradiatorConfig {
    container: HTMLElement;
    gradient?: Partial<Gradient>;
    picker?: import('@huetopia/hueligan').ColorPickerConfig;
    callbacks?: {
        onGradientChange?: (gradient: Gradient) => void;
        onStopAdd?: (stop: GradientStop) => void;
        onStopRemove?: (stop: GradientStop) => void;
        onStopSelect?: (stop: GradientStop) => void;
    };
}

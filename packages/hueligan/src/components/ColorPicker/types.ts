import type { RGBColor } from '@huetopia/huetils';

export interface ColorPickerConfig {
    color?: RGBColor | string;
    components?: {
        preview?: boolean;
        sliders?: boolean;
        inputs?: {
            hex?: boolean;
            rgb?: boolean;
            hsl?: boolean;
        };
    };
    callbacks?: {
        onChange?: (color: RGBColor) => void;
        onComplete?: (color: RGBColor) => void;
    };
}

import React from 'react';
import { Color, Huetils as Hue } from '@huetopia/huetils';

interface ColorPreviewProps {
    color: Hue;
    onChange?: (color: Hue) => void;
}

export const ColorPreview: React.FC<ColorPreviewProps> = ({
    color,
    onChange,
}) => (
    <div
        className="hueligan-preview w-full h-40 rounded-lg shadow-sm border border-gray-200 cursor-pointer"
        style={{ backgroundColor: color.toString() }}
        onClick={() => onChange?.(color)}
        role="button"
        tabIndex={0}
        aria-label="Color preview"
    />
);

export default ColorPreview;

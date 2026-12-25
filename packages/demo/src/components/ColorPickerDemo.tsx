import { useState } from 'react';
import { ColorPicker } from '@huetopia/hueligan';
import type { RGBColor } from '@huetopia/huetils';

const ColorPickerDemo = () => {
    const [color, setColor] = useState<RGBColor>({
        r: 255,
        g: 0,
        b: 0,
        a: 1,
    });

    const handleColorChange = (newColor: RGBColor) => {
        setColor(newColor);
        // Update background to show the change
        document.documentElement.style.setProperty(
            '--demo-color',
            `rgba(${newColor.r}, ${newColor.g}, ${newColor.b}, ${newColor.a})`
        );
    };

    return (
        <div className="max-w-md mx-auto">
            <ColorPicker color={color} onChange={handleColorChange} />
        </div>
    );
};

export default ColorPickerDemo;

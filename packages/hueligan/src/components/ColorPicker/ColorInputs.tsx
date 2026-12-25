import React, { useEffect, useState } from 'react';
import { RGBColor } from '@huetopia/huetils';

interface ColorInputsProps {
    color: RGBColor;
    onChange: (color: RGBColor) => void;
    onComplete?: () => void;
    className?: string;
}

export default function ColorInputs({
    color,
    onChange,
    onComplete,
    className = '',
}: ColorInputsProps) {
    const [values, setValues] = useState({
        hex: rgbToHex(color),
        r: color.r,
        g: color.g,
        b: color.b,
        a: color.a ?? 1,
    });

    useEffect(() => {
        setValues({
            hex: rgbToHex(color),
            r: color.r,
            g: color.g,
            b: color.b,
            a: color.a ?? 1,
        });
    }, [color]);

    // Helper function to convert RGB to hex
    function rgbToHex(color: RGBColor): string {
        const toHex = (n: number): string => {
            const hex = n.toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        };
        return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`;
    }

    // Helper function to parse hex to RGB
    function hexToRgb(hex: string): RGBColor | null {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result
            ? {
                  r: parseInt(result[1], 16),
                  g: parseInt(result[2], 16),
                  b: parseInt(result[3], 16),
                  a: color.a,
              }
            : null;
    }

    const handleHexChange = (hex: string) => {
        if (hex.length === 7) {
            const rgbColor = hexToRgb(hex);
            if (rgbColor) {
                onChange(rgbColor);
                onComplete?.();
            }
        }
        setValues((prev) => ({ ...prev, hex }));
    };

    const handleRgbChange = (channel: 'r' | 'g' | 'b', value: string) => {
        const numValue = parseInt(value);
        if (!isNaN(numValue)) {
            const newColor = {
                ...color,
                [channel]: Math.max(0, Math.min(255, numValue)),
            };
            onChange(newColor);
            onComplete?.();
        }
    };

    const handleAlphaChange = (value: string) => {
        const numValue = parseFloat(value);
        if (!isNaN(numValue)) {
            const newColor = {
                ...color,
                a: Math.max(0, Math.min(1, numValue)),
            };
            onChange(newColor);
            onComplete?.();
        }
    };

    return (
        <div className={`hueligan-color-inputs grid gap-4 ${className}`}>
            {/* Hex input */}
            <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700 w-8">
                    Hex
                </label>
                <input
                    type="text"
                    className="flex-1 px-2 py-1 text-sm border rounded shadow-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    value={values.hex}
                    onChange={(e) => handleHexChange(e.target.value)}
                    maxLength={7}
                    pattern="#[0-9a-fA-F]{6}"
                />
            </div>

            {/* RGB inputs */}
            <div className="grid grid-cols-4 gap-2">
                {['r', 'g', 'b'].map((channel) => (
                    <div key={channel} className="flex items-center gap-2">
                        <label className="text-sm font-medium text-gray-700 w-8 capitalize">
                            {channel}
                        </label>
                        <input
                            type="number"
                            className="w-full px-2 py-1 text-sm border rounded shadow-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                            value={values[channel as 'r' | 'g' | 'b']}
                            onChange={(e) =>
                                handleRgbChange(
                                    channel as 'r' | 'g' | 'b',
                                    e.target.value
                                )
                            }
                            min="0"
                            max="255"
                        />
                    </div>
                ))}

                {/* Alpha input */}
                <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-700 w-8">
                        A
                    </label>
                    <input
                        type="number"
                        className="w-full px-2 py-1 text-sm border rounded shadow-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        value={values.a.toFixed(2)}
                        onChange={(e) => handleAlphaChange(e.target.value)}
                        min="0"
                        max="1"
                        step="0.01"
                    />
                </div>
            </div>
        </div>
    );
}

import React, { useRef, useEffect, useCallback } from 'react';
import { RGBColor } from '@huetopia/huetils';

interface ColorSliderProps {
    type: 'hue' | 'saturation' | 'lightness' | 'alpha';
    value: number;
    color: RGBColor;
    onChange: (value: number) => void;
    onComplete?: () => void;
}

export function ColorSlider({
    type,
    value,
    color,
    onChange,
    onComplete,
}: ColorSliderProps) {
    const sliderRef = useRef<HTMLDivElement>(null);
    const isDragging = useRef(false);

    // Convert slider width to value
    const getValueFromPosition = useCallback((clientX: number) => {
        if (!sliderRef.current) return 0;
        const rect = sliderRef.current.getBoundingClientRect();
        const position = (clientX - rect.left) / rect.width;
        return Math.max(0, Math.min(1, position));
    }, []);

    // Handle mouse/touch movement
    const handleMove = useCallback(
        (clientX: number) => {
            if (!isDragging.current) return;
            const newValue = getValueFromPosition(clientX);
            onChange(newValue);
        },
        [getValueFromPosition, onChange]
    );

    // Setup event listeners for drag
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => handleMove(e.clientX);
        const handleTouchMove = (e: TouchEvent) =>
            handleMove(e.touches[0].clientX);

        const handleEnd = () => {
            if (isDragging.current) {
                isDragging.current = false;
                onComplete?.();
            }
        };

        if (isDragging.current) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('touchmove', handleTouchMove);
            document.addEventListener('mouseup', handleEnd);
            document.addEventListener('touchend', handleEnd);
        }

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('touchmove', handleTouchMove);
            document.removeEventListener('mouseup', handleEnd);
            document.removeEventListener('touchend', handleEnd);
        };
    }, [handleMove, onComplete]);

    // Get background gradient based on type
    const getBackground = () => {
        const { r, g, b, a } = color;
        switch (type) {
            case 'hue':
                return `linear-gradient(to right,
          #ff0000 0%,
          #ffff00 17%,
          #00ff00 33%,
          #00ffff 50%,
          #0000ff 67%,
          #ff00ff 83%,
          #ff0000 100%
        )`;
            case 'saturation':
                return `linear-gradient(to right,
          rgba(${r}, ${g}, ${b}, 0),
          rgba(${r}, ${g}, ${b}, 1)
        )`;
            case 'lightness':
                return `linear-gradient(to right,
          #000,
          rgba(${r}, ${g}, ${b}, ${a}),
          #fff
        )`;
            case 'alpha':
                return `
          linear-gradient(to right, transparent, rgba(${r}, ${g}, ${b}, 1)),
          linear-gradient(45deg, #ccc 25%, transparent 25%),
          linear-gradient(-45deg, #ccc 25%, transparent 25%),
          linear-gradient(45deg, transparent 75%, #ccc 75%),
          linear-gradient(-45deg, transparent 75%, #ccc 75%)
        `;
            default:
                return '';
        }
    };

    return (
        <div
            className="hueligan-slider-container"
            data-testid={`${type}-slider`}
        >
            <div
                ref={sliderRef}
                className="hueligan-slider relative h-6 rounded cursor-pointer"
                style={{ background: getBackground() }}
                onMouseDown={(e) => {
                    isDragging.current = true;
                    handleMove(e.clientX);
                }}
                onTouchStart={(e) => {
                    isDragging.current = true;
                    handleMove(e.touches[0].clientX);
                }}
            >
                <div
                    className={`
            absolute top-0 w-1.5 h-full bg-white rounded
            shadow-md border border-gray-300 cursor-grab
            transform -translate-x-1/2 transition-transform
            hover:scale-110 active:scale-95 active:cursor-grabbing
          `}
                    style={{
                        left: `${value * 100}%`,
                        background:
                            type === 'alpha'
                                ? `rgba(${color.r}, ${color.g}, ${color.b}, ${value})`
                                : 'white',
                    }}
                />
            </div>
            <label className="sr-only">{`${type} slider`}</label>
        </div>
    );
}

import React, { useCallback, useRef, useState, useEffect } from 'react';
import { RGBColor } from '@huetopia/huetils';
import '../../styles/index.css';

interface Vec2 {
    x: number;
    y: number;
}

interface ColorPickerProps {
    color: RGBColor;
    onChange: (color: RGBColor) => void;
    onComplete?: () => void;
    className?: string;
}

interface ValueIndicator {
    value: string;
    x: number;
    y: number;
}

const KEYBOARD_STEP = 0.01; // 1% step for keyboard navigation
const KEYBOARD_LARGE_STEP = 0.05; // 5% step when holding shift

export const ColorPicker = ({
    color,
    onChange,
    onComplete,
    className = '',
}: ColorPickerProps) => {
    const [hue, setHue] = useState(0);
    const [position, setPosition] = useState<Vec2>({ x: 1, y: 0 });
    const [alpha, setAlpha] = useState(color.a ?? 1);
    const [isDragging, setIsDragging] = useState<
        'picker' | 'hue' | 'alpha' | null
    >(null);
    const [activeElement, setActiveElement] = useState<
        'picker' | 'hue' | 'alpha' | null
    >(null);
    const [valueIndicator, setValueIndicator] = useState<ValueIndicator | null>(
        null
    );
    const [clipboardFeedback, setClipboardFeedback] = useState('');

    const pickerRef = useRef<HTMLDivElement>(null);
    const hueRef = useRef<HTMLDivElement>(null);
    const alphaRef = useRef<HTMLDivElement>(null);

    // Get value from click/touch position for any slider
    const getSliderValue = useCallback(
        (clientX: number, element: HTMLElement) => {
            const rect = element.getBoundingClientRect();
            return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        },
        []
    );

    // Get position from click/touch in picker area
    const getPickerPosition = useCallback(
        (clientX: number, clientY: number, element: HTMLElement): Vec2 => {
            const rect = element.getBoundingClientRect();
            return {
                x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
                y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
            };
        },
        []
    );

    // Format values for display
    const formatValue = useCallback(
        (type: 'picker' | 'hue' | 'alpha', value: number) => {
            switch (type) {
                case 'picker':
                    return `S: ${Math.round(
                        position.x * 100
                    )}%, V: ${Math.round((1 - position.y) * 100)}%`;
                case 'hue':
                    return `${Math.round(value * 360)}°`;
                case 'alpha':
                    return `${Math.round(value * 100)}%`;
            }
        },
        [position]
    );

    // Convert HSV position to RGB color
    const positionToColor = useCallback(
        (pos: Vec2, h: number, a: number): RGBColor => {
            const saturation = pos.x;
            const value = 1 - pos.y;

            const hi = Math.floor(h * 6) % 6;
            const f = h * 6 - Math.floor(h * 6);
            const p = value * (1 - saturation);
            const q = value * (1 - f * saturation);
            const t = value * (1 - (1 - f) * saturation);

            let r = 0,
                g = 0,
                b = 0;

            switch (hi) {
                case 0:
                    r = value;
                    g = t;
                    b = p;
                    break;
                case 1:
                    r = q;
                    g = value;
                    b = p;
                    break;
                case 2:
                    r = p;
                    g = value;
                    b = t;
                    break;
                case 3:
                    r = p;
                    g = q;
                    b = value;
                    break;
                case 4:
                    r = t;
                    g = p;
                    b = value;
                    break;
                case 5:
                    r = value;
                    g = p;
                    b = q;
                    break;
            }

            return {
                r: Math.round(r * 255),
                g: Math.round(g * 255),
                b: Math.round(b * 255),
                a,
            };
        },
        []
    );

    // Handle picker area interaction
    const handlePickerChange = useCallback(
        (clientX: number, clientY: number) => {
            if (!pickerRef.current) return;
            const newPos = getPickerPosition(
                clientX,
                clientY,
                pickerRef.current
            );
            setPosition(newPos);
            onChange(positionToColor(newPos, hue, alpha));
        },
        [hue, alpha, onChange, getPickerPosition, positionToColor]
    );

    // Handle hue slider interaction
    const handleHueChange = useCallback(
        (clientX: number) => {
            if (!hueRef.current) return;
            const newHue = getSliderValue(clientX, hueRef.current);
            setHue(newHue);
            onChange(positionToColor(position, newHue, alpha));
        },
        [position, alpha, onChange, getSliderValue, positionToColor]
    );

    // Handle alpha slider interaction
    const handleAlphaChange = useCallback(
        (clientX: number) => {
            if (!alphaRef.current) return;
            const newAlpha = getSliderValue(clientX, alphaRef.current);
            setAlpha(newAlpha);
            onChange(positionToColor(position, hue, newAlpha));
        },
        [position, hue, onChange, getSliderValue, positionToColor]
    );

    // Show value indicator
    const showValueIndicator = useCallback(
        (type: 'picker' | 'hue' | 'alpha', x: number, y: number = 0) => {
            let value = '';
            switch (type) {
                case 'picker':
                    value = formatValue('picker', 0);
                    break;
                case 'hue':
                    value = formatValue('hue', hue);
                    break;
                case 'alpha':
                    value = formatValue('alpha', alpha);
                    break;
            }

            setValueIndicator({ value, x, y });
            setTimeout(() => setValueIndicator(null), 1500);
        },
        [formatValue, hue, alpha]
    );

    // Handle clipboard operations
    const handleClipboard = useCallback(
        async (operation: 'copy' | 'paste') => {
            try {
                if (operation === 'copy') {
                    const colorString = `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`;
                    await navigator.clipboard.writeText(colorString);
                    setClipboardFeedback('Color copied!');
                } else {
                    const text = await navigator.clipboard.readText();
                    // Add color parsing logic here
                    setClipboardFeedback('Color pasted!');
                }
            } catch (e) {
                setClipboardFeedback('Clipboard action failed');
            }
            setTimeout(() => setClipboardFeedback(''), 1500);
        },
        [color]
    );

    // Mouse/Touch movement handler
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            e.preventDefault();
            switch (isDragging) {
                case 'picker':
                    handlePickerChange(e.clientX, e.clientY);
                    break;
                case 'hue':
                    handleHueChange(e.clientX);
                    break;
                case 'alpha':
                    handleAlphaChange(e.clientX);
                    break;
            }
        };

        const handleTouchMove = (e: TouchEvent) => {
            e.preventDefault();
            const touch = e.touches[0];
            switch (isDragging) {
                case 'picker':
                    handlePickerChange(touch.clientX, touch.clientY);
                    break;
                case 'hue':
                    handleHueChange(touch.clientX);
                    break;
                case 'alpha':
                    handleAlphaChange(touch.clientX);
                    break;
            }
        };

        const handleEnd = () => {
            setIsDragging(null);
            onComplete?.();
        };

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('touchmove', handleTouchMove, {
                passive: false,
            });
            window.addEventListener('mouseup', handleEnd);
            window.addEventListener('touchend', handleEnd);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('mouseup', handleEnd);
            window.removeEventListener('touchend', handleEnd);
        };
    }, [
        isDragging,
        handlePickerChange,
        handleHueChange,
        handleAlphaChange,
        onComplete,
    ]);

    // Event handlers for mouse/touch start
    const handlePickerStart = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        const { clientX, clientY } = 'touches' in e ? e.touches[0] : e;
        handlePickerChange(clientX, clientY);
        setIsDragging('picker');
    };

    const handleHueStart = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        const { clientX } = 'touches' in e ? e.touches[0] : e;
        handleHueChange(clientX);
        setIsDragging('hue');
    };

    const handleAlphaStart = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        const { clientX } = 'touches' in e ? e.touches[0] : e;
        handleAlphaChange(clientX);
        setIsDragging('alpha');
    };

    // Handle keyboard navigation
    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            const step = e.shiftKey ? KEYBOARD_LARGE_STEP : KEYBOARD_STEP;
            let handled = true;

            switch (e.key) {
                case 'ArrowLeft':
                    if (activeElement === 'picker') {
                        setPosition((prev) => ({
                            ...prev,
                            x: Math.max(0, prev.x - step),
                        }));
                    } else if (activeElement === 'hue') {
                        setHue((prev) => Math.max(0, prev - step));
                    } else if (activeElement === 'alpha') {
                        setAlpha((prev) => Math.max(0, prev - step));
                    }
                    break;
                case 'ArrowRight':
                    if (activeElement === 'picker') {
                        setPosition((prev) => ({
                            ...prev,
                            x: Math.min(1, prev.x + step),
                        }));
                    } else if (activeElement === 'hue') {
                        setHue((prev) => Math.min(1, prev + step));
                    } else if (activeElement === 'alpha') {
                        setAlpha((prev) => Math.min(1, prev + step));
                    }
                    break;
                case 'ArrowUp':
                    if (activeElement === 'picker') {
                        setPosition((prev) => ({
                            ...prev,
                            y: Math.max(0, prev.y - step),
                        }));
                    }
                    break;
                case 'ArrowDown':
                    if (activeElement === 'picker') {
                        setPosition((prev) => ({
                            ...prev,
                            y: Math.min(1, prev.y + step),
                        }));
                    }
                    break;
                default:
                    handled = false;
            }

            if (handled) {
                e.preventDefault();
                onChange(positionToColor(position, hue, alpha));

                // Show value indicator
                if (activeElement) {
                    const element =
                        activeElement === 'picker'
                            ? pickerRef.current
                            : activeElement === 'hue'
                            ? hueRef.current
                            : alphaRef.current;

                    if (element) {
                        const rect = element.getBoundingClientRect();
                        showValueIndicator(
                            activeElement,
                            rect.left +
                                rect.width *
                                    (activeElement === 'picker'
                                        ? position.x
                                        : activeElement === 'hue'
                                        ? hue
                                        : alpha),
                            activeElement === 'picker'
                                ? rect.top + rect.height * position.y
                                : rect.top
                        );
                    }
                }
            }
        },
        [
            activeElement,
            position,
            hue,
            alpha,
            onChange,
            positionToColor,
            showValueIndicator,
        ]
    );

    return (
        <div className={`hueligan-color-picker ${className}`}>
            {/* Main color picker area */}
            <div className="hueligan-picker">
                <div
                    ref={pickerRef}
                    className="hueligan-picker-area"
                    style={{
                        backgroundColor: `hsl(${hue * 360}deg, 100%, 50%)`,
                        backgroundImage: `
              linear-gradient(to top, black, transparent),
              linear-gradient(to right, white, transparent)
            `,
                    }}
                    onMouseDown={handlePickerStart}
                    onTouchStart={handlePickerStart}
                    onKeyDown={handleKeyDown}
                    tabIndex={0}
                    role="slider"
                    aria-label="Color selection area"
                    aria-valuetext={`Saturation: ${Math.round(
                        position.x * 100
                    )}%, Brightness: ${Math.round((1 - position.y) * 100)}%`}
                    onFocus={() => setActiveElement('picker')}
                    onBlur={() => setActiveElement(null)}
                    data-active={activeElement === 'picker'}
                >
                    <div
                        className="hueligan-picker-handle"
                        style={{
                            left: `${position.x * 100}%`,
                            top: `${position.y * 100}%`,
                            backgroundColor: `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`,
                        }}
                    />
                </div>
            </div>

            {/* Controls section */}
            <div className="hueligan-controls">
                {/* Color preview */}
                <div
                    className="hueligan-preview"
                    onClick={() => handleClipboard('copy')}
                    title="Click to copy color"
                >
                    <div className="absolute inset-0 transparency-grid" />
                    <div
                        className="absolute inset-0"
                        style={{
                            backgroundColor: `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})`,
                        }}
                    />
                </div>

                {/* Sliders */}
                <div className="flex-1 space-y-2">
                    {/* Hue slider */}
                    <div
                        ref={hueRef}
                        className="hueligan-slider"
                        onMouseDown={handleHueStart}
                        onTouchStart={handleHueStart}
                        onKeyDown={handleKeyDown}
                        tabIndex={0}
                        role="slider"
                        aria-label="Hue"
                        aria-valuemin={0}
                        aria-valuemax={360}
                        aria-valuenow={Math.round(hue * 360)}
                        onFocus={() => setActiveElement('hue')}
                        onBlur={() => setActiveElement(null)}
                        data-active={activeElement === 'hue'}
                        style={{
                            background:
                                'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)',
                        }}
                    >
                        <div
                            className="hueligan-slider-thumb"
                            style={{ left: `${hue * 100}%` }}
                        />
                    </div>

                    {/* Alpha slider */}
                    <div
                        ref={alphaRef}
                        className="hueligan-slider"
                        onMouseDown={handleAlphaStart}
                        onTouchStart={handleAlphaStart}
                        onKeyDown={handleKeyDown}
                        tabIndex={0}
                        role="slider"
                        aria-label="Alpha"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(alpha * 100)}
                        onFocus={() => setActiveElement('alpha')}
                        onBlur={() => setActiveElement(null)}
                        data-active={activeElement === 'alpha'}
                    >
                        <div className="absolute inset-0 transparency-grid" />
                        <div
                            className="absolute inset-0"
                            style={{
                                background: `linear-gradient(to right, transparent, rgba(${color.r}, ${color.g}, ${color.b}, 1))`,
                            }}
                        />
                        <div
                            className="hueligan-slider-thumb"
                            style={{ left: `${alpha * 100}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Value indicator */}
            {valueIndicator && (
                <div
                    className="hueligan-value-indicator"
                    style={{
                        left: valueIndicator.x,
                        top: valueIndicator.y,
                    }}
                >
                    {valueIndicator.value}
                </div>
            )}

            {/* Clipboard feedback */}
            {clipboardFeedback && (
                <div className="hueligan-clipboard-feedback visible">
                    {clipboardFeedback}
                </div>
            )}
        </div>
    );
};

export default ColorPicker;

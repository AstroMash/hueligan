import React, { useState, useRef } from 'react';
import { WhickerPicker, useWhickerTheme } from 'whicker/react';

function App() {
    const [color, setColor] = useState('#2563eb');
    const [format, setFormat] = useState('hex');
    const [alpha, setAlpha] = useState(false);

    const { currentTheme, setCurrentTheme, availableThemes, registerTheme } =
        useWhickerTheme('dark');

    const pickerRef = useRef(null);

    const handleColorChange = (data) => {
        setColor(data.value);
        // eslint-disable-next-line no-console
        console.log('Color changed:', data);
    };

    const createCustomTheme = () => {
        const success = registerTheme('react-custom', {
            colors: {
                bg: '#1e293b',
                surface: '#334155',
                text: '#f1f5f9',
                'focus-ring': '#06b6d4',
            },
        });

        if (success) {
            setCurrentTheme('react-custom');
        }
    };

    return (
        <div
            className="app"
            style={{
                padding: '2rem',
                backgroundColor: '#1a1b1f',
                color: '#f8f9fa',
                minHeight: '100vh',
                fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
        >
            <h1>🎨 Whicker React Example</h1>

            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                <div>
                    <WhickerPicker
                        ref={pickerRef}
                        value={color}
                        theme={currentTheme}
                        format={format}
                        alpha={alpha}
                        onChange={handleColorChange}
                    />
                </div>

                <div style={{ flex: 1, minWidth: '300px' }}>
                    <h3>Current Color</h3>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1rem',
                            padding: '1rem',
                            background: '#25262b',
                            borderRadius: '8px',
                        }}
                    >
                        <div
                            style={{
                                width: '60px',
                                height: '60px',
                                backgroundColor: color,
                                borderRadius: '8px',
                                border: '2px solid #fff',
                            }}
                        />
                        <code style={{ fontSize: '1.2rem' }}>{color}</code>
                    </div>

                    <h3>Controls</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <label>
                            Theme:
                            <select
                                value={currentTheme}
                                onChange={(e) => setCurrentTheme(e.target.value)}
                                style={{ marginLeft: '0.5rem' }}
                            >
                                {availableThemes.map((theme) => (
                                    <option key={theme} value={theme}>
                                        {theme}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Format:
                            <select
                                value={format}
                                onChange={(e) => setFormat(e.target.value)}
                                style={{ marginLeft: '0.5rem' }}
                            >
                                <option value="hex">HEX</option>
                                <option value="rgb">RGB</option>
                                <option value="hsl">HSL</option>
                                <option value="hsv">HSV</option>
                            </select>
                        </label>

                        <label>
                            <input
                                type="checkbox"
                                checked={alpha}
                                onChange={(e) => setAlpha(e.target.checked)}
                            />
                            Alpha Channel
                        </label>

                        <button onClick={createCustomTheme} style={{ marginTop: '1rem' }}>
                            Create Custom Theme
                        </button>

                        <button onClick={() => pickerRef.current?.focus()}>Focus Picker</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;

import { useState } from 'react';
import { HueliganPicker } from 'hueligan/react';
import type { HueliganColor } from 'hueligan/react';

const shapes = [
    { id: 'square', label: 'Square' },
    { id: 'wheel', label: 'Wheel' },
] as const;

const modes = [
    { id: 'inline', label: 'Always there' },
    { id: 'swatch', label: 'From a swatch' },
    { id: 'input', label: 'From a field' },
] as const;

interface ChoiceProps<T extends string> {
    label: string;
    options: readonly { id: T; label: string }[];
    value: T;
    onChange: (value: T) => void;
}

function Choice<T extends string>({ label, options, value, onChange }: ChoiceProps<T>) {
    return (
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            {label}
            <select
                className="rounded border border-gray-300 bg-white px-2 py-1 font-normal"
                value={value}
                onChange={(event) => onChange(event.target.value as T)}
            >
                {options.map((option) => (
                    <option key={option.id} value={option.id}>
                        {option.label}
                    </option>
                ))}
            </select>
        </label>
    );
}

const ColorPickerDemo = () => {
    const [shape, setShape] = useState<(typeof shapes)[number]['id']>('square');
    const [mode, setMode] = useState<(typeof modes)[number]['id']>('inline');
    const [color, setColor] = useState('rgba(37, 99, 235, 1)');

    const handleInput = (picked: HueliganColor) => setColor(picked.value);

    return (
        <div className="flex flex-col items-center gap-6">
            <div className="flex flex-wrap justify-center gap-6">
                <Choice label="Shape" options={shapes} value={shape} onChange={setShape} />
                <Choice label="Opens" options={modes} value={mode} onChange={setMode} />
            </div>
            <HueliganPicker
                shape={shape}
                mode={mode}
                format="rgba"
                alpha
                value={color}
                onInput={handleInput}
            />
            <output className="flex items-center gap-3 font-mono text-sm">
                <span
                    className="h-6 w-6 rounded border border-gray-300"
                    style={{ background: color }}
                />
                {color}
            </output>
        </div>
    );
};

export default ColorPickerDemo;

/**
 * React Adapter tests - Critical path
 */

import React from 'react';
import { render } from '@testing-library/react';
import { HueliganPicker } from '../src/adapters/react.jsx';

// Mock the factory createPicker function
jest.mock('../src/factory.js', () => ({
    createPicker: jest.fn().mockImplementation((container, options) => {
        const mockPicker = {
            getValue: jest.fn().mockReturnValue('#2563eb'),
            setValue: jest.fn(),
            setTheme: jest.fn(),
            setFormat: jest.fn(),
            setMode: jest.fn(),
            setAttach: jest.fn(),
            setShape: jest.fn(),
            setSize: jest.fn(),
            setAlpha: jest.fn(),
            setDisabled: jest.fn(),
            focus: jest.fn(),
            destroy: jest.fn(),
        };

        // Store options for verification
        mockPicker._options = options;

        return mockPicker;
    }),
}));

describe('React Adapter - Critical Path', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('Rendering', () => {
        test('renders without crashing', () => {
            const { container } = render(<HueliganPicker />);
            expect(container.firstChild).toBeTruthy();
        });

        test('applies className prop', () => {
            const { container } = render(<HueliganPicker className="custom-class" />);
            expect(container.firstChild.classList.contains('custom-class')).toBe(true);
        });

        test('forwards additional props', () => {
            const { container } = render(
                <HueliganPicker data-testid="picker" aria-label="Color picker" />
            );
            expect(container.firstChild.getAttribute('data-testid')).toBe('picker');
            expect(container.firstChild.getAttribute('aria-label')).toBe('Color picker');
        });
    });

    describe('Props Handling', () => {
        test('passes initial props to createPicker', () => {
            const createPicker = require('../src/factory.js').createPicker;

            render(
                <HueliganPicker
                    value="#ff0000"
                    theme="ocean"
                    format="rgb"
                    size={300}
                    alpha={true}
                    disabled={false}
                />
            );

            expect(createPicker).toHaveBeenCalled();
            const options = createPicker.mock.results[0].value._options;

            expect(options.value).toBe('#ff0000');
            expect(options.theme).toBe('ocean');
            expect(options.format).toBe('rgb');
            expect(options.size).toBe(300);
            expect(options.alpha).toBe(true);
            expect(options.disabled).toBe(false);
        });

        test('updates picker when props change', () => {
            const { rerender } = render(<HueliganPicker value="#ff0000" />);
            const createPicker = require('../src/factory.js').createPicker;
            const picker = createPicker.mock.results[0].value;

            rerender(<HueliganPicker value="#00ff00" />);
            expect(picker.setValue).toHaveBeenCalledWith('#00ff00');

            rerender(<HueliganPicker value="#00ff00" theme="light" />);
            expect(picker.setTheme).toHaveBeenCalledWith('light');

            rerender(<HueliganPicker value="#00ff00" theme="light" format="hsl" />);
            expect(picker.setFormat).toHaveBeenCalledWith('hsl');
        });
    });

    describe('Event Handling', () => {
        test('calls onChange when picker changes', () => {
            const onChange = jest.fn();
            const createPicker = require('../src/factory.js').createPicker;

            render(<HueliganPicker onChange={onChange} />);

            const options = createPicker.mock.calls[0][1];
            const data = { value: '#ff0000', hex: '#ff0000' };

            // Simulate picker change
            options.onChange(data);

            expect(onChange).toHaveBeenCalledWith(data);
        });

        test('calls onInput when picker inputs', () => {
            const onInput = jest.fn();
            const createPicker = require('../src/factory.js').createPicker;

            render(<HueliganPicker onInput={onInput} />);

            const options = createPicker.mock.calls[0][1];
            const data = { value: '#00ff00', hex: '#00ff00' };

            // Simulate picker input
            options.onInput(data);

            expect(onInput).toHaveBeenCalledWith(data);
        });
    });

    describe('Ref Handling', () => {
        test('exposes imperative methods via ref', () => {
            const ref = React.createRef();
            const createPicker = require('../src/factory.js').createPicker;

            render(<HueliganPicker ref={ref} />);
            const picker = createPicker.mock.results[0].value;

            // Test setValue
            ref.current.setValue('#123456');
            expect(picker.setValue).toHaveBeenCalledWith('#123456');

            // Test getValue
            const value = ref.current.getValue();
            expect(value).toBe('#2563eb');
            expect(picker.getValue).toHaveBeenCalled();

            // Test focus
            ref.current.focus();
            expect(picker.focus).toHaveBeenCalled();
        });
    });

    describe('Controlled Component', () => {
        test('acts as controlled component when value prop changes', () => {
            const createPicker = require('../src/factory.js').createPicker;
            const { rerender } = render(<HueliganPicker value="#ff0000" />);
            const picker = createPicker.mock.results[0].value;

            expect(picker.setValue).toHaveBeenCalledWith('#ff0000');

            rerender(<HueliganPicker value="#00ff00" />);
            expect(picker.setValue).toHaveBeenCalledWith('#00ff00');

            rerender(<HueliganPicker value="#0000ff" />);
            expect(picker.setValue).toHaveBeenCalledWith('#0000ff');
        });

        test('does not update if value is same', () => {
            const createPicker = require('../src/factory.js').createPicker;
            const { rerender } = render(<HueliganPicker value="#ff0000" />);
            const picker = createPicker.mock.results[0].value;

            expect(picker.setValue).toHaveBeenCalledWith('#ff0000');
            picker.setValue.mockClear(); // Clear previous calls to setValue for accurate testing
            picker.getValue.mockReturnValue('#ff0000');

            rerender(<HueliganPicker value="#ff0000" />);
            expect(picker.setValue).not.toHaveBeenCalled();
        });
    });

    describe('Cleanup', () => {
        test('destroys picker on unmount', () => {
            const createPicker = require('../src/factory.js').createPicker;
            const { unmount } = render(<HueliganPicker />);
            const picker = createPicker.mock.results[0].value;

            unmount();
            expect(picker.destroy).toHaveBeenCalled();
        });
    });
});

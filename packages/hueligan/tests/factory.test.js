/**
 * Factory API tests - Critical path
 */

import { createPicker } from '../src/factory.js';
import { WhickerCore } from '../src/core.js';

// Mock WhickerCore
jest.mock('../src/core.js', () => ({
    WhickerCore: jest.fn().mockImplementation(function(options) {
        this.options = options;
        this.getValue = jest.fn().mockReturnValue({
            hex: '#2563eb',
            rgb: [37, 99, 235],
            hsl: [227, 84, 53],
            hsv: [227, 84, 92]
        });
        this.setValue = jest.fn();
        this.setTheme = jest.fn();
        this.setFormat = jest.fn();
        this.setSize = jest.fn();
        this.setAlpha = jest.fn();
        this.setDisabled = jest.fn();
        this.focus = jest.fn();
        this.destroy = jest.fn();
        this.dispose = jest.fn();
        this.on = jest.fn();
        this.off = jest.fn();
    })
}));

describe('Factory API - Critical Path', () => {
    let container;
    let picker;

    beforeEach(() => {
        // Create container element
        container = document.createElement('div');
        document.body.appendChild(container);
    });

    afterEach(() => {
        if (picker) {
            picker.destroy();
            picker = null;
        }
        if (container && container.parentNode) {
            container.parentNode.removeChild(container);
        }
        jest.clearAllMocks();
    });

    describe('Picker Creation', () => {
        test('creates picker with default options', () => {
            picker = createPicker(container);
            
            expect(picker).toBeTruthy();
            expect(WhickerCore).toHaveBeenCalledWith(
                expect.objectContaining({
                    container: expect.any(HTMLElement), // wrapper element
                    showThemeSelector: true
                })
            );
        });

        test('creates picker with custom options', () => {
            const options = {
                value: '#ff0000',
                theme: 'ocean',
                format: 'rgb',
                size: 300,
                alpha: true,
                disabled: false,
                onChange: jest.fn(),
                onInput: jest.fn()
            };

            picker = createPicker(container, options);
            
            expect(WhickerCore).toHaveBeenCalledWith(
                expect.objectContaining({
                    container: expect.any(HTMLElement), // wrapper element
                    value: '#ff0000',
                    theme: 'ocean',
                    format: 'rgb',
                    size: 300,
                    alpha: true,
                    disabled: false,
                    showThemeSelector: true,
                    onChange: options.onChange,
                    onInput: options.onInput
                })
            );
        });

        test('accepts string selector for container', () => {
            container.id = 'test-container';
            picker = createPicker('#test-container');
            
            expect(WhickerCore).toHaveBeenCalledWith(
                expect.objectContaining({
                    container: expect.any(HTMLElement), // wrapper element
                    showThemeSelector: true
                })
            );
        });

        test('throws error for invalid container', () => {
            expect(() => {
                createPicker(null);
            }).toThrow();

            expect(() => {
                createPicker('#non-existent');
            }).toThrow();
        });
    });

    describe('API Methods', () => {
        beforeEach(() => {
            picker = createPicker(container);
        });

        test('getValue returns current value', () => {
            const value = picker.getValue();
            expect(value).toEqual({
                hex: '#2563eb',
                rgb: [37, 99, 235],
                hsl: [227, 84, 53],
                hsv: [227, 84, 92]
            });
        });

        test('setValue updates value', () => {
            picker.setValue('#ff0000');
            const core = picker._core || picker.core || WhickerCore.mock.instances[0];
            expect(core.setValue).toHaveBeenCalledWith('#ff0000');
        });

        test('setTheme updates theme', () => {
            picker.setTheme('light');
            const core = picker._core || picker.core || WhickerCore.mock.instances[0];
            expect(core.setTheme).toHaveBeenCalledWith('light');
        });

        test('setFormat updates format', () => {
            picker.setFormat('hsl');
            const core = picker._core || picker.core || WhickerCore.mock.instances[0];
            expect(core.setFormat).toHaveBeenCalledWith('hsl');
        });

        test('setSize updates size', () => {
            picker.setSize(400);
            const core = picker._core || picker.core || WhickerCore.mock.instances[0];
            expect(core.setSize).toHaveBeenCalledWith(400);
        });

        test('setAlpha updates alpha', () => {
            picker.setAlpha(true);
            const core = picker._core || picker.core || WhickerCore.mock.instances[0];
            expect(core.setAlpha).toHaveBeenCalledWith(true);
        });

        test('setDisabled updates disabled state', () => {
            picker.setDisabled(true);
            const core = picker._core || picker.core || WhickerCore.mock.instances[0];
            expect(core.setDisabled).toHaveBeenCalledWith(true);
        });

        test('focus delegates to core', () => {
            picker.focus();
            const core = picker._core || picker.core || WhickerCore.mock.instances[0];
            expect(core.focus).toHaveBeenCalled();
        });
    });

    describe('Event Handling', () => {
        beforeEach(() => {
            picker = createPicker(container);
        });

        test('on method adds event listener', () => {
            const handler = jest.fn();
            picker.on('change', handler);
            
            const core = picker._core || picker.core || WhickerCore.mock.instances[0];
            expect(core.on).toHaveBeenCalledWith('change', handler);
        });

        test('off method removes event listener', () => {
            const handler = jest.fn();
            picker.off('change', handler);
            
            const core = picker._core || picker.core || WhickerCore.mock.instances[0];
            expect(core.off).toHaveBeenCalledWith('change', handler);
        });

        test('onChange callback is wired up', () => {
            const onChange = jest.fn();
            picker = createPicker(container, { onChange });
            
            const coreOptions = WhickerCore.mock.calls[WhickerCore.mock.calls.length - 1][0];
            const data = { hex: '#ff0000' };
            
            coreOptions.onChange(data);
            expect(onChange).toHaveBeenCalledWith(data);
        });

        test('onInput callback is wired up', () => {
            const onInput = jest.fn();
            picker = createPicker(container, { onInput });
            
            const coreOptions = WhickerCore.mock.calls[WhickerCore.mock.calls.length - 1][0];
            const data = { hex: '#00ff00' };
            
            coreOptions.onInput(data);
            expect(onInput).toHaveBeenCalledWith(data);
        });
    });

    describe('Cleanup', () => {
        test('destroy method cleans up properly', () => {
            picker = createPicker(container);
            const core = picker._core || picker.core || WhickerCore.mock.instances[0];
            
            picker.destroy();
            
            expect(core.dispose || core.destroy).toBeTruthy();
            if (core.dispose) {
                expect(core.dispose).toHaveBeenCalled();
            } else {
                expect(core.destroy).toHaveBeenCalled();
            }
        });
    });
});

// Also test the renamed export
describe('createPicker naming', () => {
    test('createPicker is exported', () => {
        expect(createPicker).toBeDefined();
        expect(typeof createPicker).toBe('function');
    });

    // Check if deprecation alias exists
    test('createWhickerPicker alias may exist with warning', () => {
        const factory = require('../src/factory.js');
        if (factory.createWhickerPicker) {
            // If alias exists, it should warn
            const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
            const container = document.createElement('div');
            factory.createWhickerPicker(container);
            
            if (process.env.NODE_ENV !== 'production') {
                expect(consoleSpy).toHaveBeenCalledWith(
                    expect.stringContaining('deprecated')
                );
            }
            
            consoleSpy.mockRestore();
        }
    });
});

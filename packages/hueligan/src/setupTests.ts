import '@testing-library/jest-dom';
import 'jest-canvas-mock';

// Mock window.getComputedStyle
Object.defineProperty(window, 'getComputedStyle', {
    value: (element: HTMLElement) => ({
        ...element.style,
        getPropertyValue: (_prop: string) => {
            return '';
        },
        backgroundColor: 'rgb(255, 0, 0)',
    }),
});

// Set up ResizeObserver mock
global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
};

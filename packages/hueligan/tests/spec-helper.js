export default {
    // Export test utilities for other test files
    createMockCanvas: () => {
        const canvas = document.createElement('canvas');
        canvas.width = 240;
        canvas.height = 240;
        return canvas;
    },

    createMockContainer: () => {
        const container = document.createElement('div');
        document.body.appendChild(container);
        return container;
    },

    cleanupContainer: (container) => {
        if (document.body.contains(container)) {
            document.body.removeChild(container);
        }
    },
};

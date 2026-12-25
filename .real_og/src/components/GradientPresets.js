import '../styles/GradientPresets.css';

class GradientPresets {
    constructor(gradient) {
        this.gradient = gradient;
        this.presets = [];
        this.element = null;
    }

    render(element) {
        this.element = element || document.createElement('div');
        this.element.classList.add('sg-presets');

        // Header
        const presetsHeader = document.createElement('div');
        presetsHeader.className = 'sg-presets__header';
        presetsHeader.textContent = 'Presets';
        this.element.appendChild(presetsHeader);

        // Presets
        const presetsList = document.createElement('div');
        presetsList.className = 'sg-presets__list';
        this.createPresets(presetsList);
        this.element.appendChild(presetsList);

        return this.element;
    }

    createPresets(container) {
        this.presets = [
            {
                colors: [
                    [255, 77, 99, 1],
                    [170, 130, 135, 1],
                    [255, 255, 255, 1],
                    [161, 46, 46, 1],
                ],
                positions: [15, 31, 52, 96],
            },
            {
                colors: [
                    [34, 193, 195, 1],
                    [253, 187, 45, 1],
                ],
                positions: [0, 100],
            },
            {
                colors: [
                    [63, 94, 251, 1],
                    [252, 70, 107, 1],
                ],
                positions: [0, 100],
            },
            {
                colors: [
                    [131, 58, 180, 1],
                    [253, 29, 29, 1],
                    [252, 176, 69, 1],
                ],
                positions: [0, 50, 100],
            },
            {
                colors: [
                    [238, 174, 202, 1],
                    [148, 187, 233, 1],
                ],
                positions: [0, 100],
            },
        ];

        this.presets.forEach((preset) => {
            const presetButton = document.createElement('button');
            presetButton.className = 'sg-presets__preset';
            presetButton.style.background = this.getPresetGradient(preset);
            presetButton.addEventListener('click', () =>
                this.applyPreset(preset)
            );
            container.appendChild(presetButton);
        });
    }

    applyPreset(preset) {
        this.gradient.points = preset.colors.map((color, index) => ({
            color,
            position: preset.positions[index],
        }));
        this.gradient.updateGradient();
    }

    getPresetGradient(preset) {
        const stops = preset.colors
            .map(
                (color, index) =>
                    `rgb(${color.slice(0, 3).join(',')}) ${
                        preset.positions[index]
                    }%`
            )
            .join(', ');
        return `linear-gradient(90deg, ${stops})`;
    }
}

export default GradientPresets;

import '../styles/GradientOptions.css';

class GradientOptions {
    constructor(gradient) {
        this.gradient = gradient;
        this.element = null;
    }

    render(element) {
        this.element = element || document.createElement('div');
        this.element.classList.add('sg-options');

        const typeToggle = this.createTypeToggle();

        this.element.appendChild(typeToggle);

        return this.element;
    }

    createTypeToggle() {
        const container = document.createElement('div');
        container.className = 'sg-options__type';

        const linearButton = document.createElement('button');
        linearButton.textContent = 'Linear';
        linearButton.classList.add('active');

        const radialButton = document.createElement('button');
        radialButton.textContent = 'Radial';

        linearButton.addEventListener('click', () =>
            this.setGradientType('linear-gradient')
        );
        radialButton.addEventListener('click', () =>
            this.setGradientType('radial-gradient')
        );

        container.appendChild(linearButton);
        container.appendChild(radialButton);

        return container;
    }

    // createAngleSelector() {
    //     const container = document.createElement('div');
    //     container.className = 'gradient-angle-selector';

    //     const angleInput = document.createElement('input');
    //     angleInput.type = 'number';
    //     angleInput.min = 0;
    //     angleInput.max = 360;
    //     angleInput.value = this.gradient.angle;

    //     angleInput.addEventListener('change', (e) =>
    //         this.setAngle(e.target.value)
    //     );

    //     container.appendChild(angleInput);

    //     return container;
    // }

    setGradientType(type) {
        this.gradient.setType(type);
        this.updateTypeSelector();
    }

    setAngle(angle) {
        this.gradient.setAngle(parseInt(angle));
    }

    updateTypeSelector() {
        const buttons = this.element.querySelectorAll(
            '.sg-options__type button'
        );
        buttons.forEach((button) => {
            button.classList.toggle(
                'active',
                button.textContent.toLowerCase() ===
                    this.gradient.type.split('-')[0]
            );
        });
    }
}

export default GradientOptions;

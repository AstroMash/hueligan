import '@testing-library/jest-dom';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ColorPicker } from '../../../components/ColorPicker/ColorPicker';

const red = { r: 255, g: 0, b: 0, a: 1 };

// jsdom has no layout, so give a slider a size to click on.
const makeWide = (element: HTMLElement, width: number) => {
    element.getBoundingClientRect = () =>
        ({ left: 0, top: 0, width, height: 16 } as DOMRect);
};

describe('ColorPicker', () => {
    it('shows the color area and both sliders', () => {
        render(<ColorPicker color={red} onChange={jest.fn()} />);

        expect(
            screen.getByRole('slider', { name: 'Color selection area' })
        ).toBeInTheDocument();
        expect(screen.getByRole('slider', { name: 'Hue' })).toBeInTheDocument();
        expect(screen.getByRole('slider', { name: 'Alpha' })).toHaveAttribute(
            'aria-valuenow',
            '100'
        );
    });

    it('changes the color when you click the hue slider', () => {
        const onChange = jest.fn();
        render(<ColorPicker color={red} onChange={onChange} />);

        const hue = screen.getByRole('slider', { name: 'Hue' });
        makeWide(hue, 100);
        fireEvent.mouseDown(hue, { clientX: 50 });

        expect(onChange).toHaveBeenLastCalledWith({
            r: 0,
            g: 255,
            b: 255,
            a: 1,
        });
        expect(hue).toHaveAttribute('aria-valuenow', '180');
    });

    it('changes the transparency when you click the alpha slider', () => {
        const onChange = jest.fn();
        render(<ColorPicker color={red} onChange={onChange} />);

        const alpha = screen.getByRole('slider', { name: 'Alpha' });
        makeWide(alpha, 100);
        fireEvent.mouseDown(alpha, { clientX: 25 });

        expect(onChange).toHaveBeenLastCalledWith({ ...red, a: 0.25 });
    });

    // Known problems
    it.todo('opens on the color it was given (it always opens on red)');
    it.todo('reports the new color for an arrow key (it is one press behind)');
});

// packages/gradiator/src/react/Gradiator.tsx
import React, { useEffect, useRef, useCallback } from 'react';
import { Gradiator as GradiatorClass } from '../Gradiator';
import type { GradiatorConfig, Gradient } from '../types';

export interface GradiatorProps extends Omit<GradiatorConfig, 'container'> {
    gradient?: Gradient;
    onChange?: (gradient: Gradient) => void;
}

export const Gradiator = React.forwardRef<HTMLDivElement, GradiatorProps>(
    (props, ref) => {
        const { gradient, onChange, ...config } = props;
        const localRef = useRef<HTMLDivElement>(null);
        const containerRef =
            (ref as React.RefObject<HTMLDivElement>) || localRef;
        const gradiatorRef = useRef<GradiatorClass | null>(null);
        const previousGradientRef = useRef<Gradient | undefined>(gradient);

        // Memoize the onChange callback
        const handleChange = useCallback(
            (newGradient: Gradient) => {
                // Only call onChange if the gradient actually changed
                if (
                    JSON.stringify(previousGradientRef.current) !==
                    JSON.stringify(newGradient)
                ) {
                    previousGradientRef.current = newGradient;
                    onChange?.(newGradient);
                }
            },
            [onChange]
        );

        useEffect(() => {
            if (containerRef.current && !gradiatorRef.current) {
                gradiatorRef.current = new GradiatorClass({
                    container: containerRef.current,
                    gradient,
                    callbacks: {
                        onGradientChange: handleChange,
                    },
                    ...config,
                });
            }

            return () => {
                if (gradiatorRef.current) {
                    gradiatorRef.current.destroy();
                    gradiatorRef.current = null;
                }
            };
        }, []); // Empty dependency array since we only want to initialize once

        // Handle gradient updates from props
        useEffect(() => {
            if (
                gradiatorRef.current &&
                gradient &&
                JSON.stringify(previousGradientRef.current) !==
                    JSON.stringify(gradient)
            ) {
                previousGradientRef.current = gradient;
                gradiatorRef.current.setGradient(gradient);
            }
        }, [gradient]);

        return <div ref={containerRef} className="gradiator-container" />;
    }
);

Gradiator.displayName = 'Gradiator';

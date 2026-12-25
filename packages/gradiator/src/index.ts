// packages/gradiator/src/index.ts
import { Gradiator } from './Gradiator';
import type {
    GradiatorConfig,
    Gradient,
    GradientStop,
    GradientType,
} from './types';

export { Gradiator } from './react/Gradiator';
export type { GradiatorConfig, Gradient, GradientStop, GradientType };
export type { GradiatorProps } from './react/Gradiator';

// Create a default export for convenience
export default Gradiator;

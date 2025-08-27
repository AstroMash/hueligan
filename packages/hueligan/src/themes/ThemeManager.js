// JS facade that re-exports the TS ThemeManager without top-level await for CJS compatibility
// Note: tsup/esbuild can resolve .ts imports from .js during build
import { ThemeManager as TSThemeManager } from './ThemeManager.ts';

export const ThemeManager = TSThemeManager;
export const themes = ThemeManager;
export default ThemeManager;

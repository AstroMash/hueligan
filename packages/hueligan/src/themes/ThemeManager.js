// JS facade that re-exports the TS ThemeManager without top-level await for CJS compatibility
// Note: tsup/esbuild can resolve .ts imports from .js during build
import { ThemeManager as TSThemeManager } from './ThemeManager.ts';

// Custom hook for theme management
export function useWhickerTheme(initialTheme = 'dark') {
    const [currentTheme, setCurrentTheme] = React.useState(initialTheme);
    const [availableThemes, setAvailableThemes] = React.useState([]);

    useEffect(() => {
        // Get initial themes
        setAvailableThemes(ThemeManager.getThemeNames());

        // Listen for theme changes
        const unsubscribe = ThemeManager.subscribe(({ event, theme }) => {
            if (event === 'register') {
                setAvailableThemes(ThemeManager.getThemeNames());
            }
        });

        return unsubscribe;
    }, []);

    const registerTheme = useCallback((name, config) => {
        try {
            ThemeManager.register(name, config);
            return true;
        } catch (error) {
            console.error('Failed to register theme:', error);
            return false;
        }
    }, []);

    const exportTheme = useCallback(
        (name) => {
            try {
                return ThemeManager.export(name || currentTheme);
            } catch (error) {
                console.error('Failed to export theme:', error);
                return null;
            }
        },
        [currentTheme]
    );

    const importTheme = useCallback((jsonString) => {
        try {
            return ThemeManager.import(jsonString);
        } catch (error) {
            console.error('Failed to import theme:', error);
            return null;
        }
    }, []);

    return {
        currentTheme,
        setCurrentTheme,
        availableThemes,
        registerTheme,
        exportTheme,
        importTheme,
    };
}

export const ThemeManager = TSThemeManager;
export const themes = ThemeManager;
export default ThemeManager;

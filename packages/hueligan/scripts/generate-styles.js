import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const cssPath = join(__dirname, '../dist/whicker.css');
const outputPath = join(__dirname, '../src/generated-styles.js');

try {
    const css = readFileSync(cssPath, 'utf8');
    // Remove source map comments to avoid Vite looking for them
    const cleanCss = css.replace(/\/\*# sourceMappingURL=.*?\*\//g, '');
    const jsContent = `// Auto-generated from whicker.css
export const whickerStyles = \`${cleanCss.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`;
`;

    writeFileSync(outputPath, jsContent);
    console.log('✓ Generated styles.js from CSS');
} catch (error) {
    console.error('Error generating styles:', error);
    process.exit(1);
}

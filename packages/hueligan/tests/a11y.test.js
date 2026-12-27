import { describe, test, expect, beforeAll, beforeEach, jest } from '@jest/globals';

describe('Accessibility Features', () => {
    let AccessibilityUtils;
    let mockMatchMedia;

    beforeAll(async () => {
        const module = await import('../src/utils/accessibility.js');
        AccessibilityUtils = module.AccessibilityUtils;
    });

    beforeEach(() => {
        mockMatchMedia = jest.fn();
        global.matchMedia = mockMatchMedia;
    });

    test('detects reduced motion preference', () => {
        mockMatchMedia.mockImplementation((query) => ({
            matches: query === '(prefers-reduced-motion: reduce)',
            addListener: jest.fn(),
            removeListener: jest.fn(),
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
        }));

        expect(AccessibilityUtils.prefersReducedMotion()).toBe(true);
    });

    test('detects high contrast preference', () => {
        mockMatchMedia.mockImplementation((query) => ({
            matches: query === '(prefers-contrast: high)',
            addListener: jest.fn(),
            removeListener: jest.fn(),
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
        }));

        expect(AccessibilityUtils.prefersHighContrast()).toBe(true);
    });

    test('creates live regions correctly', () => {
        const liveRegion = AccessibilityUtils.createLiveRegion('assertive');

        expect(liveRegion.getAttribute('aria-live')).toBe('assertive');
        expect(liveRegion.getAttribute('aria-atomic')).toBe('true');
        expect(liveRegion.classList.contains('hueligan-sr-only')).toBe(true);

        // Should be appended to body
        expect(document.body.contains(liveRegion)).toBe(true);

        // Cleanup
        document.body.removeChild(liveRegion);
    });

    test('calculates contrast ratio correctly', () => {
        // Black and white should have high contrast
        const blackWhiteRatio = AccessibilityUtils.getContrastRatio([0, 0, 0], [255, 255, 255]);
        expect(blackWhiteRatio).toBeCloseTo(21, 0); // Perfect contrast is 21:1

        // Same colors should have 1:1 ratio
        const sameColorRatio = AccessibilityUtils.getContrastRatio(
            [128, 128, 128],
            [128, 128, 128]
        );
        expect(sameColorRatio).toBeCloseTo(1, 0);
    });

    test('validates WCAG contrast requirements', () => {
        // Black text on white background should pass AA
        expect(AccessibilityUtils.meetsWCAGContrast([0, 0, 0], [255, 255, 255], 'AA')).toBe(true);

        // Light gray on white should fail AA
        expect(AccessibilityUtils.meetsWCAGContrast([200, 200, 200], [255, 255, 255], 'AA')).toBe(
            false
        );

        // But might pass AA for large text (actually doesn't - contrast is ~2.74:1)
        expect(
            AccessibilityUtils.meetsWCAGContrast([150, 150, 150], [255, 255, 255], 'AA', 'large')
        ).toBe(false);

        // Dark gray on white should pass for large text (contrast ~4.6:1)
        expect(
            AccessibilityUtils.meetsWCAGContrast([100, 100, 100], [255, 255, 255], 'AA', 'large')
        ).toBe(true);
    });

    test('announces messages to screen readers', (done) => {
        AccessibilityUtils.announce('Test announcement');

        // Check that live region was created
        setTimeout(() => {
            const liveRegions = document.querySelectorAll('.hueligan-live-region');
            expect(liveRegions.length).toBeGreaterThan(0);

            // Should be cleaned up after timeout
            setTimeout(() => {
                const remainingRegions = document.querySelectorAll('.hueligan-live-region');
                expect(remainingRegions.length).toBe(0);
                done();
            }, 1200); // Slightly longer than cleanup timeout
        }, 100);
    });
});

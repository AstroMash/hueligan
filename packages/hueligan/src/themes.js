export function getThemeStyles() {
    return `;
    :host {
      --wh-bg: #1a1b1f;
      --wh-surface: #25262b;
      --wh-surface-raised: #2c2e33;
      --wh-text: #f8f9fa;
      --wh-text-secondary: #adb5bd;
      --wh-border: #373a40;
      --wh-focus-ring: #4c9aff;

      /* Base wheel size - everything else scales from this */
      --wh-wheel-size: 215px;

      /* Proportional scaling based on wheel size */
      --wh-brightness-width: calc(var(--wh-wheel-size) * 0.074);
      --wh-spacing: calc(var(--wh-wheel-size) * 0.074);
      --wh-input-width: calc(var(--wh-wheel-size) * 1.3);
      --wh-input-height: calc(var(--wh-wheel-size) * 0.167);
      --wh-thumb-size: calc(var(--wh-wheel-size) * 0.074);

      /* Fixed sizes */
      --wh-radius: 12px;
      --wh-radius-sm: 6px;
      --wh-font-family: system-ui, -apple-system, 'SF Pro Text', 'Segoe UI', sans-serif;
      --wh-shadow: 0 2px 4px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.08);
      --wh-transition: all 0.2s ease;
    }

    :host([size='small']) {
      --wh-wheel-size: 160px;
    }

    :host([size='medium']) {
      --wh-wheel-size: 215px;
    }

    :host([size='large']) {
      --wh-wheel-size: 280px;
    }

    :host([theme='light']) {
      --wh-bg: #fafaf9;
      --wh-surface: #ffffff;
      --wh-surface-raised: #ffffff;
      --wh-text: #1c1c1e;
      --wh-text-secondary: #6e6e73;
      --wh-border: #e5e5e7;
      --wh-focus-ring: #0066ff;
    }

    :host([theme='ocean']) {
      --wh-bg: #0f172a;
      --wh-surface: #1e293b;
      --wh-surface-raised: #334155;
      --wh-text: #e2e8f0;
      --wh-text-secondary: #94a3b8;
      --wh-border: #334155;
      --wh-focus-ring: #3b82f6;
    }

    :host([theme='forest']) {
      --wh-bg: #14532d;
      --wh-surface: #166534;
      --wh-surface-raised: #15803d;
      --wh-text: #f0fdf4;
      --wh-text-secondary: #bbf7d0;
      --wh-border: #22c55e;
      --wh-focus-ring: #22c55e;
    }

    :host([theme='sunset']) {
      --wh-bg: #7c2d12;
      --wh-surface: #9a3412;
      --wh-surface-raised: #c2410c;
      --wh-text: #fed7aa;
      --wh-text-secondary: #fdba74;
      --wh-border: #f97316;
      --wh-focus-ring: #f97316;
    }

    :host([theme='lavender']) {
      --wh-bg: #581c87;
      --wh-surface: #7c3aed;
      --wh-surface-raised: #8b5cf6;
      --wh-text: #f3e8ff;
      --wh-text-secondary: #d8b4fe;
      --wh-border: #a855f7;
      --wh-focus-ring: #a855f7;
    }

    @media (max-width: 768px) {
      :host {
        --wh-wheel-size: 180px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      :host {
        --wh-transition: none;
      }
    }
    `;
}

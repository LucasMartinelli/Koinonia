/**
 * Adapter PrimeNG (Aura) → design tokens do Koinonia.
 *
 * Todos os valores são aliases semânticos `var(--color-*)` ou derivados deles.
 * Primitivos de ministério (`--adb-*`) nunca devem aparecer aqui.
 */
const k = (token: string): string => `var(--color-${token})`;
const mix = (base: string, other: string, amount: number): string =>
  `color-mix(in srgb, ${base}, ${other} ${amount}%)`;

const primary = k('brand-primary');
const primaryStrong = k('brand-primary-strong');
const surface = k('surface-canvas');
const surfaceMuted = k('surface-muted');
const text = k('text-primary');
const textSecondary = k('text-secondary');
const inverse = k('text-inverse');
const border = k('border-subtle');
const focus = k('focus-ring');

const sameForBothSchemes = <T>(scheme: T) => ({ light: scheme, dark: scheme });

const action = {
  color: primary,
  hoverColor: mix(primary, primaryStrong, 22),
  activeColor: mix(primary, primaryStrong, 34),
  contrastColor: inverse,
};

const feedback = (tone: 'info' | 'success' | 'warning' | 'danger') => ({
  background: mix(k(`status-${tone}`), surface, 88),
  borderColor: mix(k(`status-${tone}`), surface, 62),
  color: tone === 'warning' ? text : mix(k(`status-${tone}`), text, 28),
});

export const koinoniaPrimeNgPreset = {
  semantic: {
    primary: {
      50: mix(primary, surface, 92),
      100: mix(primary, surface, 84),
      200: mix(primary, surface, 70),
      300: mix(primary, surface, 55),
      400: mix(primary, surface, 30),
      500: primary,
      600: mix(primary, primaryStrong, 18),
      700: mix(primary, primaryStrong, 32),
      800: mix(primary, primaryStrong, 50),
      900: mix(primary, primaryStrong, 70),
      950: primaryStrong,
      color: primary,
      hoverColor: action.hoverColor,
      activeColor: action.activeColor,
      contrastColor: inverse,
    },
    focusRing: {
      width: '2px',
      style: 'solid',
      color: focus,
      offset: '2px',
      shadow: `0 0 0 3px ${mix(focus, surface, 78)}`,
    },
    formField: {
      borderRadius: 'var(--radius-button)',
      paddingX: 'var(--space-3)',
      paddingY: '11px',
      sm: { fontSize: '0.875rem', paddingX: '0.625rem', paddingY: '8px' },
    },
    colorScheme: sameForBothSchemes({
      primary: action,
      surface: {
        0: surface,
        50: surfaceMuted,
        100: mix(surfaceMuted, text, 4),
        200: mix(surfaceMuted, text, 8),
        300: border,
        400: mix(border, text, 18),
        500: textSecondary,
        600: textSecondary,
        700: text,
        800: text,
        900: text,
        950: text,
      },
      text: { color: text, hoverColor: text, mutedColor: textSecondary, hoverMutedColor: text },
      content: {
        background: surface,
        hoverBackground: surfaceMuted,
        borderColor: border,
        color: text,
        hoverColor: text,
      },
      formField: {
        background: surface,
        disabledBackground: surfaceMuted,
        borderColor: border,
        hoverBorderColor: mix(primary, border, 42),
        focusBorderColor: focus,
        invalidBorderColor: k('status-danger'),
        color: text,
        disabledColor: textSecondary,
        placeholderColor: textSecondary,
      },
      overlay: {
        select: { background: surface, borderColor: border, color: text },
        popover: { background: surface, borderColor: border, color: text },
        modal: { background: surface, borderColor: border, color: text },
      },
      list: {
        option: {
          color: text,
          focusBackground: surfaceMuted,
          focusColor: text,
          icon: { color: textSecondary, focusColor: text },
        },
      },
      navigation: {
        item: {
          color: text,
          focusBackground: surfaceMuted,
          focusColor: text,
          activeBackground: mix(primary, surface, 9),
          activeColor: primaryStrong,
          icon: { color: textSecondary, focusColor: text, activeColor: primaryStrong },
        },
      },
      highlight: {
        background: mix(primary, surface, 9),
        focusBackground: mix(primary, surface, 14),
        color: primaryStrong,
        focusColor: primaryStrong,
      },
      mask: { background: 'rgb(15 46 90 / 0.32)' },
    }),
  },
  components: {
    button: {
      colorScheme: sameForBothSchemes({
        root: {
          primary: {
            background: primary,
            hoverBackground: action.hoverColor,
            activeBackground: action.activeColor,
            borderColor: primary,
            hoverBorderColor: action.hoverColor,
            activeBorderColor: action.activeColor,
            color: inverse,
            hoverColor: inverse,
            activeColor: inverse,
          },
          secondary: { color: textSecondary, hoverColor: text, activeColor: text },
          danger: {
            background: k('status-danger'),
            hoverBackground: mix(k('status-danger'), text, 14),
            activeBackground: mix(k('status-danger'), text, 22),
            borderColor: k('status-danger'),
            color: inverse,
          },
        },
      }),
    },
    tag: {
      root: {
        fontSize: '11px',
        fontWeight: '700',
        padding: '2px 6px',
        gap: '4px',
        borderRadius: 'var(--radius-button)',
      },
      colorScheme: sameForBothSchemes({
        info: feedback('info'),
        success: feedback('success'),
        warn: feedback('warning'),
        danger: feedback('danger'),
      }),
    },
    toast: {
      colorScheme: sameForBothSchemes({
        info: feedback('info'),
        success: feedback('success'),
        warn: feedback('warning'),
        error: feedback('danger'),
      }),
    },
    message: {
      colorScheme: sameForBothSchemes({
        info: feedback('info'),
        success: feedback('success'),
        warn: feedback('warning'),
        error: feedback('danger'),
      }),
    },
  },
};

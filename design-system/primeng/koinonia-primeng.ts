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
const surfaceField = k('surface-field');
const surfaceSunken = k('surface-sunken');
const surfaceInteractive = k('surface-interactive');
const surfaceOverlay = k('surface-overlay');
const text = k('text-primary');
const textSecondary = k('text-secondary');
const textTertiary = k('text-tertiary');
const textPlaceholder = k('text-placeholder');
const textDisabled = k('text-disabled');
const inverse = k('text-inverse');
const border = k('border-subtle');
const borderStrong = k('border-strong');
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

const dangerAction = {
  color: k('status-danger'),
  hoverBackground: mix(k('status-danger'), surface, 93),
  activeBackground: mix(k('status-danger'), surface, 88),
};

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
      shadow: `0 0 0 4px ${mix(focus, surface, 84)}`,
    },
    formField: {
      borderRadius: 'var(--radius-button)',
      paddingX: 'var(--space-3)',
      paddingY: '10px',
      sm: { fontSize: '0.875rem', paddingX: '0.625rem', paddingY: '7px' },
    },
    colorScheme: sameForBothSchemes({
      primary: action,
      surface: {
        0: surface,
        50: surfaceMuted,
        100: mix(surfaceMuted, text, 3),
        200: mix(surfaceMuted, text, 6),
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
        hoverBackground: surfaceInteractive,
        borderColor: border,
        color: text,
        hoverColor: text,
      },
      formField: {
        background: surfaceField,
        disabledBackground: surfaceSunken,
        borderColor: mix(borderStrong, border, 45),
        hoverBorderColor: mix(primary, borderStrong, 32),
        focusBorderColor: focus,
        invalidBorderColor: k('status-danger'),
        color: text,
        disabledColor: textDisabled,
        placeholderColor: textPlaceholder,
      },
      overlay: {
        select: { background: surfaceOverlay, borderColor: border, color: text },
        popover: { background: surfaceOverlay, borderColor: border, color: text },
        modal: { background: surfaceOverlay, borderColor: border, color: text },
      },
      list: {
        option: {
          color: text,
          focusBackground: surfaceInteractive,
          focusColor: text,
          icon: { color: textTertiary, focusColor: text },
        },
      },
      navigation: {
        item: {
          color: text,
          focusBackground: surfaceInteractive,
          focusColor: text,
          activeBackground: mix(primary, surface, 8),
          activeColor: primaryStrong,
          icon: { color: textTertiary, focusColor: text, activeColor: primaryStrong },
        },
      },
      highlight: {
        background: mix(primary, surface, 8),
        focusBackground: mix(primary, surface, 13),
        color: primaryStrong,
        focusColor: primaryStrong,
      },
      mask: { background: `color-mix(in srgb, ${k('surface-inverse')} 34%, transparent)` },
    }),
  },
  components: {
    button: {
      root: {
        sm: { fontSize: '12px', paddingX: '10px', paddingY: '8px', iconOnlyWidth: '2rem' },
      },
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
        outlined: {
          danger: { ...dangerAction, borderColor: mix(k('status-danger'), surface, 52) },
        },
        text: {
          danger: dangerAction,
        },
      }),
    },
    tag: {
      root: {
        fontSize: '10.5px',
        fontWeight: '700',
        padding: '3px 7px',
        gap: '4px',
        borderRadius: 'calc(var(--radius-button) - 2px)',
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

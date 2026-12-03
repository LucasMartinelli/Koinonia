// Gerado por npm run tokens:generate a partir de design-system/themes. Não editar.
//
// Conversões: rem × 16 = px CSS; px CSS → logical pixels do Flutter;
// cores em ARGB hexadecimal; durações em milissegundos inteiros.
// Primitivos --adb-* não são exportados: componentes do núcleo
// consomem apenas os aliases semânticos resolvidos do tema.

/// Aliases semânticos de cor do tema claro, resolvidos em ARGB.
abstract final class KdsColorValues {
  static const brandPrimary = 0xFF005AAA; // --color-brand-primary
  static const brandPrimaryStrong = 0xFF0F2E5A; // --color-brand-primary-strong
  static const brandAccent = 0xFFF8C200; // --color-brand-accent
  static const brandActionWarm = 0xFFEB8747; // --color-brand-action-warm
  static const surfaceCanvas = 0xFFFFFFFF; // --color-surface-canvas
  static const surfaceMuted = 0xFFF5F7FA; // --color-surface-muted
  static const surfaceInverse = 0xFF0F2E5A; // --color-surface-inverse
  static const textPrimary = 0xFF343132; // --color-text-primary
  static const textSecondary = 0xFF555555; // --color-text-secondary
  static const textInverse = 0xFFFFFFFF; // --color-text-inverse
  static const textOnAccent = 0xFF343132; // --color-text-on-accent
  static const borderSubtle = 0xFFD3D4D6; // --color-border-subtle
  static const focusRing = 0xFF005AAA; // --color-focus-ring
  static const statusInfo = 0xFF005AAA; // --color-status-info
  static const statusSuccess = 0xFF00933C; // --color-status-success
  static const statusWarning = 0xFFF8C200; // --color-status-warning
  static const statusDanger = 0xFFA31721; // --color-status-danger
}

/// Aliases semânticos de cor do tema escuro, resolvidos em ARGB.
abstract final class KdsDarkColorValues {
  static const brandPrimary = 0xFF005AAA; // --color-brand-primary
  static const brandPrimaryStrong = 0xFF0F2E5A; // --color-brand-primary-strong
  static const brandAccent = 0xFFF8C200; // --color-brand-accent
  static const brandActionWarm = 0xFFEB8747; // --color-brand-action-warm
  static const surfaceCanvas = 0xFF101725; // --color-surface-canvas
  static const surfaceMuted = 0xFF1B2436; // --color-surface-muted
  static const surfaceInverse = 0xFF1D3F73; // --color-surface-inverse
  static const textPrimary = 0xFFF5F7FA; // --color-text-primary
  static const textSecondary = 0xFFD3D4D6; // --color-text-secondary
  static const textInverse = 0xFFFFFFFF; // --color-text-inverse
  static const textOnAccent = 0xFF343132; // --color-text-on-accent
  static const borderSubtle = 0xFF2E3A52; // --color-border-subtle
  static const focusRing = 0xFF64A9DF; // --color-focus-ring
  static const statusInfo = 0xFF64A9DF; // --color-status-info
  static const statusSuccess = 0xFF00933C; // --color-status-success
  static const statusWarning = 0xFFF8C200; // --color-status-warning
  static const statusDanger = 0xFFE55353; // --color-status-danger
}

/// Tipografia. Tamanhos em logical pixels (rem × 16), pesos na escala CSS.
abstract final class KdsTypographyValues {
  static const fontFamilyDisplay = "Montserrat"; // --font-family-display
  static const fontFamilyBody = "Nunito"; // --font-family-body
  static const fontSizeDisplayLg = 47.0; // --font-size-display-lg
  static const fontSizeTitleMd = 19.0; // --font-size-title-md
  static const fontSizeBodyMd = 15.0; // --font-size-body-md
  static const fontSizeLabelMd = 15.0; // --font-size-label-md
  static const fontSizeDisplayMd = 32.0; // --font-size-display-md
  static const fontSizeDisplaySm = 26.0; // --font-size-display-sm
  static const fontWeightDisplay = 600; // --font-weight-display
  static const fontWeightTitle = 600; // --font-weight-title
  static const fontWeightBody = 500; // --font-weight-body
  static const fontWeightLabel = 600; // --font-weight-label
  static const lineHeightDisplay = 1.0; // --line-height-display
  static const lineHeightTitle = 1.4; // --line-height-title
  static const lineHeightBody = 1.5; // --line-height-body
}

/// Espaçamento em logical pixels.
abstract final class KdsSpacingValues {
  static const widgetGap = 20.0; // --space-widget-gap
  static const s1 = 4.0; // --space-1
  static const s2 = 8.0; // --space-2
  static const s3 = 12.0; // --space-3
  static const s4 = 16.0; // --space-4
  static const s5 = 20.0; // --space-5
  static const s6 = 24.0; // --space-6
  static const s8 = 32.0; // --space-8
  static const s10 = 40.0; // --space-10
  static const s12 = 48.0; // --space-12
}

/// Raios de borda em logical pixels.
abstract final class KdsRadiusValues {
  static const button = 7.0; // --radius-button
  static const card = 10.0; // --radius-card
  static const pill = 999.0; // --radius-pill
}

/// Limites de layout em logical pixels.
abstract final class KdsLayoutValues {
  static const containerMax = 1140.0; // --layout-container-max
  static const breakpointTablet = 1024.0; // --layout-breakpoint-tablet
  static const breakpointMobile = 767.0; // --layout-breakpoint-mobile
}

/// Movimento: durações em ms inteiros e curvas cubic-bezier como [x1, y1, x2, y2].
abstract final class KdsMotionValues {
  static const durationFast = 120; // --motion-duration-fast
  static const durationBase = 180; // --motion-duration-base
  static const durationSlow = 280; // --motion-duration-slow
  static const durationEmphasized = 400; // --motion-duration-emphasized
  static const durationExpressive = 500; // --motion-duration-expressive
  static const easeStandard = [0.2, 0.0, 0.2, 1.0]; // --motion-ease-standard
}

/// Uma camada de sombra convertida de box-shadow CSS.
/// dx/dy/blur/spread em logical pixels; color em ARGB hexadecimal.
final class KdsShadowLayer {
  const KdsShadowLayer({
    required this.dx,
    required this.dy,
    required this.blur,
    required this.spread,
    required this.color,
  });

  final double dx;
  final double dy;
  final double blur;
  final double spread;
  final int color;
}

/// Sombras estruturais. Cartões e botões ficam planos em repouso;
/// ver DESIGN.md, seção Elevation & Depth.
abstract final class KdsShadowValues {
  static const controlDefault = [ // --shadow-control-default
    KdsShadowLayer(dx: 0.0, dy: 0.0, blur: 5.0, spread: 0.0, color: 0x80000000),
  ];
  static const cardProposed = [ // --shadow-card-proposed
    KdsShadowLayer(dx: 0.0, dy: 1.0, blur: 2.0, spread: 0.0, color: 0x140F2E5A),
    KdsShadowLayer(dx: 0.0, dy: 8.0, blur: 24.0, spread: 0.0, color: 0x140F2E5A),
  ];
  static const overlayProposed = [ // --shadow-overlay-proposed
    KdsShadowLayer(dx: 0.0, dy: 12.0, blur: 40.0, spread: 0.0, color: 0x2E0F2E5A),
  ];
}

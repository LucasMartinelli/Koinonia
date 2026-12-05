import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import 'kds_theme_config.dart';

/// Tokens semânticos resolvidos do tema ativo, além do que o [ColorScheme]
/// cobre. Componentes do núcleo leem estes valores — nunca constantes de cor.
final class KdsTheme extends ThemeExtension<KdsTheme> {
  const KdsTheme({
    required this.brandAccent,
    required this.brandActionWarm,
    required this.surfaceMuted,
    required this.surfaceInverse,
    required this.textOnAccent,
    required this.textSecondary,
    required this.textTertiary,
    required this.borderSubtle,
    required this.focusRing,
    required this.statusInfo,
    required this.statusSuccess,
    required this.statusWarning,
    required this.statusDanger,
    required this.fontFamilyDisplay,
    required this.fontFamilyBody,
    required this.radiusButton,
    required this.radiusCard,
    required this.radiusPill,
  });

  final Color brandAccent;
  final Color brandActionWarm;
  final Color surfaceMuted;
  final Color surfaceInverse;
  final Color textOnAccent;
  final Color textSecondary;
  final Color textTertiary;
  final Color borderSubtle;
  final Color focusRing;
  final Color statusInfo;
  final Color statusSuccess;
  final Color statusWarning;

  /// Também disponível como `ColorScheme.error`; repetida aqui para que
  /// componentes leiam todos os estados do mesmo lugar.
  final Color statusDanger;
  final String fontFamilyDisplay;
  final String fontFamilyBody;
  final double radiusButton;
  final double radiusCard;
  final double radiusPill;

  BorderRadius get buttonRadius => BorderRadius.circular(radiusButton);
  BorderRadius get cardRadius => BorderRadius.circular(radiusCard);
  BorderRadius get pillRadius => BorderRadius.circular(radiusPill);

  @override
  KdsTheme copyWith() => this;

  @override
  KdsTheme lerp(ThemeExtension<KdsTheme>? other, double t) {
    if (other is! KdsTheme) return this;
    // Transição real de cores na troca claro/escuro — o salto binário
    // anterior cortava a animação do tema no meio. Raios e famílias
    // tipográficas não interpolam por natureza: seguem o destino.
    Color lerpColor(Color a, Color b) => Color.lerp(a, b, t)!;
    return KdsTheme(
      brandAccent: lerpColor(brandAccent, other.brandAccent),
      brandActionWarm: lerpColor(brandActionWarm, other.brandActionWarm),
      surfaceMuted: lerpColor(surfaceMuted, other.surfaceMuted),
      surfaceInverse: lerpColor(surfaceInverse, other.surfaceInverse),
      textOnAccent: lerpColor(textOnAccent, other.textOnAccent),
      textSecondary: lerpColor(textSecondary, other.textSecondary),
      textTertiary: lerpColor(textTertiary, other.textTertiary),
      borderSubtle: lerpColor(borderSubtle, other.borderSubtle),
      focusRing: lerpColor(focusRing, other.focusRing),
      statusInfo: lerpColor(statusInfo, other.statusInfo),
      statusSuccess: lerpColor(statusSuccess, other.statusSuccess),
      statusWarning: lerpColor(statusWarning, other.statusWarning),
      statusDanger: lerpColor(statusDanger, other.statusDanger),
      fontFamilyDisplay: other.fontFamilyDisplay,
      fontFamilyBody: other.fontFamilyBody,
      radiusButton: other.radiusButton,
      radiusCard: other.radiusCard,
      radiusPill: other.radiusPill,
    );
  }
}

/// Acesso curto aos tokens semânticos do tema ativo.
///
/// ```dart
/// final kds = Kds.of(context);
/// Container(color: kds.surfaceMuted);
/// ```
abstract final class Kds {
  static KdsTheme of(BuildContext context) {
    final theme = Theme.of(context).extension<KdsTheme>();
    assert(
      theme != null,
      'KdsTheme não registrado — monte o ThemeData com kdsBuildTheme.',
    );
    return theme!;
  }

  /// Espaçamento estrutural compartilhado (não varia por ministério).
  static const spacing = KdsSpacingValues;

  /// Movimento estrutural compartilhado.
  static const motion = KdsMotionValues;

  /// Cor de ação/leitura interativa. No tema claro é o azul institucional;
  /// no escuro usa o azul informativo mais claro para manter contraste sobre
  /// superfícies noturnas sem trocar a cor de preenchimento dos botões primários.
  static Color interactiveColor(BuildContext context) {
    final theme = Theme.of(context);
    return theme.brightness == Brightness.dark
        ? of(context).statusInfo
        : theme.colorScheme.primary;
  }

  /// Superfície de componente elevado sobre o canvas. No claro é a própria
  /// superfície de leitura; no escuro usa a tonalidade muted para separar
  /// cartões do fundo sem depender de sombra pesada ou borda forte.
  static Color surfaceRaised(BuildContext context) {
    final theme = Theme.of(context);
    return theme.brightness == Brightness.dark
        ? of(context).surfaceMuted
        : theme.colorScheme.surface;
  }
}

FontWeight _weight(int cssWeight) => switch (cssWeight) {
  >= 700 => FontWeight.bold,
  >= 600 => FontWeight.w600,
  >= 500 => FontWeight.w500,
  _ => FontWeight.normal,
};

/// Os quatro papéis tipográficos do design system, fiéis aos tokens.
///
/// Use-os em vez de ler o [TextTheme] diretamente quando a intenção for
/// um papel do KDS: títulos de rotina, corpo de leitura, rótulos de ação
/// e aberturas institucionais.
final class KdsTypeRoles {
  const KdsTypeRoles({
    required this.display,
    required this.title,
    required this.body,
    required this.label,
  });

  /// Montserrat 47/600 — abertura institucional curta.
  final TextStyle display;

  /// Montserrat 19/600 — nome da rotina, do grupo ou do evento.
  final TextStyle title;

  /// Nunito 15/500 — leitura continuada, valores, datas e mensagens.
  final TextStyle body;

  /// Montserrat 15/600 — rótulos de campo, navegação e verbos de ação.
  final TextStyle label;
}

/// Papéis tipográficos resolvidos para o tema ativo.
KdsTypeRoles kdsTypeRolesOf(BuildContext context) {
  final kds = Kds.of(context);
  final primary = Theme.of(context).colorScheme;
  return KdsTypeRoles(
    display: TextStyle(
      fontFamily: kds.fontFamilyDisplay,
      fontSize: KdsTypographyValues.fontSizeDisplayLg,
      fontWeight: _weight(KdsTypographyValues.fontWeightDisplay),
      height: KdsTypographyValues.lineHeightDisplay,
      color: primary.primary,
    ),
    title: TextStyle(
      fontFamily: kds.fontFamilyDisplay,
      fontSize: KdsTypographyValues.fontSizeTitleMd,
      fontWeight: _weight(KdsTypographyValues.fontWeightTitle),
      height: KdsTypographyValues.lineHeightTitle,
      color: primary.primary,
    ),
    body: TextStyle(
      fontFamily: kds.fontFamilyBody,
      fontSize: KdsTypographyValues.fontSizeBodyMd,
      fontWeight: _weight(KdsTypographyValues.fontWeightBody),
      height: KdsTypographyValues.lineHeightBody,
      color: primary.primary,
    ),
    label: TextStyle(
      fontFamily: kds.fontFamilyDisplay,
      fontSize: KdsTypographyValues.fontSizeLabelMd,
      fontWeight: _weight(KdsTypographyValues.fontWeightLabel),
      color: primary.primary,
    ),
  );
}

/// Monta o [ThemeData] Material 3 de uma instância a partir da configuração
/// semântica. Cores exatas da marca — nunca `ColorScheme.fromSeed`.
///
/// O [TextTheme] é preenchido por inteiro com as famílias da instância para
/// que nenhum componente do framework caia em Roboto; os 4 papéis do design
/// system ficam fiéis nos slots semanticamente correspondentes e em
/// [kdsTypeRolesOf].
ThemeData kdsBuildTheme(KdsThemeConfig config) {
  final kds = KdsTheme(
    brandAccent: config.brandAccent,
    brandActionWarm: config.brandActionWarm,
    surfaceMuted: config.surfaceMuted,
    surfaceInverse: config.surfaceInverse,
    textOnAccent: config.textOnAccent,
    textSecondary: config.textSecondary,
    textTertiary: config.textTertiary,
    borderSubtle: config.borderSubtle,
    focusRing: config.focusRing,
    statusInfo: config.statusInfo,
    statusSuccess: config.statusSuccess,
    statusWarning: config.statusWarning,
    statusDanger: config.statusDanger,
    fontFamilyDisplay: config.fontFamilyDisplay,
    fontFamilyBody: config.fontFamilyBody,
    radiusButton: config.radiusButton,
    radiusCard: config.radiusCard,
    radiusPill: config.radiusPill,
  );

  final displayBase = TextStyle(
    fontFamily: config.fontFamilyDisplay,
    fontWeight: _weight(KdsTypographyValues.fontWeightDisplay),
    color: config.textPrimary,
  );
  final bodyBase = TextStyle(
    fontFamily: config.fontFamilyBody,
    fontWeight: _weight(KdsTypographyValues.fontWeightBody),
    color: config.textPrimary,
    height: KdsTypographyValues.lineHeightBody,
  );
  final labelBase = TextStyle(
    fontFamily: config.fontFamilyDisplay,
    fontWeight: _weight(KdsTypographyValues.fontWeightLabel),
    color: config.textPrimary,
  );

  final textTheme = TextTheme(
    displayLarge: displayBase.copyWith(
      fontSize: KdsTypographyValues.fontSizeDisplayLg,
      height: KdsTypographyValues.lineHeightDisplay,
    ),
    displayMedium: displayBase.copyWith(
      fontSize: KdsTypographyValues.fontSizeDisplayLg,
      height: KdsTypographyValues.lineHeightDisplay,
    ),
    displaySmall: displayBase.copyWith(
      fontSize: KdsTypographyValues.fontSizeDisplayLg,
      height: KdsTypographyValues.lineHeightDisplay,
    ),
    headlineLarge: displayBase.copyWith(
      fontSize: 28,
      height: KdsTypographyValues.lineHeightTitle,
    ),
    headlineMedium: displayBase.copyWith(
      fontSize: 24,
      height: KdsTypographyValues.lineHeightTitle,
    ),
    headlineSmall: displayBase.copyWith(
      fontSize: KdsTypographyValues.fontSizeTitleMd,
      height: KdsTypographyValues.lineHeightTitle,
    ),
    titleLarge: displayBase.copyWith(
      fontSize: KdsTypographyValues.fontSizeTitleMd,
      height: KdsTypographyValues.lineHeightTitle,
    ),
    titleMedium: displayBase.copyWith(
      fontSize: KdsTypographyValues.fontSizeTitleMd,
      height: KdsTypographyValues.lineHeightTitle,
    ),
    titleSmall: displayBase.copyWith(
      fontSize: KdsTypographyValues.fontSizeBodyMd,
      height: KdsTypographyValues.lineHeightTitle,
    ),
    bodyLarge: bodyBase.copyWith(fontSize: KdsTypographyValues.fontSizeBodyMd),
    bodyMedium: bodyBase.copyWith(fontSize: KdsTypographyValues.fontSizeBodyMd),
    bodySmall: bodyBase.copyWith(fontSize: 13, color: config.textSecondary),
    labelLarge: labelBase.copyWith(
      fontSize: KdsTypographyValues.fontSizeLabelMd,
    ),
    labelMedium: labelBase.copyWith(
      fontSize: KdsTypographyValues.fontSizeLabelMd,
    ),
    labelSmall: labelBase.copyWith(fontSize: 12),
  );

  final colorScheme = ColorScheme(
    brightness: ThemeData.estimateBrightnessForColor(config.surfaceCanvas),
    primary: config.brandPrimary,
    onPrimary: config.textInverse,
    primaryContainer: config.brandPrimaryStrong,
    onPrimaryContainer: config.textInverse,
    secondary: config.brandPrimaryStrong,
    onSecondary: config.textInverse,
    secondaryContainer: config.surfaceMuted,
    onSecondaryContainer: config.textPrimary,
    tertiary: config.brandActionWarm,
    onTertiary: config.textOnAccent,
    error: config.statusDanger,
    onError: config.textInverse,
    surface: config.surfaceCanvas,
    onSurface: config.textPrimary,
    surfaceContainerHighest: config.surfaceMuted,
    onSurfaceVariant: config.textSecondary,
    inverseSurface: config.surfaceInverse,
    onInverseSurface: config.textInverse,
    outline: config.textSecondary,
    outlineVariant: config.borderSubtle,
  );

  final buttonShape = WidgetStatePropertyAll(
    RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(config.radiusButton),
    ),
  );

  return ThemeData(
    useMaterial3: true,
    colorScheme: colorScheme,
    textTheme: textTheme,
    extensions: [kds],
    scaffoldBackgroundColor: config.surfaceCanvas,
    appBarTheme: AppBarTheme(
      backgroundColor: config.surfaceInverse,
      foregroundColor: config.textInverse,
      elevation: 0,
      centerTitle: false,
      titleTextStyle: labelBase.copyWith(
        fontSize: KdsTypographyValues.fontSizeTitleMd,
        color: config.textInverse,
      ),
    ),
    cardTheme: CardThemeData(
      color: config.surfaceCanvas,
      // Profundidade proposta pelos tokens (cardProposed): sombra navy difusa
      // substitui a borda hairline — camadas se separam por luz, não por linha.
      elevation: 2,
      shadowColor: config.surfaceInverse.withValues(alpha: 0.16),
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(config.radiusCard),
      ),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: ButtonStyle(
        shape: buttonShape,
        minimumSize: const WidgetStatePropertyAll(Size(48, 48)),
        textStyle: WidgetStatePropertyAll(
          labelBase.copyWith(fontSize: KdsTypographyValues.fontSizeLabelMd),
        ),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: ButtonStyle(
        shape: buttonShape,
        minimumSize: const WidgetStatePropertyAll(Size(48, 48)),
        side: WidgetStatePropertyAll(BorderSide(color: config.brandPrimary)),
        foregroundColor: WidgetStatePropertyAll(config.brandPrimary),
      ),
    ),
    textButtonTheme: TextButtonThemeData(
      style: ButtonStyle(
        shape: buttonShape,
        minimumSize: const WidgetStatePropertyAll(Size(48, 48)),
        foregroundColor: WidgetStatePropertyAll(config.brandPrimary),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: config.surfaceCanvas,
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(config.radiusButton),
        borderSide: BorderSide(color: config.textSecondary),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(config.radiusButton),
        borderSide: BorderSide(color: config.textSecondary),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(config.radiusButton),
        borderSide: BorderSide(color: config.focusRing, width: 2),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(config.radiusButton),
        borderSide: BorderSide(color: config.statusDanger),
      ),
      focusedErrorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(config.radiusButton),
        borderSide: BorderSide(color: config.statusDanger, width: 2),
      ),
      labelStyle: bodyBase.copyWith(color: config.textSecondary),
      errorStyle: bodyBase.copyWith(color: config.statusDanger, fontSize: 13),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: config.surfaceCanvas,
      indicatorColor: config.brandPrimary.withValues(alpha: 0.12),
      labelTextStyle: WidgetStateProperty.resolveWith(
        (states) => labelBase.copyWith(
          fontSize: 12,
          height: 1.2,
          color: states.contains(WidgetState.selected)
              ? config.brandPrimary
              : config.textSecondary,
        ),
      ),
      labelPadding: EdgeInsets.zero,
      iconTheme: WidgetStateProperty.resolveWith(
        (states) => IconThemeData(
          color: states.contains(WidgetState.selected)
              ? config.brandPrimary
              : config.textSecondary,
        ),
      ),
    ),
    dialogTheme: DialogThemeData(
      backgroundColor: config.surfaceCanvas,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(config.radiusCard),
      ),
      titleTextStyle: textTheme.titleLarge,
    ),
    snackBarTheme: SnackBarThemeData(
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(config.radiusButton),
      ),
    ),
    progressIndicatorTheme: ProgressIndicatorThemeData(
      color: config.brandPrimary,
    ),
    dividerTheme: DividerThemeData(
      color: config.borderSubtle,
      thickness: 1,
      space: 1,
    ),
  );
}

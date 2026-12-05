import 'dart:ui';

import '../gen/kds_tokens.g.dart';

/// Configuração visual de uma instância ministerial.
///
/// Reúne tudo o que pode variar entre ministérios: cores semânticas resolvidas,
/// famílias tipográficas e raios de borda. Espaçamento, movimento e escala
/// tipográfica são estruturais do núcleo e vêm dos tokens compartilhados.
///
/// A instância Belém usa os valores gerados pelo pipeline de tokens.
/// Um segundo ministério resolve os mesmos papéis com os próprios primitivos —
/// sem editar nenhum componente do núcleo.
final class KdsThemeConfig {
  const KdsThemeConfig({
    required this.brandPrimary,
    required this.brandPrimaryStrong,
    required this.brandAccent,
    required this.brandActionWarm,
    required this.surfaceCanvas,
    required this.surfaceMuted,
    required this.surfaceInverse,
    required this.textPrimary,
    required this.textSecondary,
    required this.textTertiary,
    required this.textInverse,
    required this.textOnAccent,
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

  final Color brandPrimary;
  final Color brandPrimaryStrong;
  final Color brandAccent;
  final Color brandActionWarm;
  final Color surfaceCanvas;
  final Color surfaceMuted;
  final Color surfaceInverse;
  final Color textPrimary;
  final Color textSecondary;

  /// Hierarquia terciária de leitura (metadados discretos). Cor sólida com
  /// contraste AA validado sobre o canvas — alpha da cor primária nunca deve
  /// ser usado para esse fim, porque derruba o contraste abaixo de 4,5:1.
  final Color textTertiary;
  final Color textInverse;
  final Color textOnAccent;
  final Color borderSubtle;
  final Color focusRing;
  final Color statusInfo;
  final Color statusSuccess;
  final Color statusWarning;
  final Color statusDanger;
  final String fontFamilyDisplay;
  final String fontFamilyBody;
  final double radiusButton;
  final double radiusCard;
  final double radiusPill;
}

/// Tema claro da instância Belém, resolvido dos tokens gerados.
/// Nenhum valor digitado à mão: altere `design-system/themes/*.json`
/// e rode `npm run tokens:generate`.
KdsThemeConfig kdsBelemTheme() => const KdsThemeConfig(
      brandPrimary: Color(KdsColorValues.brandPrimary),
      brandPrimaryStrong: Color(KdsColorValues.brandPrimaryStrong),
      brandAccent: Color(KdsColorValues.brandAccent),
      brandActionWarm: Color(KdsColorValues.brandActionWarm),
      surfaceCanvas: Color(KdsColorValues.surfaceCanvas),
      surfaceMuted: Color(KdsColorValues.surfaceMuted),
      surfaceInverse: Color(KdsColorValues.surfaceInverse),
      textPrimary: Color(KdsColorValues.textPrimary),
      textSecondary: Color(KdsColorValues.textSecondary),
      // 4,54:1 sobre o canvas claro — pendente de entrar no pipeline de
      // tokens; até lá o valor vive aqui com o contraste verificado.
      textTertiary: Color(0xFF767676),
      textInverse: Color(KdsColorValues.textInverse),
      textOnAccent: Color(KdsColorValues.textOnAccent),
      borderSubtle: Color(KdsColorValues.borderSubtle),
      focusRing: Color(KdsColorValues.focusRing),
      statusInfo: Color(KdsColorValues.statusInfo),
      statusSuccess: Color(KdsColorValues.statusSuccess),
      statusWarning: Color(KdsColorValues.statusWarning),
      statusDanger: Color(KdsColorValues.statusDanger),
      fontFamilyDisplay: KdsTypographyValues.fontFamilyDisplay,
      fontFamilyBody: KdsTypographyValues.fontFamilyBody,
      radiusButton: KdsRadiusValues.button,
      radiusCard: KdsRadiusValues.card,
      radiusPill: KdsRadiusValues.pill,
    );

/// Tema escuro da instância Belém, resolvido dos tokens gerados.
///
/// Os papéis mudam de personalidade, não de nome: superfícies noturnas, texto
/// claro e os papéis de leitura-sobre-fundo (info, foco, perigo) em variantes
/// luminosas — o azul institucional dos botões sólidos permanece, porque o
/// contraste do texto branco sobre ele já é válido nos dois temas.
KdsThemeConfig kdsBelemDarkTheme() => const KdsThemeConfig(
      brandPrimary: Color(KdsDarkColorValues.brandPrimary),
      brandPrimaryStrong: Color(KdsDarkColorValues.brandPrimaryStrong),
      brandAccent: Color(KdsDarkColorValues.brandAccent),
      brandActionWarm: Color(KdsDarkColorValues.brandActionWarm),
      surfaceCanvas: Color(KdsDarkColorValues.surfaceCanvas),
      surfaceMuted: Color(KdsDarkColorValues.surfaceMuted),
      surfaceInverse: Color(KdsDarkColorValues.surfaceInverse),
      textPrimary: Color(KdsDarkColorValues.textPrimary),
      textSecondary: Color(KdsDarkColorValues.textSecondary),
      // 5,89:1 sobre o canvas noturno — mesmo pendente do pipeline.
      textTertiary: Color(0xFF8E94A0),
      textInverse: Color(KdsDarkColorValues.textInverse),
      textOnAccent: Color(KdsDarkColorValues.textOnAccent),
      borderSubtle: Color(KdsDarkColorValues.borderSubtle),
      focusRing: Color(KdsDarkColorValues.focusRing),
      statusInfo: Color(KdsDarkColorValues.statusInfo),
      statusSuccess: Color(KdsDarkColorValues.statusSuccess),
      statusWarning: Color(KdsDarkColorValues.statusWarning),
      statusDanger: Color(KdsDarkColorValues.statusDanger),
      fontFamilyDisplay: KdsTypographyValues.fontFamilyDisplay,
      fontFamilyBody: KdsTypographyValues.fontFamilyBody,
      radiusButton: KdsRadiusValues.button,
      radiusCard: KdsRadiusValues.card,
      radiusPill: KdsRadiusValues.pill,
    );

/// Ministério fictício "Videira" — prova do teste de adaptabilidade.
///
/// Os mesmos papéis semânticos resolvidos com primitivos inventados:
/// roxo como ação, verde como destaque, raios mais arredondados e fontes
/// de sistema. Nenhum componente do núcleo muda.
KdsThemeConfig kdsVideiraTheme() => const KdsThemeConfig(
      brandPrimary: Color(0xFF5B2D8E),
      brandPrimaryStrong: Color(0xFF3D1D63),
      brandAccent: Color(0xFF7BC96F),
      brandActionWarm: Color(0xFFD95D39),
      surfaceCanvas: Color(0xFFFFFFFF),
      surfaceMuted: Color(0xFFF7F5FA),
      surfaceInverse: Color(0xFF3D1D63),
      textPrimary: Color(0xFF2B2730),
      textSecondary: Color(0xFF575060),
      textTertiary: Color(0xFF6E6777),
      textInverse: Color(0xFFFFFFFF),
      textOnAccent: Color(0xFF1E2B1A),
      borderSubtle: Color(0xFFD9D4E0),
      focusRing: Color(0xFF5B2D8E),
      statusInfo: Color(0xFF5B2D8E),
      statusSuccess: Color(0xFF2E7D32),
      statusWarning: Color(0xFFF9A825),
      statusDanger: Color(0xFFB3261E),
      fontFamilyDisplay: 'sans-serif',
      fontFamilyBody: 'sans-serif',
      radiusButton: 14.0,
      radiusCard: 18.0,
      radiusPill: 999.0,
    );

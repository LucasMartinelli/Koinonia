import 'dart:ui' show ImageFilter;

import 'package:material_ui/material_ui.dart';

import '../theme/kds_theme.dart';

/// Primitiva de vidro fosco do Koinonia — a assinatura visual das superfícies
/// flutuantes do app. Centraliza a receita para que nenhuma tela improvise
/// blur, alfa ou borda por conta própria:
///
/// - `KdsGlass.inverse`: sobre fotografia/herói escuro — véu claro fino com
///   anel hairline, como o vidro do iOS sobre conteúdo rico.
/// - `KdsGlass` padrão: sobre o conteúdo rolante — tonalidade da superfície
///   do tema com opacidade calculada para manter legibilidade sem esconder
///   completamente o que passa atrás.
///
/// Boas práticas incorporadas: blur é caro — use em poucas superfícies
/// flutuantes por tela (navegação, controles sobre mídia), nunca em listas
/// ou superfícies grandes empilhadas.
class KdsGlass extends StatelessWidget {
  const KdsGlass({
    super.key,
    required this.child,
    this.borderRadius,
    this.inverse = false,
    this.blur = 16,
    this.padding,
  });

  final Widget child;
  final BorderRadius? borderRadius;

  /// Verdadeiro sobre heróis fotográficos e superfícies inversas escuras.
  final bool inverse;

  /// Intensidade do desfoque. 14–20 é a faixa perceptível sem custo excessivo.
  final double blur;
  final EdgeInsetsGeometry? padding;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final dark = Theme.of(context).brightness == Brightness.dark;
    final radius = borderRadius ?? BorderRadius.circular(20);

    final fill = inverse
        ? colors.onInverseSurface.withValues(alpha: 0.15)
        : (dark
              ? kds.surfaceMuted.withValues(alpha: 0.60)
              : colors.surface.withValues(alpha: 0.72));
    final ring = inverse
        ? colors.onInverseSurface.withValues(alpha: 0.26)
        : kds.borderSubtle.withValues(alpha: dark ? 0.7 : 0.5);

    return ClipRRect(
      borderRadius: radius,
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: blur, sigmaY: blur),
        child: Container(
          padding: padding,
          decoration: BoxDecoration(
            color: fill,
            borderRadius: radius,
            border: Border.all(color: ring),
          ),
          child: child,
        ),
      ),
    );
  }
}

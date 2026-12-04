import 'package:material_ui/material_ui.dart';

import '../theme/kds_theme.dart';

/// Capa editorial generativa para conteúdos da vida da igreja.
///
/// Quando uma fotografia institucional existir, ela ocupa a capa e recebe um
/// véu tonal para preservar leitura. Sem imagem, a composição usa gradiente e
/// floração de luz do próprio tema — nunca uma cor fixa ou asset de uma instância.
class KdsEditorialCover extends StatelessWidget {
  const KdsEditorialCover({
    super.key,
    this.child,
    this.image,
    this.variant = 0,
    this.borderRadius,
    this.padding = const EdgeInsets.all(14),
  });

  final Widget? child;
  final ImageProvider? image;

  /// Índice composicional estável. Ele muda o ponto de partida do gradiente,
  /// não a semântica cromática — evita uma fileira de capas idênticas.
  final int variant;
  final BorderRadius? borderRadius;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final inverse = kds.surfaceInverse;
    final angle = (variant % 3) * 0.18;
    final radius = borderRadius ?? BorderRadius.circular(26);

    final first = Color.lerp(inverse, colors.primary, 0.18 + angle)!;
    final second = Color.lerp(inverse, colors.primary, 0.68 - angle / 2)!;
    final third = Color.lerp(inverse, colors.primaryContainer, 0.42)!;

    return ClipRRect(
      borderRadius: radius,
      child: DecoratedBox(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [first, second, third],
          ),
        ),
        child: Stack(
          fit: StackFit.expand,
          children: [
            if (image != null) ...[
              Image(
                image: image!,
                fit: BoxFit.cover,
                filterQuality: FilterQuality.medium,
              ),
              DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [
                      inverse.withValues(alpha: 0.12),
                      inverse.withValues(alpha: 0.34),
                      inverse.withValues(alpha: 0.78),
                    ],
                  ),
                ),
              ),
            ] else ...[
              // Floração de luz suave no lugar das linhas — profundidade sem
              // trama visual competindo com a tipografia da capa.
              Positioned(
                right: -36 - (variant % 3) * 14,
                top: -44,
                child: IgnorePointer(
                  child: Container(
                    width: 150,
                    height: 150,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      gradient: RadialGradient(
                        colors: [
                          colors.onInverseSurface.withValues(alpha: 0.13),
                          colors.onInverseSurface.withValues(alpha: 0),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ],
            if (child != null) Padding(padding: padding, child: child),
          ],
        ),
      ),
    );
  }
}

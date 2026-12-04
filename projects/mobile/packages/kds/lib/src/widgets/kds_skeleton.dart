import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import '../theme/kds_theme.dart';

/// Bloco de carregamento estático. O KDS opta por skeletons sem animação
/// contínua: a mudança de estado é comunicada pelo conteúdo real ao chegar,
/// e nada pulsa na tela de quem prefere movimento reduzido.
class KdsSkeleton extends StatelessWidget {
  const KdsSkeleton({
    super.key,
    this.width = double.infinity,
    this.height = 16,
    this.radius,
    this.borderRadius,
    this.semanticLabel,
  });

  final double width;
  final double height;
  final double? radius;

  /// Compatibilidade semântica com superfícies que pensam em raio de borda
  /// externo. [radius] permanece como forma curta histórica.
  final double? borderRadius;

  /// Rótulo acessível do estado de carregamento. A tela que compõe o skeleton
  /// deve fornecer o texto localizado — o KDS não conhece o idioma do produto.
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    return Semantics(
      label: semanticLabel,
      child: Container(
        width: width,
        height: height,
        decoration: BoxDecoration(
          color: kds.surfaceMuted,
          borderRadius: BorderRadius.circular(
            borderRadius ?? radius ?? height / 2,
          ),
        ),
      ),
    );
  }
}

/// Skeleton composto no formato de um item de agenda: título, data e local.
class KdsAgendaCardSkeleton extends StatelessWidget {
  const KdsAgendaCardSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    return const Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        KdsSkeleton(width: 180, height: 18),
        SizedBox(height: KdsSpacingValues.s2),
        KdsSkeleton(width: 140, height: 14),
        SizedBox(height: KdsSpacingValues.s1),
        KdsSkeleton(width: 110, height: 14),
      ],
    );
  }
}

/// Skeleton com a geometria do hero editorial compacto: painel inseto e
/// barras na mesma posição do conteúdo real — sem layout shift quando a
/// programação chega.
class KdsHeroSkeleton extends StatelessWidget {
  const KdsHeroSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    return SafeArea(
      bottom: false,
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.fromLTRB(18, 14, 16, 40),
        decoration: BoxDecoration(
          color: kds.surfaceMuted,
          borderRadius: const BorderRadius.vertical(
            bottom: Radius.circular(34),
          ),
        ),
        child: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            KdsSkeleton(width: 138, height: 13),
            SizedBox(height: 15),
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      KdsSkeleton(width: 86, height: 10),
                      SizedBox(height: 8),
                      KdsSkeleton(width: 214, height: 31, radius: 9),
                      SizedBox(height: 5),
                      KdsSkeleton(width: 152, height: 31, radius: 9),
                      SizedBox(height: 9),
                      KdsSkeleton(width: 168, height: 13),
                      SizedBox(height: 4),
                      KdsSkeleton(width: 122, height: 13),
                    ],
                  ),
                ),
              ],
            ),
            SizedBox(height: 14),
            KdsSkeleton(width: 116, height: 40, radius: 22),
          ],
        ),
      ),
    );
  }
}

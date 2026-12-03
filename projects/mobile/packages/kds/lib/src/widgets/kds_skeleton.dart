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
    this.semanticLabel,
  });

  final double width;
  final double height;
  final double? radius;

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
          borderRadius: BorderRadius.circular(radius ?? height / 2),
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

/// Skeleton com a geometria do hero imersivo: painel full-bleed de cantos
/// inferiores arredondados e barras na mesma posição do conteúdo real —
/// sem layout shift quando a programação chega.
class KdsHeroSkeleton extends StatelessWidget {
  const KdsHeroSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    return ClipRRect(
      borderRadius: const BorderRadius.vertical(bottom: Radius.circular(36)),
      child: Container(
        width: double.infinity,
        color: kds.surfaceMuted,
        child: const SafeArea(
          bottom: false,
          child: Padding(
            padding: EdgeInsets.fromLTRB(
              KdsSpacingValues.s5,
              KdsSpacingValues.s4,
              KdsSpacingValues.s5,
              KdsSpacingValues.s8,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                KdsSkeleton(width: 120, height: 14),
                SizedBox(height: 56),
                KdsSkeleton(width: 90, height: 11),
                SizedBox(height: KdsSpacingValues.s2),
                KdsSkeleton(width: 260, height: 34, radius: 10),
                SizedBox(height: 6),
                KdsSkeleton(width: 180, height: 34, radius: 10),
                SizedBox(height: KdsSpacingValues.s4),
                KdsSkeleton(width: 110, height: 13),
                SizedBox(height: 6),
                KdsSkeleton(width: 170, height: 14),
                SizedBox(height: KdsSpacingValues.s5),
                KdsSkeleton(width: 128, height: 44, radius: 22),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

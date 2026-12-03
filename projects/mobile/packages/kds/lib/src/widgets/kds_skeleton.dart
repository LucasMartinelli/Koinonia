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
  });

  final double width;
  final double height;
  final double? radius;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    return Semantics(
      label: 'Carregando',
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

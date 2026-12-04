import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import '../theme/kds_theme.dart';

/// Um atalho da grade de links rápidos.
final class KdsQuickLink {
  const KdsQuickLink({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;
}

/// Grade de links rápidos — atalhos de navegação em tiles tonais com ícone.
/// Alvo de toque generoso, resposta de ink, ícone no azul da marca sobre
/// superfície tonal leve.
class KdsQuickLinks extends StatelessWidget {
  const KdsQuickLinks({super.key, required this.links});

  final List<KdsQuickLink> links;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    return Row(
      children: [
        for (var i = 0; i < links.length; i++) ...[
          if (i > 0) const SizedBox(width: KdsSpacingValues.s3),
          Expanded(
            child: Semantics(
              button: true,
              label: links[i].label,
              child: Container(
                decoration: BoxDecoration(
                  color: colors.surface,
                  borderRadius: kds.cardRadius,
                  boxShadow: [
                    BoxShadow(
                      color: kds.surfaceInverse.withValues(alpha: 0.10),
                      blurRadius: 14,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Material(
                  color: Colors.transparent,
                  borderRadius: kds.cardRadius,
                  child: InkWell(
                    onTap: links[i].onTap,
                    borderRadius: kds.cardRadius,
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        vertical: KdsSpacingValues.s3,
                      ),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          ExcludeSemantics(
                            child: Container(
                              width: 44,
                              height: 44,
                              decoration: BoxDecoration(
                                color: Kds.interactiveColor(context)
                                    .withValues(alpha: 0.10),
                                shape: BoxShape.circle,
                              ),
                              child: Icon(
                                links[i].icon,
                                color: Kds.interactiveColor(context),
                                size: 22,
                              ),
                            ),
                          ),
                          const SizedBox(height: KdsSpacingValues.s2),
                          Text(
                            links[i].label,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: Theme.of(context).textTheme.labelSmall,
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ],
    );
  }
}

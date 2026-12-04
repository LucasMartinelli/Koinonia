import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import '../theme/kds_theme.dart';

/// Item de agenda leve — receita do DESIGN.md:
/// bloco de data calmo, título da rotina em Montserrat, data completa e local
/// no corpo. O todo é um único alvo de toque; filhos não são links soltos.
class KdsAgendaCard extends StatelessWidget {
  const KdsAgendaCard({
    super.key,
    required this.title,
    required this.dateLabel,
    required this.dayNumber,
    required this.monthAbbrev,
    this.locationLabel,
    this.trailing,
    this.onTap,
  });

  final String title;

  /// Data completa por extenso, ex.: "sábado, 21 de junho, 19h30".
  final String dateLabel;

  /// Número do dia no bloco de data, ex.: "21".
  final String dayNumber;

  /// Mês abreviado no bloco de data, ex.: "jun".
  final String monthAbbrev;
  final String? locationLabel;

  /// Trailing opcional — normalmente um [KdsStatusBadge].
  final Widget? trailing;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final textTheme = Theme.of(context).textTheme;
    return Card(
      child: InkWell(
        onTap: onTap,
        borderRadius: kds.cardRadius,
        child: Padding(
          padding: const EdgeInsets.all(KdsSpacingValues.s4),
          child: Row(
            children: [
              ExcludeSemantics(
                child: Container(
                  width: 52,
                  padding: const EdgeInsets.symmetric(
                    vertical: KdsSpacingValues.s2,
                  ),
                  decoration: BoxDecoration(
                    color: kds.surfaceMuted,
                    borderRadius: BorderRadius.circular(KdsRadiusValues.button),
                  ),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        dayNumber,
                        style: textTheme.titleLarge?.copyWith(
                          color: Kds.interactiveColor(context),
                        ),
                      ),
                      Text(
                        monthAbbrev,
                        style: textTheme.labelSmall?.copyWith(
                          color: kds.textSecondary,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(width: KdsSpacingValues.s4),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: textTheme.titleMedium?.copyWith(
                        color: Kds.interactiveColor(context),
                      ),
                    ),
                    const SizedBox(height: KdsSpacingValues.s1),
                    Text(dateLabel, style: textTheme.bodyMedium),
                    if (locationLabel != null)
                      Text(
                        locationLabel!,
                        style: textTheme.bodyMedium?.copyWith(
                          color: kds.textSecondary,
                        ),
                      ),
                    if (trailing != null) ...[
                      const SizedBox(height: KdsSpacingValues.s2),
                      trailing!,
                    ],
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

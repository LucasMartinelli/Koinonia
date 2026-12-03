import 'package:go_router/go_router.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../mock/mock_data.dart';
import 'date_format.dart';

/// Item editorial de agenda: a data carrega o ritmo visual e o conteúdo fica
/// fora de um card pesado. Tocar abre detalhe com continuidade espacial.
class AgendaItemCard extends StatelessWidget {
  const AgendaItemCard({super.key, required this.item});

  final AgendaItem item;

  @override
  Widget build(BuildContext context) {
    final kindLabel = switch (item.kind) {
      'culto' => 'Culto',
      'ensaio' => 'Ensaio',
      _ => 'Evento',
    };
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;

    return KdsPressable(
      semanticLabel: item.title,
      onPressed: () => context.push('/evento/${item.id}'),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 15),
        decoration: BoxDecoration(
          border: Border(bottom: BorderSide(color: kds.borderSubtle.withValues(alpha: 0.62))),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Hero(
              tag: 'event-${item.id}',
              child: Container(
                width: 52,
                padding: const EdgeInsets.symmetric(vertical: 9),
                decoration: BoxDecoration(
                  color: item.kind == 'culto' ? colors.primary.withValues(alpha: 0.10) : kds.surfaceMuted,
                  borderRadius: BorderRadius.circular(16),
                ),
                child: Column(
                  children: [
                    Text(
                      formatDayNumber(item.start),
                      style: TextStyle(
                        fontFamily: kds.fontFamilyDisplay,
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                        height: .95,
                        color: colors.primary,
                        fontFeatures: const [FontFeature.tabularFigures()],
                      ),
                    ),
                    Text(
                      formatMonthAbbrev(item.start).toUpperCase(),
                      style: Theme.of(context).textTheme.labelSmall?.copyWith(fontSize: 10, color: kds.textSecondary),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(item.title, style: Theme.of(context).textTheme.titleMedium?.copyWith(height: 1.18, letterSpacing: -0.2)),
                  const SizedBox(height: 4),
                  Text(
                    '${formatTime(item.start)} · ${item.location ?? 'Local a confirmar'}',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(color: kds.textSecondary),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 10),
            Padding(
              padding: const EdgeInsets.only(top: 3),
              child: Text(
                kindLabel,
                style: Theme.of(context).textTheme.labelSmall?.copyWith(color: colors.primary, fontWeight: FontWeight.bold),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

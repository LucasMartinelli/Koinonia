import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../shared/app_icons.dart';
import '../../l10n/app_localizations.dart';
import '../mock/repositories.dart';
import 'agenda_item_card.dart';
import 'staggered_entrance.dart';

final agendaFilterProvider = NotifierProvider<_AgendaFilter, String>(_AgendaFilter.new);

class _AgendaFilter extends Notifier<String> {
  @override
  String build() => 'todos';
  void select(String kind) => state = kind;
}

/// Agenda como índice editorial temporal: título grande, filtros leves e uma
/// lista contínua — clareza de calendário sem aparência de sistema interno.
class AgendaScreen extends ConsumerWidget {
  const AgendaScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final filter = ref.watch(agendaFilterProvider);
    final agenda = ref.watch(agendaProvider);
    final filters = [
      ('todos', l10n.agendaFilterAll),
      ('culto', l10n.agendaFilterServices),
      ('evento', l10n.agendaFilterEvents),
      ('ensaio', l10n.agendaFilterRehearsals),
    ];

    return SafeArea(
      bottom: false,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(KdsSpacingValues.s5, KdsSpacingValues.s5, KdsSpacingValues.s5, KdsSpacingValues.s4),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(l10n.agendaTitle, style: kdsTypeRolesOf(context).display.copyWith(fontSize: 42, height: 1, letterSpacing: -1.2)),
                const SizedBox(height: 6),
                Text('A programação da sua comunidade', style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: Kds.of(context).textSecondary)),
              ],
            ),
          ),
          SizedBox(
            height: 48,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: KdsSpacingValues.s5),
              children: [
                for (final (kind, label) in filters)
                  Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: KdsChoicePill(
                      label: label,
                      selected: filter == kind,
                      onTap: () => ref.read(agendaFilterProvider.notifier).select(kind),
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 8),
          Expanded(
            child: agenda.when(
              loading: () => ListView(
                padding: const EdgeInsets.all(KdsSpacingValues.s5),
                children: const [
                  KdsAgendaCardSkeleton(),
                  SizedBox(height: KdsSpacingValues.s4),
                  KdsAgendaCardSkeleton(),
                ],
              ),
              error: (_, _) => const KdsEmptyState(
                title: 'Agenda indisponível',
                message: 'Não foi possível carregar a programação agora. Verifique sua conexão e tente novamente.',
                icon: AppIcons.calendarX,
              ),
              data: (items) {
                final filtered = filter == 'todos' ? items : items.where((i) => i.kind == filter).toList();
                if (filtered.isEmpty) {
                  return KdsEmptyState(
                    title: 'Nada por aqui',
                    message: l10n.agendaEmpty,
                    icon: AppIcons.calendarBlank,
                    actionLabel: filter == 'todos' ? null : l10n.agendaClearFilters,
                    onAction: filter == 'todos' ? null : () => ref.read(agendaFilterProvider.notifier).select('todos'),
                  );
                }
                return ListView.builder(
                  padding: const EdgeInsets.fromLTRB(KdsSpacingValues.s5, 0, KdsSpacingValues.s5, 112),
                  itemCount: filtered.length,
                  itemBuilder: (context, index) => StaggeredEntrance(index: index, child: AgendaItemCard(item: filtered[index])),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

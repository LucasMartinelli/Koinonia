import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../shared/app_icons.dart';
import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/repositories.dart';
import 'agenda_item_card.dart';
import 'staggered_entrance.dart';

final agendaFilterProvider = NotifierProvider<_AgendaFilter, String>(
  _AgendaFilter.new,
);

class _AgendaFilter extends Notifier<String> {
  @override
  String build() => 'todos';
  void select(String kind) => state = kind;
}

final agendaUnitFilterProvider = NotifierProvider<_AgendaUnitFilter, String>(
  _AgendaUnitFilter.new,
);

class _AgendaUnitFilter extends Notifier<String> {
  @override
  String build() => 'todas';
  void select(String unitId) => state = unitId;
}

/// Agenda como índice editorial temporal: tipo, unidade e continuidade — a
/// descoberta já ensaia bairro/setor sem virar uma tabela administrativa.
class AgendaScreen extends ConsumerWidget {
  const AgendaScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final filter = ref.watch(agendaFilterProvider);
    final unitFilter = ref.watch(agendaUnitFilterProvider);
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
            padding: const EdgeInsets.fromLTRB(
              KdsSpacingValues.s5,
              KdsSpacingValues.s5,
              KdsSpacingValues.s5,
              KdsSpacingValues.s4,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  l10n.agendaTitle,
                  style: kdsTypeRolesOf(context).display.copyWith(
                    fontSize: KdsTypographyValues.fontSizeDisplayMd,
                    height: 1.05,
                    letterSpacing: -0.9,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  l10n.agendaSubtitle,
                  style: Theme.of(context).textTheme.bodyMedium
                      ?.copyWith(color: Kds.of(context).textSecondary),
                ),
              ],
            ),
          ),
          SizedBox(
            height: 46,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(
                horizontal: KdsSpacingValues.s5,
              ),
              children: [
                for (final (kind, label) in filters)
                  Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: KdsChoicePill(
                      label: label,
                      selected: filter == kind,
                      onTap: () =>
                          ref.read(agendaFilterProvider.notifier).select(kind),
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 6),
          SizedBox(
            height: 46,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(
                horizontal: KdsSpacingValues.s5,
              ),
              children: [
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: KdsChoicePill(
                    label: l10n.agendaFilterAll,
                    selected: unitFilter == 'todas',
                    onTap: () => ref
                        .read(agendaUnitFilterProvider.notifier)
                        .select('todas'),
                  ),
                ),
                for (final unit in mockUnits)
                  Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: KdsChoicePill(
                      label: unit.neighborhood ?? unit.name,
                      selected: unitFilter == unit.id,
                      onTap: () => ref
                          .read(agendaUnitFilterProvider.notifier)
                          .select(unit.id),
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
              error: (_, _) => KdsEmptyState(
                title: l10n.agendaUnavailableTitle,
                message: l10n.agendaUnavailableMessage,
                icon: AppIcons.calendarX,
              ),
              data: (items) {
                final byKind = filter == 'todos'
                    ? items
                    : items.where((i) => i.kind == filter).toList();
                final filtered = unitFilter == 'todas'
                    ? byKind
                    : byKind
                          .where(
                            (i) =>
                                i.locationUnitId == unitFilter ||
                                i.organizerUnitId == unitFilter,
                          )
                          .toList();
                final hasFilters = filter != 'todos' || unitFilter != 'todas';
                if (filtered.isEmpty) {
                  return KdsEmptyState(
                    title: l10n.agendaEmptyTitle,
                    message: l10n.agendaEmpty,
                    icon: AppIcons.calendarBlank,
                    actionLabel: hasFilters ? l10n.agendaClearFilters : null,
                    onAction: hasFilters
                        ? () {
                            ref
                                .read(agendaFilterProvider.notifier)
                                .select('todos');
                            ref
                                .read(agendaUnitFilterProvider.notifier)
                                .select('todas');
                          }
                        : null,
                  );
                }
                return ListView.builder(
                  padding: const EdgeInsets.fromLTRB(
                    KdsSpacingValues.s5,
                    0,
                    KdsSpacingValues.s5,
                    112,
                  ),
                  itemCount: filtered.length,
                  itemBuilder: (context, index) => StaggeredEntrance(
                    index: index,
                    child: AgendaItemCard(item: filtered[index]),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

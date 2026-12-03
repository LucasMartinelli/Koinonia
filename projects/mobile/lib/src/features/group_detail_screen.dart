import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/repositories.dart';
import '../shared/app_icons.dart';
import 'agenda_item_card.dart';

/// Detalhe de grupo/ministério: unidade, departamento, liderança e agenda
/// relacionada. É uma superfície de participação — não um cadastro de secretaria.
class GroupDetailScreen extends ConsumerWidget {
  const GroupDetailScreen({super.key, required this.groupId});

  final String groupId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final groups = ref.watch(myGroupsProvider);
    final agenda = ref.watch(agendaProvider);

    return Scaffold(
      body: groups.when(
        loading: () => const SafeArea(
          child: Padding(
            padding: EdgeInsets.all(KdsSpacingValues.s5),
            child: KdsAgendaCardSkeleton(),
          ),
        ),
        error: (_, _) => KdsEmptyState(
          title: l10n.groupsUnavailableTitle,
          message: l10n.groupsUnavailableMessage,
          icon: AppIcons.usersThree,
        ),
        data: (items) {
          final group = items.where((item) => item.id == groupId).firstOrNull;
          if (group == null) {
            return KdsEmptyState(
              title: l10n.groupNotFoundTitle,
              message: l10n.groupNotFoundMessage,
              icon: AppIcons.usersThree,
              actionLabel: l10n.commonBack,
              onAction: () =>
                  context.canPop() ? context.pop() : context.go('/grupos'),
            );
          }
          return CustomScrollView(
            slivers: [
              SliverToBoxAdapter(
                child: Stack(
                  children: [
                    KdsHero(
                      greeting: l10n.groupDetailTitle,
                      eyebrow: group.department.toUpperCase(),
                      title: group.name,
                      supportLine:
                          '${group.unitName} · ${l10n.groupPeopleCount(group.memberCount)}',
                      monumentalNumber: group.name.characters.first
                          .toUpperCase(),
                      monumentalLabel: group.coordinationScope,
                      topClearance: KdsSpacingValues.s8,
                    ),
                    Positioned(
                      top: 0,
                      left: 0,
                      child: SafeArea(
                        child: Padding(
                          padding: const EdgeInsets.only(
                            left: KdsSpacingValues.s3,
                            top: KdsSpacingValues.s2,
                          ),
                          child: KdsBackButton(
                            inverse: true,
                            semanticLabel: l10n.commonBack,
                            onPressed: () => context.canPop()
                                ? context.pop()
                                : context.go('/grupos'),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 24, 20, 112),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _MetadataGrid(group: group),
                      if (group.nextActivity != null) ...[
                        KdsSectionHeader(
                          title: l10n.groupNextActivity,
                          padding: const EdgeInsets.only(top: 26, bottom: 10),
                        ),
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(18),
                          decoration: BoxDecoration(
                            color: Kds.of(context).surfaceMuted,
                            borderRadius: BorderRadius.circular(22),
                          ),
                          child: Text(
                            group.nextActivity!,
                            style: Theme.of(context).textTheme.bodyLarge,
                          ),
                        ),
                      ],
                      KdsSectionHeader(
                        title: l10n.groupRelatedAgenda,
                        padding: const EdgeInsets.only(top: 26, bottom: 8),
                      ),
                      agenda.when(
                        loading: () => const KdsAgendaCardSkeleton(),
                        error: (_, _) => const SizedBox.shrink(),
                        data: (events) {
                          final related = events
                              .where((event) => event.groupId == group.id)
                              .toList();
                          final fallback = related.isNotEmpty
                              ? related
                              : events
                                    .where(
                                      (event) =>
                                          event.organizerUnitId == group.unitId,
                                    )
                                    .take(3)
                                    .toList();
                          if (fallback.isEmpty) {
                            return Text(
                              l10n.agendaEmpty,
                              style: Theme.of(context).textTheme.bodyMedium
                                  ?.copyWith(
                                    color: Kds.of(context).textSecondary,
                                  ),
                            );
                          }
                          return Column(
                            children: [
                              for (final event in fallback)
                                AgendaItemCard(item: event),
                            ],
                          );
                        },
                      ),
                    ],
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _MetadataGrid extends StatelessWidget {
  const _MetadataGrid({required this.group});

  final Group group;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    Widget item(String label, String value) => Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: kds.surfaceMuted.withValues(alpha: 0.66),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label.toUpperCase(),
            style: Theme.of(context).textTheme.labelSmall
                ?.copyWith(color: kds.textSecondary, letterSpacing: 1.0),
          ),
          const SizedBox(height: 6),
          Text(value, style: Theme.of(context).textTheme.titleSmall),
        ],
      ),
    );

    return Column(
      children: [
        Row(
          children: [
            Expanded(child: item(l10n.groupUnit, group.unitName)),
            const SizedBox(width: 10),
            Expanded(child: item(l10n.groupDepartment, group.department)),
          ],
        ),
        const SizedBox(height: 10),
        Row(
          children: [
            Expanded(child: item(l10n.groupLeader, group.leaderName ?? '—')),
            const SizedBox(width: 10),
            Expanded(
              child: item(
                l10n.groupsTitle,
                l10n.groupPeopleCount(group.memberCount),
              ),
            ),
          ],
        ),
      ],
    );
  }
}

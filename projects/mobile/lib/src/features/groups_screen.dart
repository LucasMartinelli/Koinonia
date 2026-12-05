import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:heroine/heroine.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/repositories.dart';
import '../shared/app_icons.dart';
import '../shared/error_copy.dart';
import 'date_format.dart';
import 'group_activity.dart';
import 'group_visual.dart';
import 'staggered_entrance.dart';

/// Grupos como lugares de pertencimento: uma capa contextual para o grupo que
/// pede atenção agora e um índice editorial compacto para todo o restante.
/// A hierarquia eclesiástica aparece como agrupamento por unidade — sem fichas,
/// avatares de iniciais ou cartões repetitivos.
class GroupsScreen extends ConsumerWidget {
  const GroupsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final groups = ref.watch(myGroupsProvider);
    final agenda = ref.watch(agendaProvider);
    final scales = ref.watch(myScalesProvider);
    final session = ref.watch(sessionProvider);

    return SafeArea(
      bottom: false,
      child: groups.when(
        loading: () => ListView(
          padding: const EdgeInsets.all(KdsSpacingValues.s5),
          children: const [
            KdsSkeleton(height: 158, radius: 14),
            SizedBox(height: 18),
            KdsSkeleton(height: 66, radius: 10),
            SizedBox(height: 8),
            KdsSkeleton(height: 66, radius: 10),
          ],
        ),
        error: (error, _) => KdsEmptyState(
          title: l10n.groupsUnavailableTitle,
          message: errorMessageFor(l10n, error, l10n.groupsUnavailableMessage),
          icon: AppIcons.usersThree,
          actionLabel: l10n.commonRetry,
          onAction: () => ref.invalidate(myGroupsProvider),
        ),
        data: (items) {
          if (items.isEmpty) {
            return KdsEmptyState(
              title: l10n.groupsEmptyTitle,
              message: l10n.groupsEmptyMessage,
              icon: AppIcons.usersThree,
            );
          }

          final events = agenda.asData?.value ?? const <AgendaItem>[];
          final scaleItems = scales.asData?.value ?? const <ScaleAssignment>[];
          final activities = resolveGroupActivities(
            events: events,
            groups: items,
            scales: scaleItems,
          );
          final featured = _chooseFeaturedGroup(items, activities);
          final sections = _groupSections(
            items.where((group) => group.id != featured.id).toList(),
            primaryUnitId: session.primaryUnitId,
          );

          return LayoutBuilder(
            builder: (context, constraints) {
              final width = constraints.maxWidth;
              final horizontal = width > 720
                  ? (width - 660) / 2
                  : width < 360
                  ? 16.0
                  : 20.0;
              return ListView(
                key: const PageStorageKey('groups-screen-list'),
                padding: EdgeInsets.fromLTRB(
                  horizontal,
                  12,
                  horizontal,
                  124 + MediaQuery.paddingOf(context).bottom,
                ),
                children: [
                  _GroupsHeader(count: items.length),
                  const SizedBox(height: 10),
                  StaggeredEntrance(
                    index: 0,
                    child: _FeaturedGroupCard(
                      group: featured,
                      next: _nextForGroup(featured, activities),
                    ),
                  ),
                  for (
                    var sectionIndex = 0;
                    sectionIndex < sections.length;
                    sectionIndex++
                  )
                    StaggeredEntrance(
                      index: sectionIndex + 1,
                      child: _GroupUnitSection(
                        unit: sections[sectionIndex].unit,
                        groups: sections[sectionIndex].groups,
                        first: sectionIndex == 0,
                      ),
                    ),
                  StaggeredEntrance(
                    index: sections.length + 1,
                    child: _GroupUpcoming(
                      agenda: agenda,
                      scales: scales,
                      groups: items,
                    ),
                  ),
                ],
              );
            },
          );
        },
      ),
    );
  }

  Group _chooseFeaturedGroup(
    List<Group> groups,
    List<GroupActivityEntry> activities,
  ) {
    var best = groups.first;
    var bestScore = -1;
    final now = DateTime.now();
    for (final group in groups) {
      final next = _nextForGroup(group, activities);
      var score = 0;
      if (group.role != null) score += 2;
      if (group.coordinationScope == 'local') score += 1;
      if (next != null) {
        final days = groupActivityDateOnly(next.event.start)
            .difference(groupActivityDateOnly(now))
            .inDays;
        if (days <= 3) score += 4;
        if (days <= 7) score += 2;
        if (next.hasResponsibility) score += 2;
      }
      if (score > bestScore) {
        best = group;
        bestScore = score;
      }
    }
    return best;
  }

  GroupActivityEntry? _nextForGroup(
    Group group,
    List<GroupActivityEntry> activities,
  ) => activities.where((entry) => entry.group.id == group.id).firstOrNull;

  List<_GroupSectionData> _groupSections(
    List<Group> groups, {
    required String primaryUnitId,
  }) {
    final byUnit = <String, List<Group>>{};
    for (final group in groups) {
      byUnit.putIfAbsent(group.unitId, () => []).add(group);
    }
    int unitOrder(String unitId) {
      if (unitId == primaryUnitId) return 0;
      return switch (mockUnitById(unitId).type) {
        'Igreja' => 1,
        'Ponto de Pregação' => 2,
        'Sede Setorial' => 3,
        'Sede do Ministério' => 4,
        _ => 5,
      };
    }

    final unitIds = byUnit.keys.toList()
      ..sort((a, b) => unitOrder(a).compareTo(unitOrder(b)));
    return [
      for (final unitId in unitIds)
        _GroupSectionData(unit: mockUnitById(unitId), groups: byUnit[unitId]!),
    ];
  }
}

class _GroupSectionData {
  const _GroupSectionData({required this.unit, required this.groups});
  final ChurchUnit unit;
  final List<Group> groups;
}

class _GroupsHeader extends StatelessWidget {
  const _GroupsHeader({required this.count});

  final int count;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    return Row(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        Expanded(
          child: Semantics(
            header: true,
            child: Text(
              l10n.groupsTitle,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                fontSize: 29,
                height: 1.02,
                letterSpacing: -0.8,
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
        ),
        Padding(
          padding: const EdgeInsets.only(bottom: 3),
          child: Text(
            l10n.groupsCount(count),
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
              color: kds.textSecondary,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
      ],
    );
  }
}

class _FeaturedGroupCard extends StatelessWidget {
  const _FeaturedGroupCard({required this.group, this.next});

  final Group group;
  final GroupActivityEntry? next;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final inverse = colors.onInverseSurface;
    final image = groupCoverImage(group);
    final radius = BorderRadius.circular(14);
    final nextLabel = next == null
        ? group.department
        : '${groupActivityDateLabel(l10n, next!.event.start)} · ${formatTime(next!.event.start)}';
    final roleLine = group.role == null
        ? group.department
        : l10n.groupYourRole(group.role!);
    final leaderLine = group.leaderName == null
        ? group.unitName
        : '${l10n.groupLedBy(group.leaderName!)} · ${group.unitName}';

    return KdsPressable(
      semanticLabel: '${group.name}, $roleLine, $leaderLine, ${l10n.groupOpen}',
      focusBorderRadius: radius,
      onPressed: () => context.push('/grupo/${group.id}'),
      child: ClipRRect(
        borderRadius: radius,
        child: Container(
          decoration: BoxDecoration(color: kds.surfaceInverse),
          child: Stack(
            children: [
              Positioned.fill(
                child: Heroine(
                  tag: groupHeroTag(group),
                  motion: KdsMotion.springSnappy,
                  child: GroupCoverArt(
                    group: group,
                    image: image,
                    variant: group.id.hashCode.abs() % 4,
                  ),
                ),
              ),
              Positioned.fill(
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                      stops: const [0, 0.42, 1],
                      colors: [
                        kds.surfaceInverse.withValues(alpha: 0.18),
                        kds.surfaceInverse.withValues(alpha: 0.32),
                        kds.surfaceInverse.withValues(alpha: 0.86),
                      ],
                    ),
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 13, 12, 15),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 7,
                          height: 7,
                          margin: const EdgeInsets.only(right: 7),
                          decoration: BoxDecoration(
                            color: kds.brandAccent,
                            borderRadius: BorderRadius.circular(2),
                          ),
                        ),
                        Expanded(
                          child: Text(
                            nextLabel,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: Theme.of(context).textTheme.labelSmall
                                ?.copyWith(
                                  color: inverse.withValues(alpha: 0.86),
                                  fontWeight: FontWeight.w800,
                                  fontSize: 12,
                                ),
                          ),
                        ),
                        Container(
                          width: 34,
                          height: 34,
                          decoration: BoxDecoration(
                            color: inverse.withValues(alpha: 0.14),
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(
                              color: inverse.withValues(alpha: 0.18),
                            ),
                          ),
                          child: Icon(
                            AppIcons.arrowUpRight,
                            size: 16,
                            color: inverse,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 30),
                    Text(
                      group.name,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: kdsTypeRolesOf(context).display.copyWith(
                        fontSize: 30,
                        height: 1,
                        letterSpacing: -0.85,
                        fontWeight: FontWeight.bold,
                        color: inverse,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      roleLine,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.labelMedium?.copyWith(
                        color: inverse,
                        fontWeight: FontWeight.w800,
                        fontSize: 12.5,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      leaderLine,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: inverse.withValues(alpha: 0.76),
                        height: 1.2,
                      ),
                    ),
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

class _GroupUnitSection extends StatelessWidget {
  const _GroupUnitSection({
    required this.unit,
    required this.groups,
    required this.first,
  });

  final ChurchUnit unit;
  final List<Group> groups;
  final bool first;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    return Padding(
      padding: EdgeInsets.only(top: first ? 20 : 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Semantics(
            header: true,
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Flexible(
                  child: Text(
                    unit.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.titleSmall?.copyWith(
                      fontFamily: kds.fontFamilyDisplay,
                      fontWeight: FontWeight.bold,
                      letterSpacing: -0.2,
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Padding(
                  padding: const EdgeInsets.only(bottom: 1),
                  child: Text(
                    unit.type,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.bodySmall
                        ?.copyWith(color: kds.textSecondary, fontSize: 12),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 4),
          for (var index = 0; index < groups.length; index++) ...[
            if (index > 0)
              Divider(
                height: 1,
                thickness: 1,
                indent: 58,
                color: kds.borderSubtle.withValues(alpha: 0.48),
              ),
            _GroupIndexRow(group: groups[index]),
          ],
        ],
      ),
    );
  }
}

class _GroupIndexRow extends StatelessWidget {
  const _GroupIndexRow({required this.group});

  final Group group;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final image = groupCoverImage(group);
    final roleLine = group.role == null
        ? null
        : l10n.groupYourRole(group.role!);
    final supportLine = group.role == null && group.leaderName != null
        ? l10n.groupLedBy(group.leaderName!)
        : null;
    final semantic = [
      group.name,
      l10n.groupPeopleCount(group.memberCount),
      group.department,
      ?roleLine,
      ?supportLine,
    ].join(', ');

    return KdsPressable(
      semanticLabel: '$semantic, ${l10n.groupOpen}',
      focusBorderRadius: BorderRadius.circular(10),
      onPressed: () => context.push('/grupo/${group.id}'),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 9),
        child: Row(
          children: [
            Heroine(
              tag: groupHeroTag(group),
              motion: KdsMotion.springSnappy,
              child: SizedBox(
                width: 44,
                height: 52,
                child: GroupCoverArt(
                  group: group,
                  image: image,
                  compact: true,
                  variant: group.id.hashCode.abs() % 4,
                  borderRadius: BorderRadius.circular(10),
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    group.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontSize: 17,
                      height: 1.12,
                      letterSpacing: -0.22,
                    ),
                  ),
                  const SizedBox(height: 3),
                  Text(
                    '${l10n.groupPeopleCount(group.memberCount)} · ${group.department}',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.bodySmall
                        ?.copyWith(color: kds.textSecondary, height: 1.2),
                  ),
                  if (roleLine != null || supportLine != null) ...[
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        if (roleLine != null)
                          Container(
                            width: 5,
                            height: 5,
                            margin: const EdgeInsets.only(right: 6),
                            decoration: BoxDecoration(
                              color: kds.brandAccent,
                              borderRadius: BorderRadius.circular(2),
                            ),
                          ),
                        Expanded(
                          child: Text(
                            roleLine ?? supportLine!,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: Theme.of(context).textTheme.labelSmall
                                ?.copyWith(
                                  color: roleLine != null
                                      ? Theme.of(context).colorScheme.onSurface
                                      : kds.textSecondary,
                                  fontWeight: roleLine != null
                                      ? FontWeight.w800
                                      : FontWeight.w600,
                                  fontSize: 12,
                                ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
            const SizedBox(width: 8),
            Icon(
              AppIcons.caretRight,
              size: 16,
              color: kds.textSecondary.withValues(alpha: 0.78),
            ),
          ],
        ),
      ),
    );
  }
}

class _GroupUpcoming extends ConsumerWidget {
  const _GroupUpcoming({
    required this.agenda,
    required this.scales,
    required this.groups,
  });

  final AsyncValue<List<AgendaItem>> agenda;
  final AsyncValue<List<ScaleAssignment>> scales;
  final List<Group> groups;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        KdsSectionHeader(
          title: l10n.groupsUpcomingTitle,
          padding: const EdgeInsets.only(top: 22, bottom: 2),
        ),
        agenda.when(
          loading: () => const Padding(
            padding: EdgeInsets.symmetric(vertical: 8),
            child: KdsSkeleton(height: 66, radius: 10),
          ),
          error: (error, _) => Padding(
            padding: const EdgeInsets.only(top: 8),
            child: KdsNotice(
              flavor: KdsNoticeFlavor.danger,
              message: errorMessageFor(
                l10n,
                error,
                l10n.groupsActivityUnavailable,
              ),
              actionLabel: l10n.commonRetry,
              onAction: () => ref.invalidate(agendaProvider),
            ),
          ),
          data: (events) {
            final entries = resolveGroupActivities(
              events: events,
              groups: groups,
              scales: scales.asData?.value ?? const <ScaleAssignment>[],
            ).take(3).toList(growable: false);
            if (entries.isEmpty) {
              return Padding(
                padding: const EdgeInsets.only(top: 8),
                child: Text(
                  l10n.groupsUpcomingEmpty,
                  style: Theme.of(context).textTheme.bodyMedium
                      ?.copyWith(color: kds.textSecondary),
                ),
              );
            }
            final units = entries
                .map(
                  (entry) =>
                      entry.event.locationUnitId ?? entry.event.organizerUnitId,
                )
                .toSet();
            final showUnit = units.length > 1;
            return Column(
              children: [
                for (var index = 0; index < entries.length; index++) ...[
                  if (index > 0)
                    Divider(
                      height: 1,
                      thickness: 1,
                      indent: 54,
                      color: kds.borderSubtle.withValues(alpha: 0.48),
                    ),
                  GroupActivityRow(
                    entry: entries[index],
                    dense: true,
                    showUnit: showUnit,
                  ),
                ],
              ],
            );
          },
        ),
      ],
    );
  }
}

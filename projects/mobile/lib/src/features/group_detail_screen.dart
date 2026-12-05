import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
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

/// Página de um grupo como espaço de pertencimento: capa viva e colapsável,
/// liderança humana, participação pessoal e agenda temporal — sem ficha cadastral.
class GroupDetailScreen extends ConsumerWidget {
  const GroupDetailScreen({super.key, required this.groupId});

  final String groupId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final groups = ref.watch(myGroupsProvider);
    final agenda = ref.watch(agendaProvider);
    final scales = ref.watch(myScalesProvider);

    return Scaffold(
      body: groups.when(
        loading: () => const SafeArea(
          child: Padding(
            padding: EdgeInsets.all(KdsSpacingValues.s5),
            child: KdsSkeleton(height: 220, radius: 14),
          ),
        ),
        error: (error, _) => KdsEmptyState(
          title: l10n.groupsUnavailableTitle,
          message: errorMessageFor(l10n, error, l10n.groupsUnavailableMessage),
          icon: AppIcons.usersThree,
          actionLabel: l10n.commonRetry,
          onAction: () => ref.invalidate(myGroupsProvider),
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

          final entries = resolveGroupActivities(
            events: agenda.asData?.value ?? const <AgendaItem>[],
            groups: items,
            scales: scales.asData?.value ?? const <ScaleAssignment>[],
            groupId: group.id,
          );
          final next = entries.firstOrNull;
          final later = next == null
              ? entries
              : entries
                    .where((entry) => entry.event.id != next.event.id)
                    .toList(growable: false);
          final topPadding = MediaQuery.paddingOf(context).top;

          return CustomScrollView(
            key: PageStorageKey('group-detail-$groupId'),
            slivers: [
              SliverPersistentHeader(
                pinned: true,
                delegate: _GroupHeaderDelegate(
                  group: group,
                  topPadding: topPadding,
                  onBack: () =>
                      context.canPop() ? context.pop() : context.go('/grupos'),
                ),
              ),
              SliverToBoxAdapter(
                child: Center(
                  child: ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 680),
                    child: Padding(
                      padding: EdgeInsets.fromLTRB(
                        20,
                        18,
                        20,
                        96 + MediaQuery.paddingOf(context).bottom,
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          _GroupPresence(group: group),
                          if (agenda.isLoading || scales.isLoading) ...[
                            KdsSectionHeader(
                              title: l10n.groupNextActivity,
                              padding: const EdgeInsets.only(
                                top: 24,
                                bottom: 8,
                              ),
                            ),
                            const KdsSkeleton(height: 104, radius: 12),
                          ] else if (agenda.hasError || scales.hasError) ...[
                            KdsSectionHeader(
                              title: l10n.groupNextActivity,
                              padding: const EdgeInsets.only(
                                top: 24,
                                bottom: 8,
                              ),
                            ),
                            KdsNotice(
                              flavor: KdsNoticeFlavor.danger,
                              message: errorMessageFor(
                                l10n,
                                agenda.error ?? scales.error,
                                l10n.groupsActivityUnavailable,
                              ),
                              actionLabel: l10n.commonRetry,
                              onAction: () {
                                ref.invalidate(agendaProvider);
                                ref.invalidate(myScalesProvider);
                              },
                            ),
                          ] else if (next != null) ...[
                            KdsSectionHeader(
                              title: l10n.groupNextActivity,
                              padding: const EdgeInsets.only(
                                top: 24,
                                bottom: 8,
                              ),
                            ),
                            _NextActivityPanel(entry: next),
                          ] else if (group.nextActivity != null) ...[
                            KdsSectionHeader(
                              title: l10n.groupNextActivity,
                              padding: const EdgeInsets.only(
                                top: 24,
                                bottom: 8,
                              ),
                            ),
                            _NextActivityNote(text: group.nextActivity!),
                          ],
                          if (!agenda.isLoading &&
                              !scales.isLoading &&
                              !agenda.hasError &&
                              !scales.hasError)
                            _GroupAgendaTimeline(
                              entries: later,
                              group: group,
                              hasHighlightedActivity:
                                  next != null || group.nextActivity != null,
                            ),
                        ],
                      ),
                    ),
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

class _GroupHeaderDelegate extends SliverPersistentHeaderDelegate {
  _GroupHeaderDelegate({
    required this.group,
    required this.topPadding,
    required this.onBack,
  });

  final Group group;
  final double topPadding;
  final VoidCallback onBack;

  @override
  double get minExtent => topPadding + 58;

  @override
  double get maxExtent => topPadding + 222;

  @override
  Widget build(
    BuildContext context,
    double shrinkOffset,
    bool overlapsContent,
  ) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final inverse = colors.onInverseSurface;
    final currentHeight = (maxExtent - shrinkOffset).clamp(
      minExtent,
      maxExtent,
    );
    final progress = maxExtent == minExtent
        ? 1.0
        : (shrinkOffset / (maxExtent - minExtent)).clamp(0.0, 1.0);
    final expansion = 1 - progress;
    final expandedOpacity = (1 - progress * 1.8).clamp(0.0, 1.0);
    final collapsedOpacity = (progress / 0.7).clamp(0.0, 1.0);
    final image = groupCoverImage(group);
    final backForeground = Color.lerp(inverse, colors.onSurface, progress)!;
    final backFill = Color.lerp(
      inverse.withValues(alpha: 0.16),
      kds.surfaceMuted.withValues(alpha: 0.92),
      progress,
    )!;
    final backBorder = Color.lerp(
      inverse.withValues(alpha: 0.18),
      kds.borderSubtle.withValues(alpha: 0.68),
      progress,
    )!;
    return SizedBox(
      height: currentHeight,
      child: ClipRect(
        child: Stack(
          fit: StackFit.expand,
          children: [
            ColoredBox(color: colors.surface),
            Heroine(
              tag: groupHeroTag(group),
              motion: KdsMotion.springSnappy,
              child: GroupCoverArt(
                group: group,
                image: image,
                variant: group.id.hashCode.abs() % 4,
              ),
            ),
            // A fotografia sai de cena conforme a barra colapsa; a identidade
            // permanece no título pinado em vez de virar uma faixa azul fixa.
            Positioned.fill(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: colors.surface.withValues(alpha: progress),
                ),
              ),
            ),
            Positioned.fill(
              child: Opacity(
                opacity: expandedOpacity,
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                      stops: const [0, 0.34, 1],
                      colors: [
                        kds.surfaceInverse.withValues(alpha: 0.16),
                        kds.surfaceInverse.withValues(alpha: 0.18),
                        kds.surfaceInverse.withValues(alpha: 0.84),
                      ],
                    ),
                  ),
                ),
              ),
            ),
            Positioned(
              top: topPadding + 7,
              left: 8,
              child: _HeaderBackButton(
                semanticLabel: l10n.commonBack,
                foreground: backForeground,
                fill: backFill,
                border: backBorder,
                onPressed: onBack,
              ),
            ),
            Positioned(
              top: topPadding + 16,
              left: 64,
              right: 16,
              child: Opacity(
                opacity: collapsedOpacity,
                child: Transform.translate(
                  offset: Offset(0, 5 * expansion),
                  child: Text(
                    group.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontSize: 17,
                      fontWeight: FontWeight.bold,
                      letterSpacing: -0.2,
                    ),
                  ),
                ),
              ),
            ),
            Positioned(
              left: 20,
              right: 20,
              bottom: 17,
              child: Opacity(
                opacity: expandedOpacity,
                child: Transform.translate(
                  offset: Offset(0, 9 * progress),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        '${group.department} · ${group.unitName}',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: Theme.of(context).textTheme.labelSmall?.copyWith(
                          color: inverse.withValues(alpha: 0.82),
                          fontWeight: FontWeight.w700,
                          fontSize: 12,
                        ),
                      ),
                      const SizedBox(height: 5),
                      Text(
                        group.name,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: kdsTypeRolesOf(context).display.copyWith(
                          fontSize: 32,
                          height: 1,
                          letterSpacing: -0.9,
                          fontWeight: FontWeight.bold,
                          color: inverse,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  bool shouldRebuild(_GroupHeaderDelegate oldDelegate) =>
      group != oldDelegate.group ||
      topPadding != oldDelegate.topPadding ||
      onBack != oldDelegate.onBack;
}

class _HeaderBackButton extends StatelessWidget {
  const _HeaderBackButton({
    required this.semanticLabel,
    required this.foreground,
    required this.fill,
    required this.border,
    required this.onPressed,
  });

  final String semanticLabel;
  final Color foreground;
  final Color fill;
  final Color border;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      label: semanticLabel,
      child: SizedBox(
        key: const Key('group-detail-back-button'),
        width: 44,
        height: 44,
        child: Center(
          child: Material(
            color: fill,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(11),
              side: BorderSide(color: border),
            ),
            clipBehavior: Clip.antiAlias,
            child: InkWell(
              onTap: onPressed,
              borderRadius: BorderRadius.circular(11),
              child: SizedBox(
                width: 38,
                height: 38,
                child: Icon(AppIcons.arrowLeft, size: 18, color: foreground),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _GroupPresence extends StatelessWidget {
  const _GroupPresence({required this.group});

  final Group group;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final leaderName = group.leaderName;
    final participation = [
      l10n.groupPeopleCount(group.memberCount),
      group.role == null
          ? l10n.groupYouParticipate
          : l10n.groupYourRole(group.role!),
    ].join(' · ');

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (leaderName != null)
          Row(
            children: [
              _LeaderInitials(name: leaderName),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      leaderName,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontSize: 16.5,
                        height: 1.15,
                        letterSpacing: -0.15,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      group.leaderRole ?? l10n.groupLeader,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.bodySmall
                          ?.copyWith(color: kds.textSecondary, height: 1.2),
                    ),
                  ],
                ),
              ),
            ],
          ),
        if (leaderName != null) const SizedBox(height: 14),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.only(top: 1),
              child: Icon(
                AppIcons.usersThree,
                size: 17,
                color: kds.textSecondary,
              ),
            ),
            const SizedBox(width: 9),
            Expanded(
              child: Text(
                participation,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: kds.textSecondary,
                  fontWeight: FontWeight.w700,
                  height: 1.3,
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 17),
        Divider(
          height: 1,
          thickness: 1,
          color: kds.borderSubtle.withValues(alpha: 0.54),
        ),
      ],
    );
  }
}

class _LeaderInitials extends StatelessWidget {
  const _LeaderInitials({required this.name});

  final String name;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final parts = name
        .split(RegExp(r'\s+'))
        .where((part) => part.isNotEmpty)
        .toList();
    final initials = parts.length == 1
        ? parts.first.characters.first
        : '${parts.first.characters.first}${parts.last.characters.first}';
    return Container(
      width: 42,
      height: 42,
      decoration: BoxDecoration(
        color: kds.surfaceMuted,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: kds.borderSubtle.withValues(alpha: 0.48)),
      ),
      alignment: Alignment.center,
      child: Text(
        initials.toUpperCase(),
        style: Theme.of(context).textTheme.labelMedium
            ?.copyWith(fontWeight: FontWeight.bold, letterSpacing: -0.2),
      ),
    );
  }
}

class _NextActivityNote extends StatelessWidget {
  const _NextActivityNote({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    return Container(
      padding: const EdgeInsets.fromLTRB(12, 11, 12, 11),
      decoration: BoxDecoration(
        color: kds.surfaceMuted,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: kds.borderSubtle.withValues(alpha: 0.42)),
      ),
      child: Row(
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: Theme.of(context).colorScheme.surface
                  .withValues(alpha: 0.74),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(
                color: kds.borderSubtle.withValues(alpha: 0.40),
              ),
            ),
            alignment: Alignment.center,
            child: Icon(
              AppIcons.calendarBlank,
              size: 18,
              color: kds.textSecondary,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  text,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontSize: 16.5,
                    height: 1.14,
                    letterSpacing: -0.18,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  l10n.groupAgendaDetailsPending,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.bodySmall
                      ?.copyWith(color: kds.textSecondary, fontSize: 12),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _NextActivityPanel extends StatelessWidget {
  const _NextActivityPanel({required this.entry});

  final GroupActivityEntry entry;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final event = entry.event;
    final scale = entry.scale;
    final pendingResponse = scale?.response == ScaleResponse.pendente;
    final location = _locationLabel(event);
    final responsibility = scale == null
        ? null
        : [
            l10n.groupActivityPersonal(scale.role),
            l10n.servingArrivalTime(formatTime(scale.callTime)),
          ].join(' · ');

    return Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        color: kds.surfaceMuted,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: kds.borderSubtle.withValues(alpha: 0.42)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          KdsPressable(
            semanticLabel:
                '${groupActivityKindLabel(l10n, event)}, ${event.title}, ${groupActivityDateLabel(l10n, event.start)}, ${formatTime(event.start)}, $location',
            focusBorderRadius: BorderRadius.circular(12),
            onPressed: () => context.push('/evento/${event.id}'),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(13, 12, 9, 12),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    width: 50,
                    padding: const EdgeInsets.symmetric(vertical: 7),
                    decoration: BoxDecoration(
                      color: Theme.of(context).colorScheme.surface
                          .withValues(alpha: 0.74),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(
                        color: kds.borderSubtle.withValues(alpha: 0.40),
                      ),
                    ),
                    child: Column(
                      children: [
                        Text(
                          formatDayNumber(event.start),
                          style: TextStyle(
                            fontFamily: kds.fontFamilyDisplay,
                            fontSize: 21,
                            height: 0.95,
                            letterSpacing: -0.55,
                            fontWeight: FontWeight.bold,
                            fontFeatures: const [FontFeature.tabularFigures()],
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          formatMonthAbbrev(event.start),
                          style: Theme.of(context).textTheme.labelSmall
                              ?.copyWith(
                                color: kds.textSecondary,
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                height: 1,
                              ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 13),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          '${groupActivityDateLabel(l10n, event.start)} · ${formatTime(event.start)}',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: Theme.of(context).textTheme.labelSmall
                              ?.copyWith(
                                color: kds.textSecondary,
                                fontWeight: FontWeight.w800,
                                fontSize: 12,
                              ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          event.title,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: Theme.of(context).textTheme.titleMedium
                              ?.copyWith(
                                fontSize: 18,
                                height: 1.12,
                                letterSpacing: -0.26,
                              ),
                        ),
                        if (location.isNotEmpty) ...[
                          const SizedBox(height: 4),
                          Text(
                            location,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: Theme.of(context).textTheme.bodySmall
                                ?.copyWith(
                                  color: kds.textSecondary,
                                  height: 1.2,
                                ),
                          ),
                        ],
                        if (responsibility != null) ...[
                          const SizedBox(height: 6),
                          Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                width: 6,
                                height: 6,
                                margin: const EdgeInsets.only(right: 7, top: 4),
                                decoration: BoxDecoration(
                                  color: kds.brandAccent,
                                  borderRadius: BorderRadius.circular(2),
                                ),
                              ),
                              Expanded(
                                child: Text(
                                  responsibility,
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                  style: Theme.of(context).textTheme.labelSmall
                                      ?.copyWith(
                                        color: Theme.of(context)
                                            .colorScheme
                                            .onSurface,
                                        fontWeight: FontWeight.w800,
                                        fontSize: 12,
                                        height: 1.2,
                                      ),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ],
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.only(top: 5),
                    child: Icon(
                      AppIcons.arrowUpRight,
                      size: 16,
                      color: kds.textSecondary.withValues(alpha: 0.78),
                    ),
                  ),
                ],
              ),
            ),
          ),
          if (pendingResponse) ...[
            Divider(
              height: 1,
              thickness: 1,
              color: kds.borderSubtle.withValues(alpha: 0.46),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(13, 8, 9, 9),
              child: Row(
                children: [
                  Expanded(
                    child: Text(
                      l10n.groupPendingResponse,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: kds.textSecondary,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  KdsButton(
                    label: l10n.agendaRespondScale,
                    compact: true,
                    expand: false,
                    variant: KdsButtonVariant.secondary,
                    onPressed: () => context.go('/servicos'),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  String _locationLabel(AgendaItem event) {
    final place = event.location;
    final unit = event.unitLabel;
    if (place == null || place == unit) return unit;
    return '$place · $unit';
  }
}

class _GroupAgendaTimeline extends StatelessWidget {
  const _GroupAgendaTimeline({
    required this.entries,
    required this.group,
    required this.hasHighlightedActivity,
  });

  final List<GroupActivityEntry> entries;
  final Group group;
  final bool hasHighlightedActivity;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    if (entries.isEmpty) {
      if (hasHighlightedActivity) return const SizedBox.shrink();
      return Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          KdsSectionHeader(
            title: l10n.groupRelatedAgenda,
            padding: const EdgeInsets.only(top: 24, bottom: 6),
          ),
          Text(
            l10n.groupAgendaEmpty,
            style: Theme.of(context).textTheme.bodyMedium
                ?.copyWith(color: kds.textSecondary),
          ),
        ],
      );
    }

    final days = <DateTime, List<GroupActivityEntry>>{};
    for (final entry in entries) {
      final day = groupActivityDateOnly(entry.event.start);
      days.putIfAbsent(day, () => []).add(entry);
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        KdsSectionHeader(
          title: l10n.groupRelatedAgenda,
          padding: const EdgeInsets.only(top: 25, bottom: 0),
        ),
        for (final day in days.keys) ...[
          Padding(
            padding: const EdgeInsets.only(top: 13, bottom: 2),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Expanded(
                  child: Text(
                    _dayLabel(l10n, day),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.titleSmall?.copyWith(
                      fontSize: 15.5,
                      fontWeight: FontWeight.bold,
                      letterSpacing: -0.15,
                    ),
                  ),
                ),
                Text(
                  formatDateLong(day),
                  style: Theme.of(context).textTheme.bodySmall
                      ?.copyWith(color: kds.textSecondary, fontSize: 12),
                ),
              ],
            ),
          ),
          for (var index = 0; index < days[day]!.length; index++) ...[
            if (index > 0)
              Divider(
                height: 1,
                thickness: 1,
                indent: 54,
                color: kds.borderSubtle.withValues(alpha: 0.44),
              ),
            GroupActivityRow(
              entry: days[day]![index],
              showDate: false,
              showGroup: false,
              showUnit: !_sameUnitAsGroup(days[day]![index]),
              dense: true,
            ),
          ],
        ],
      ],
    );
  }

  bool _sameUnitAsGroup(GroupActivityEntry entry) =>
      (entry.event.locationUnitId ?? entry.event.organizerUnitId) ==
      group.unitId;

  String _dayLabel(AppLocalizations l10n, DateTime day) {
    final today = groupActivityDateOnly(DateTime.now());
    final difference = day.difference(today).inDays;
    if (difference == 0) return l10n.agendaToday;
    if (difference == 1) return l10n.agendaTomorrow;
    return DateFormat.EEEE('pt').format(day);
  }
}

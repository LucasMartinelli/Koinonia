import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../shared/app_icons.dart';
import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/repositories.dart';
import 'agenda_item_card.dart';
import 'staggered_entrance.dart';

/// Grupos e departamentos como lugares de pertencimento — cartões editoriais
/// com identidade própria, sem avatar circular genérico de sistema.
class GroupsScreen extends ConsumerWidget {
  const GroupsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final groups = ref.watch(myGroupsProvider);
    final agenda = ref.watch(agendaProvider);

    return SafeArea(
      bottom: false,
      child: groups.when(
        loading: () => ListView(
          padding: const EdgeInsets.all(KdsSpacingValues.s5),
          children: const [KdsAgendaCardSkeleton()],
        ),
        error: (_, _) => KdsEmptyState(
          title: l10n.groupsUnavailableTitle,
          message: l10n.groupsUnavailableMessage,
          icon: AppIcons.usersThree,
        ),
        data: (items) {
          if (items.isEmpty) {
            return KdsEmptyState(
              title: l10n.groupsEmptyTitle,
              message: l10n.groupsEmptyMessage,
              icon: AppIcons.usersThree,
            );
          }
          return ListView(
            padding: const EdgeInsets.fromLTRB(
              KdsSpacingValues.s5,
              KdsSpacingValues.s5,
              KdsSpacingValues.s5,
              112,
            ),
            children: [
              Text(
                l10n.tabGroups,
                style: kdsTypeRolesOf(context).display.copyWith(
                  fontSize: KdsTypographyValues.fontSizeDisplayMd,
                  height: 1.05,
                  letterSpacing: -0.9,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                l10n.groupsSubtitle,
                style: Theme.of(context).textTheme.bodyMedium
                    ?.copyWith(color: Kds.of(context).textSecondary),
              ),
              const SizedBox(height: KdsSpacingValues.s6),
              for (var index = 0; index < items.length; index++)
                Padding(
                  padding: const EdgeInsets.only(bottom: 14),
                  child: StaggeredEntrance(
                    index: index,
                    child: _GroupEditorialCard(
                      group: items[index],
                      index: index,
                    ),
                  ),
                ),
              KdsSectionHeader(
                title: l10n.groupsUpcomingTitle,
                subtitle: l10n.groupsUpcomingSubtitle,
              ),
              agenda.when(
                loading: () => const KdsSkeleton(height: 72),
                error: (_, _) => const SizedBox.shrink(),
                data: (events) => Column(
                  children: [
                    for (final event in events.take(3))
                      AgendaItemCard(item: event),
                  ],
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _GroupEditorialCard extends StatelessWidget {
  const _GroupEditorialCard({required this.group, required this.index});

  final Group group;
  final int index;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final lead = group.name.characters.first.toUpperCase();
    final inverse = index == 0;
    return KdsPressable(
      semanticLabel: group.name,
      focusBorderRadius: BorderRadius.circular(28),
      onPressed: () => context.push('/grupo/${group.id}'),
      child: Container(
        height: index == 0 ? 178 : 166,
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: inverse ? colors.primary : kds.surfaceMuted,
          borderRadius: BorderRadius.circular(28),
        ),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  if (group.role != null)
                    Text(
                      group.role!.toUpperCase(),
                      style: Theme.of(context).textTheme.labelSmall?.copyWith(
                        color: inverse ? kds.brandAccent : colors.primary,
                        letterSpacing: 1.2,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  const SizedBox(height: 5),
                  Text(
                    group.name,
                    style: kdsTypeRolesOf(context).display.copyWith(
                      fontSize: inverse ? 31 : 25,
                      height: 1.02,
                      letterSpacing: -0.7,
                      color: inverse ? colors.onPrimary : colors.onSurface,
                    ),
                  ),
                  const SizedBox(height: 7),
                  Text(
                    l10n.groupPeopleCount(group.memberCount),
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: inverse
                          ? colors.onPrimary.withValues(alpha: 0.72)
                          : kds.textSecondary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${group.department} · ${group.unitName}',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: inverse
                          ? colors.onPrimary.withValues(alpha: 0.72)
                          : kds.textSecondary,
                    ),
                  ),
                  if (group.leaderName != null) ...[
                    const SizedBox(height: 3),
                    Text(
                      group.leaderName!,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.labelSmall?.copyWith(
                        color: inverse ? kds.brandAccent : colors.primary,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ],
              ),
            ),
            Align(
              alignment: Alignment.topRight,
              child: Text(
                lead,
                style: TextStyle(
                  fontFamily: kds.fontFamilyDisplay,
                  fontSize: inverse ? 84 : 68,
                  fontWeight: FontWeight.bold,
                  height: .8,
                  color: inverse
                      ? colors.onPrimary.withValues(alpha: 0.14)
                      : colors.primary.withValues(alpha: 0.10),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

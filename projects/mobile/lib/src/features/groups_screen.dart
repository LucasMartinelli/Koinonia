import 'package:flutter_riverpod/flutter_riverpod.dart';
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
        loading: () => ListView(padding: const EdgeInsets.all(KdsSpacingValues.s5), children: const [KdsAgendaCardSkeleton()]),
        error: (_, _) => const KdsEmptyState(
          title: 'Grupos indisponíveis',
          message: 'Não foi possível carregar seus grupos agora.',
          icon: AppIcons.usersThree,
        ),
        data: (items) {
          if (items.isEmpty) {
            return const KdsEmptyState(
              title: 'Você ainda não participa de grupos',
              message: 'Quando você entrar em um ministério ou departamento, ele aparecerá aqui.',
              icon: AppIcons.usersThree,
            );
          }
          return ListView(
            padding: const EdgeInsets.fromLTRB(KdsSpacingValues.s5, KdsSpacingValues.s5, KdsSpacingValues.s5, 112),
            children: [
              Text(l10n.tabGroups, style: kdsTypeRolesOf(context).display.copyWith(fontSize: 42, height: 1, letterSpacing: -1.2)),
              const SizedBox(height: 6),
              Text('Seus ministérios e comunidades', style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: Kds.of(context).textSecondary)),
              const SizedBox(height: KdsSpacingValues.s6),
              for (var index = 0; index < items.length; index++)
                Padding(
                  padding: const EdgeInsets.only(bottom: 14),
                  child: StaggeredEntrance(index: index, child: _GroupEditorialCard(group: items[index], index: index)),
                ),
              const KdsSectionHeader(title: 'Nos próximos dias', subtitle: 'Atividades ligadas aos seus grupos'),
              agenda.when(
                loading: () => const KdsSkeleton(height: 72),
                error: (_, _) => const SizedBox.shrink(),
                data: (events) => Column(
                  children: [for (final event in events.take(3)) AgendaItemCard(item: event)],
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
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final lead = group.name.characters.first.toUpperCase();
    final inverse = index == 0;
    return KdsPressable(
      semanticLabel: group.name,
      onPressed: () {},
      child: Container(
        height: index == 0 ? 158 : 132,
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
                    '${group.memberCount} pessoas',
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                          color: inverse ? colors.onPrimary.withValues(alpha: 0.72) : kds.textSecondary,
                        ),
                  ),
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
                  color: inverse ? colors.onPrimary.withValues(alpha: 0.14) : colors.primary.withValues(alpha: 0.10),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

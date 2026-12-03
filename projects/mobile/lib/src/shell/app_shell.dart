import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../features/agenda_screen.dart';
import '../features/event_detail_screen.dart';
import '../features/group_detail_screen.dart';
import '../features/groups_screen.dart';
import '../features/home_screen.dart';
import '../features/notices_screen.dart';
import '../features/profile_screen.dart';
import '../features/public_screen.dart';
import '../features/serving_screen.dart';
import '../mock/mock_data.dart';
import '../shared/app_icons.dart';

final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    initialLocation: '/inicio',
    routes: [
      GoRoute(
        path: '/bem-vindo',
        builder: (context, state) => const PublicScreen(),
      ),
      StatefulShellRoute.indexedStack(
        builder: (context, state, shell) => AppScaffold(shell: shell),
        branches: [
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/inicio',
                builder: (context, state) => const HomeScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/agenda',
                builder: (context, state) => const AgendaScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/grupos',
                builder: (context, state) => const GroupsScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/servicos',
                builder: (context, state) => const ServingScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/perfil',
                builder: (context, state) => const ProfileScreen(),
              ),
            ],
          ),
        ],
      ),
      GoRoute(
        path: '/avisos',
        builder: (context, state) => const NoticesScreen(),
      ),
      GoRoute(
        path: '/grupo/:id',
        builder: (context, state) =>
            GroupDetailScreen(groupId: state.pathParameters['id']!),
      ),
      GoRoute(
        path: '/evento/:id',
        builder: (context, state) => EventDetailScreen(
          eventId: state.pathParameters['id']!,
          heroNamespace: state.uri.queryParameters['hero'],
        ),
      ),
    ],
  );
});

List<KdsNavItem> _items(AppLocalizations l10n) => [
  KdsNavItem(
    icon: AppIcons.house,
    selectedIcon: AppIcons.houseFill,
    label: l10n.tabHome,
  ),
  KdsNavItem(
    icon: AppIcons.calendarBlank,
    selectedIcon: AppIcons.calendarBlankFill,
    label: l10n.tabAgenda,
  ),
  KdsNavItem(
    icon: AppIcons.usersThree,
    selectedIcon: AppIcons.usersThreeFill,
    label: l10n.tabGroups,
  ),
  KdsNavItem(
    icon: AppIcons.handHeart,
    selectedIcon: AppIcons.handHeartFill,
    label: l10n.tabServing,
  ),
  KdsNavItem(
    icon: AppIcons.userCircle,
    selectedIcon: AppIcons.userCircleFill,
    label: l10n.tabProfile,
  ),
];

/// Estrutura adaptativa das cinco áreas. Sem AppBar administrativa: cada tela
/// controla seu próprio ritmo editorial, enquanto a navegação flutua sobre o
/// conteúdo em mobile e vira rail em telas amplas.
class AppScaffold extends ConsumerWidget {
  const AppScaffold({super.key, required this.shell});

  final StatefulNavigationShell shell;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final session = ref.watch(sessionProvider);
    final items = _items(l10n);
    void select(int index) =>
        shell.goBranch(index, initialLocation: index == shell.currentIndex);

    final content = session.persona == Persona.visitor
        ? const _VisitorGate()
        : shell;
    final mockBadge = SafeArea(
      child: Align(
        alignment: Alignment.topRight,
        child: Padding(
          padding: const EdgeInsets.only(top: 8, right: 12),
          child: IgnorePointer(
            child: DecoratedBox(
              decoration: BoxDecoration(
                color: Theme.of(context).colorScheme.surface
                    .withValues(alpha: 0.78),
                borderRadius: BorderRadius.circular(999),
                border: Border.all(
                  color: Kds.of(context).borderSubtle.withValues(alpha: 0.55),
                ),
              ),
              child: Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: 10,
                  vertical: 5,
                ),
                child: Text(
                  l10n.mockBanner,
                  style: Theme.of(context).textTheme.labelSmall?.copyWith(
                    color: Kds.of(context).textSecondary,
                    fontSize: 10.5,
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );

    return LayoutBuilder(
      builder: (context, constraints) {
        // O ponto de corte vem dos tokens oficiais — nunca um número solto no shell.
        final wide = constraints.maxWidth > KdsLayoutValues.breakpointMobile;
        if (wide) {
          return Scaffold(
            body: Row(
              children: [
                KdsNavigationRail(
                  items: items,
                  selectedIndex: shell.currentIndex,
                  onSelected: select,
                ),
                const VerticalDivider(width: 1),
                Expanded(
                  child: Center(
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 920),
                      child: Stack(
                        children: [
                          Positioned.fill(child: content),
                          mockBadge,
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ),
          );
        }
        return Scaffold(
          extendBody: true,
          body: Stack(
            children: [
              Positioned.fill(child: content),
              mockBadge,
            ],
          ),
          bottomNavigationBar: KdsFloatingNavigation(
            items: items,
            selectedIndex: shell.currentIndex,
            onSelected: select,
          ),
        );
      },
    );
  }
}

class _VisitorGate extends ConsumerWidget {
  const _VisitorGate();

  @override
  Widget build(BuildContext context, WidgetRef ref) => const PublicScreen();
}

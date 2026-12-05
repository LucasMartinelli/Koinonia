import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:heroine/heroine.dart';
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
import 'kds_page_transitions.dart';

final routerProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    initialLocation: '/inicio',
    // Voos de hero com física de mola: o HeroineController observa o
    // navegador raiz — as branches não têm controlador próprio, então os
    // Heroine da árvore inteira se registram aqui, como já acontecia com o
    // HeroController padrão. A namespace por origem continua obrigatória.
    observers: [HeroineController()],
    // Rotas ou parâmetros inválidos (ex.: deep link quebrado) caem numa saída
    // graciosa com caminho de volta — nunca na exceção crua do framework.
    errorBuilder: (context, state) => const _RouteNotFoundScreen(),
    routes: [
      GoRoute(
        path: '/bem-vindo',
        pageBuilder: kdsLateralPageBuilder((context, state) {
          return const PublicScreen();
        }),
      ),
      StatefulShellRoute(
        // A página do shell usa a mesma transição lateral: é ela quem recua
        // em paralaxe quando um detalhe empilha por cima — sem isso a tela
        // de origem ficaria congelada sob a entrada com mola.
        pageBuilder: (context, state, shell) => kdsLateralPage<void>(
          context: context,
          key: state.pageKey,
          child: AppScaffold(shell: shell),
        ),
        navigatorContainerBuilder: (context, shell, children) =>
            KdsAnimatedBranchContainer(
              currentIndex: shell.currentIndex,
              children: children,
            ),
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
        pageBuilder: kdsLateralPageBuilder(
          (context, state) => const NoticesScreen(),
        ),
      ),
      GoRoute(
        path: '/grupo/:id',
        pageBuilder: kdsLateralPageBuilder(
          (context, state) =>
              GroupDetailScreen(groupId: state.pathParameters['id']!),
        ),
      ),
      GoRoute(
        path: '/evento/:id',
        pageBuilder: kdsLateralPageBuilder(
          (context, state) => EventDetailScreen(
            eventId: state.pathParameters['id']!,
            heroNamespace: state.uri.queryParameters['hero'],
          ),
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
/// controla seu próprio ritmo editorial, enquanto a navegação ocupa um chrome compacto
/// em mobile e vira rail em telas amplas.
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

    final isVisitor = session.persona == Persona.visitor;
    final content = isVisitor ? const _VisitorGate() : shell;
    return LayoutBuilder(
      builder: (context, constraints) {
        // O ponto de corte vem dos tokens oficiais — nunca um número solto no shell.
        final wide = constraints.maxWidth > KdsLayoutValues.breakpointMobile;
        if (wide) {
          return Scaffold(
            body: Row(
              children: [
                // Para o visitante a navegação de membro é uma promessa vazia:
                // as abas não levam a lugar algum. O shell público se sustenta
                // sozinho, com a entrada como ação principal do hero.
                if (!isVisitor) ...[
                  KdsNavigationRail(
                    items: items,
                    selectedIndex: shell.currentIndex,
                    onSelected: select,
                  ),
                  const VerticalDivider(width: 1),
                ],
                Expanded(
                  child: Center(
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 920),
                      child: content,
                    ),
                  ),
                ),
              ],
            ),
          );
        }
        // A navegação de vidro flutua sobre o conteúdo: o corpo se estende
        // por trás dela — o respiro inferior fica a cargo das listas das abas.
        return Scaffold(
          extendBody: true,
          body: content,
          bottomNavigationBar: isVisitor
              ? null
              : KdsFloatingNavigation(
                  items: items,
                  selectedIndex: shell.currentIndex,
                  onSelected: select,
                ),
        );
      },
    );
  }
}

/// Saída graciosa para endereços desconhecidos: mesma linguagem dos demais
/// estados vazios, com ação clara de retorno ao início.
class _RouteNotFoundScreen extends StatelessWidget {
  const _RouteNotFoundScreen();

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return Scaffold(
      body: SafeArea(
        child: KdsEmptyState(
          title: l10n.routeNotFoundTitle,
          message: l10n.routeNotFoundMessage,
          icon: AppIcons.warningFill,
          actionLabel: l10n.routeBackHome,
          onAction: () => context.go('/inicio'),
        ),
      ),
    );
  }
}

class _VisitorGate extends ConsumerWidget {
  const _VisitorGate();

  @override
  Widget build(BuildContext context, WidgetRef ref) => const PublicScreen();
}

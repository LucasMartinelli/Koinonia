import 'dart:ui' show ImageFilter;

import 'package:material_ui/material_ui.dart';

import '../theme/kds_theme.dart';
import 'kds_motion.dart';
import 'kds_pressable.dart';

final class KdsNavItem {
  const KdsNavItem({
    required this.icon,
    required this.selectedIcon,
    required this.label,
  });

  final IconData icon;
  final IconData selectedIcon;
  final String label;
}

/// Navegação principal flutuante: uma superfície clara, baixa e quase sem
/// moldura. O destino ativo é comunicado por peso tipográfico e um pequeno
/// marcador quente que desliza entre os itens — sem pílula preenchida nem
/// sombra pesada disputando atenção com o conteúdo.
class KdsFloatingNavigation extends StatelessWidget {
  const KdsFloatingNavigation({
    super.key,
    required this.items,
    required this.selectedIndex,
    required this.onSelected,
  });

  final List<KdsNavItem> items;
  final int selectedIndex;
  final ValueChanged<int> onSelected;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final dark = Theme.of(context).brightness == Brightness.dark;
    final surface = dark
        ? kds.surfaceMuted.withValues(alpha: 0.78)
        : colors.surface.withValues(alpha: 0.84);

    return SafeArea(
      top: false,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(18, 0, 18, 8),
        child: Container(
          height: 54,
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(19),
            boxShadow: [
              BoxShadow(
                color: kds.surfaceInverse.withValues(alpha: dark ? 0.18 : 0.07),
                blurRadius: 14,
                offset: const Offset(0, 8),
              ),
              BoxShadow(
                color: kds.surfaceInverse.withValues(alpha: dark ? 0.10 : 0.04),
                blurRadius: 2,
                offset: const Offset(0, 1),
              ),
            ],
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(19),
            child: BackdropFilter(
              filter: ImageFilter.blur(sigmaX: 14, sigmaY: 14),
              child: Container(
                decoration: BoxDecoration(
                  color: surface,
                  borderRadius: BorderRadius.circular(19),
                  border: Border.all(
                    color: kds.borderSubtle.withValues(
                      alpha: dark ? 0.48 : 0.28,
                    ),
                  ),
                ),
                child: LayoutBuilder(
                  builder: (context, constraints) {
                    final itemWidth = constraints.maxWidth / items.length;
                    return Stack(
                      children: [
                        AnimatedPositioned(
                          duration: KdsMotion.duration(
                            context,
                            KdsMotion.emphasized,
                          ),
                          // O marcador desliza com mola: ultrapassa alguns
                          // pontos o destino e assenta — a navegação inteira
                          // ganha cara de objeto físico sob o polegar.
                          curve: KdsMotion.bouncyCurve,
                          left:
                              selectedIndex * itemWidth + (itemWidth - 18) / 2,
                          top: 5,
                          width: 18,
                          height: 3,
                          child: IgnorePointer(
                            child: DecoratedBox(
                              decoration: BoxDecoration(
                                color: kds.brandAccent,
                                borderRadius: BorderRadius.circular(2),
                              ),
                            ),
                          ),
                        ),
                        Row(
                          children: [
                            for (var index = 0; index < items.length; index++)
                              Expanded(
                                child: _NavItemWidget(
                                  item: items[index],
                                  selected: index == selectedIndex,
                                  onTap: () => onSelected(index),
                                ),
                              ),
                          ],
                        ),
                      ],
                    );
                  },
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _NavItemWidget extends StatelessWidget {
  const _NavItemWidget({
    required this.item,
    required this.selected,
    required this.onTap,
  });

  final KdsNavItem item;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final secondary = kds.textSecondary.withValues(alpha: 0.78);
    final color = selected ? colors.onSurface : secondary;

    return KdsPressable(
      semanticLabel: item.label,
      scale: 0.97,
      focusBorderRadius: BorderRadius.circular(16),
      onPressed: onTap,
      child: SizedBox.expand(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            AnimatedSlide(
              duration: KdsMotion.duration(context, KdsMotion.quick),
              curve: KdsMotion.entrance,
              offset: selected ? const Offset(0, -0.025) : Offset.zero,
              child: AnimatedSwitcher(
                duration: KdsMotion.duration(context, KdsMotion.moderate),
                switchInCurve: KdsMotion.entrance,
                switchOutCurve: KdsMotion.exit,
                transitionBuilder: (child, animation) => FadeTransition(
                  opacity: animation,
                  child: ScaleTransition(
                    // O ícone ativo "aterrissa" com mola em vez de crescer
                    // linearmente — micro-pop que celebra a troca de aba.
                    scale: Tween<double>(begin: 0.72, end: 1).animate(
                      CurvedAnimation(
                        parent: animation,
                        curve: KdsMotion.poppyCurve,
                      ),
                    ),
                    child: child,
                  ),
                ),
                child: Icon(
                  selected ? item.selectedIcon : item.icon,
                  key: ValueKey(selected),
                  size: 21,
                  color: color,
                ),
              ),
            ),
            const SizedBox(height: 3),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 2),
              child: FittedBox(
                fit: BoxFit.scaleDown,
                child: AnimatedDefaultTextStyle(
                  duration: KdsMotion.duration(context, KdsMotion.quick),
                  curve: KdsMotion.standardCurve,
                  style: Theme.of(context).textTheme.labelSmall!.copyWith(
                    color: color,
                    fontSize: 12,
                    fontWeight: selected ? FontWeight.w700 : FontWeight.w600,
                    height: 1.05,
                  ),
                  child: Text(item.label, maxLines: 1),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Rail compacto para tablets, web e landscape amplo.
class KdsNavigationRail extends StatelessWidget {
  const KdsNavigationRail({
    super.key,
    required this.items,
    required this.selectedIndex,
    required this.onSelected,
  });

  final List<KdsNavItem> items;
  final int selectedIndex;
  final ValueChanged<int> onSelected;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final inverse = Theme.of(context).colorScheme.onInverseSurface;
    return NavigationRail(
      selectedIndex: selectedIndex,
      onDestinationSelected: onSelected,
      labelType: NavigationRailLabelType.all,
      backgroundColor: kds.surfaceInverse,
      indicatorColor: inverse.withValues(alpha: 0.08),
      selectedIconTheme: IconThemeData(color: inverse),
      unselectedIconTheme: IconThemeData(
        color: inverse.withValues(alpha: 0.66),
      ),
      selectedLabelTextStyle: Theme.of(context).textTheme.labelSmall
          ?.copyWith(color: inverse, fontWeight: FontWeight.bold),
      unselectedLabelTextStyle: Theme.of(context).textTheme.labelSmall
          ?.copyWith(color: inverse.withValues(alpha: 0.66)),
      destinations: [
        for (final item in items)
          NavigationRailDestination(
            icon: Icon(item.icon),
            selectedIcon: Icon(item.selectedIcon),
            label: Text(item.label),
          ),
      ],
    );
  }
}

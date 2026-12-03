import 'package:material_ui/material_ui.dart';

import '../theme/kds_theme.dart';
import 'kds_motion.dart';
import 'kds_pressable.dart';

final class KdsNavItem {
  const KdsNavItem({required this.icon, required this.selectedIcon, required this.label});

  final IconData icon;
  final IconData selectedIcon;
  final String label;
}

/// Navegação principal flutuante: seleção por pill tonal, rótulos sempre
/// visíveis e áreas de toque amplas. Não é a barra Material padrão.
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
    return SafeArea(
      top: false,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(14, 0, 14, 10),
        child: Material(
          color: colors.surface.withValues(alpha: 0.96),
          elevation: 10,
          shadowColor: kds.surfaceInverse.withValues(alpha: 0.24),
          borderRadius: BorderRadius.circular(30),
          child: SizedBox(
            height: 68,
            child: Row(
              children: [
                for (var index = 0; index < items.length; index++)
                  Expanded(child: _NavItemWidget(item: items[index], selected: index == selectedIndex, onTap: () => onSelected(index))),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _NavItemWidget extends StatelessWidget {
  const _NavItemWidget({required this.item, required this.selected, required this.onTap});

  final KdsNavItem item;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final color = selected ? colors.primary : kds.textSecondary;
    return KdsPressable(
      semanticLabel: item.label,
      scale: 0.96,
      onPressed: onTap,
      child: AnimatedContainer(
        duration: KdsMotion.quick,
        curve: KdsMotion.entrance,
        margin: const EdgeInsets.symmetric(horizontal: 3, vertical: 7),
        decoration: BoxDecoration(
          color: selected ? colors.primary.withValues(alpha: 0.105) : null,
          borderRadius: BorderRadius.circular(22),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(selected ? item.selectedIcon : item.icon, size: 23, color: color),
            const SizedBox(height: 2),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 2),
              child: FittedBox(
                fit: BoxFit.scaleDown,
                child: Text(
                  item.label,
                  maxLines: 1,
                  style: Theme.of(context).textTheme.labelSmall?.copyWith(
                        color: color,
                        fontSize: 10.5,
                        fontWeight: selected ? FontWeight.bold : FontWeight.w600,
                        height: 1.05,
                      ),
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
    final colors = Theme.of(context).colorScheme;
    return NavigationRail(
      selectedIndex: selectedIndex,
      onDestinationSelected: onSelected,
      labelType: NavigationRailLabelType.all,
      backgroundColor: colors.surface,
      indicatorColor: colors.primary.withValues(alpha: 0.10),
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

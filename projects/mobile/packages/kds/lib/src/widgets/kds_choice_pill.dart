import 'package:material_ui/material_ui.dart';

import '../theme/kds_theme.dart';
import 'kds_motion.dart';
import 'kds_pressable.dart';

/// Pill de filtro com semântica de controle. Seleção por contraste de superfície,
/// nunca apenas por cor de texto.
class KdsChoicePill extends StatelessWidget {
  const KdsChoicePill({
    super.key,
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    return Semantics(
      selected: selected,
      child: KdsPressable(
        semanticLabel: label,
        scale: 0.96,
        onPressed: onTap,
        child: AnimatedContainer(
          duration: KdsMotion.quick,
          curve: KdsMotion.entrance,
          constraints: const BoxConstraints(minHeight: 44),
          padding: const EdgeInsets.symmetric(horizontal: 15, vertical: 9),
          decoration: BoxDecoration(
            color: selected ? kds.surfaceInverse : kds.surfaceMuted,
            borderRadius: BorderRadius.circular(10),
          ),
          child: Align(
            alignment: Alignment.center,
            widthFactor: 1.0,
            heightFactor: 1.0,
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  label,
                  maxLines: 1,
                  style: Theme.of(context).textTheme.labelMedium?.copyWith(
                    color: selected
                        ? colors.onInverseSurface
                        : colors.onSurface,
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

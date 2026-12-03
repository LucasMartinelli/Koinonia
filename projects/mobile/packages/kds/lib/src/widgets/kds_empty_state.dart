import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import '../theme/kds_theme.dart';
import 'kds_arch_pattern.dart';
import 'kds_button.dart';

/// Estado vazio contextual. A geometria de arcos substitui ilustrações genéricas:
/// acolhedor, institucional e white-label por construção.
class KdsEmptyState extends StatelessWidget {
  const KdsEmptyState({
    super.key,
    required this.message,
    this.title,
    this.icon = Icons.inbox_outlined,
    this.actionLabel,
    this.onAction,
  });

  final String message;
  final String? title;
  final IconData icon;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(KdsSpacingValues.s6),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            SizedBox(
              width: 118,
              height: 82,
              child: Stack(
                alignment: Alignment.center,
                children: [
                  Positioned.fill(
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(28),
                      child: ColoredBox(
                        color: kds.surfaceMuted,
                        child: const KdsArchPattern(opacity: 0.55),
                      ),
                    ),
                  ),
                  ExcludeSemantics(child: Icon(icon, size: 31, color: colors.primary)),
                ],
              ),
            ),
            const SizedBox(height: KdsSpacingValues.s5),
            if (title != null) ...[
              Text(
                title!,
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.titleLarge?.copyWith(fontSize: 21, letterSpacing: -0.3),
              ),
              const SizedBox(height: KdsSpacingValues.s2),
            ],
            Text(
              message,
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: kds.textSecondary, height: 1.45),
            ),
            if (actionLabel != null && onAction != null) ...[
              const SizedBox(height: KdsSpacingValues.s5),
              KdsSecondaryButton(label: actionLabel!, onPressed: onAction),
            ],
          ],
        ),
      ),
    );
  }
}

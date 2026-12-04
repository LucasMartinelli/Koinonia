import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import '../theme/kds_theme.dart';

/// Cabeçalho editorial de seção: título compacto, respiro superior maior que
/// inferior e ação textual opcional sem virar um segundo CTA visual.
class KdsSectionHeader extends StatelessWidget {
  const KdsSectionHeader({
    super.key,
    required this.title,
    this.subtitle,
    this.actionLabel,
    this.onAction,
    this.padding = const EdgeInsets.fromLTRB(
      0,
      KdsSpacingValues.s6,
      0,
      KdsSpacingValues.s3,
    ),
  });

  final String title;
  final String? subtitle;
  final String? actionLabel;
  final VoidCallback? onAction;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final neutralAction = Theme.of(context).colorScheme.onSurface.withValues(alpha: 0.64);
    return Padding(
      padding: padding,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    fontSize: 19,
                    height: 1.16,
                    letterSpacing: -0.25,
                  ),
                ),
                if (subtitle != null) ...[
                  const SizedBox(height: 2),
                  Text(
                    subtitle!,
                    style: Theme.of(context).textTheme.bodySmall
                        ?.copyWith(color: kds.textSecondary),
                  ),
                ],
              ],
            ),
          ),
          if (actionLabel != null && onAction != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 1),
              child: TextButton(
                onPressed: onAction,
                style: TextButton.styleFrom(
                  minimumSize: const Size(48, 44),
                  padding: const EdgeInsets.symmetric(horizontal: 8),
                  foregroundColor: neutralAction,
                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      actionLabel!,
                      style: Theme.of(context).textTheme.labelSmall?.copyWith(
                        color: neutralAction,
                        fontSize: 12.5,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(width: 3),
                    Icon(
                      Icons.chevron_right,
                      size: 15,
                      color: neutralAction.withValues(alpha: 0.74),
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }
}

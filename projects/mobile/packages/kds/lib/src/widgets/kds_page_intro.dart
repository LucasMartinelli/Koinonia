import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import '../theme/kds_theme.dart';

/// Abertura editorial de páginas internas. O título grande faz o trabalho de
/// orientação; o monograma posterior é grafismo de instância, nunca conteúdo.
class KdsPageIntro extends StatelessWidget {
  const KdsPageIntro({
    super.key,
    required this.title,
    this.subtitle,
    this.watermark,
    this.padding = EdgeInsets.zero,
  });

  final String title;
  final String? subtitle;
  final String? watermark;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    return Padding(
      padding: padding,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Semantics(
                  header: true,
                  child: Text(
                    title,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: kdsTypeRolesOf(context).display.copyWith(
                      fontSize: KdsTypographyValues.fontSizeDisplayMd + 5,
                      height: 0.98,
                      letterSpacing: -1.35,
                      fontWeight: FontWeight.bold,
                      color: colors.onSurface,
                    ),
                  ),
                ),
                if (subtitle != null) ...[
                  const SizedBox(height: 7),
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Text(
                          subtitle!,
                          style: Theme.of(context).textTheme.bodyMedium
                              ?.copyWith(color: kds.textSecondary, height: 1.3),
                        ),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
          if (watermark != null)
            ExcludeSemantics(
              child: Padding(
                padding: const EdgeInsets.only(left: 12, bottom: 3),
                child: Text(
                  watermark!,
                  style: TextStyle(
                    fontFamily: kds.fontFamilyDisplay,
                    fontSize: 47,
                    fontWeight: FontWeight.bold,
                    height: 0.8,
                    letterSpacing: -3,
                    color: Kds.interactiveColor(context)
                        .withValues(alpha: 0.065),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

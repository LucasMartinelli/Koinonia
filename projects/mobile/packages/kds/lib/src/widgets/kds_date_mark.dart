import 'package:material_ui/material_ui.dart';

import '../theme/kds_theme.dart';

enum KdsDateMarkTone { neutral, inverse, accent }

/// Marcador temporal tipográfico do KDS.
///
/// A data é tratada como informação editorial — numeral tabular forte e mês
/// abreviado — sem cápsulas coloridas repetidas. O componente não conhece
/// `DateTime` nem `intl`: as features continuam responsáveis pela formatação
/// localizada e passam apenas os textos já resolvidos.
class KdsDateMark extends StatelessWidget {
  const KdsDateMark({
    super.key,
    required this.day,
    required this.month,
    this.tone = KdsDateMarkTone.neutral,
    this.compact = false,
    this.alignEnd = false,
  });

  final String day;
  final String month;
  final KdsDateMarkTone tone;
  final bool compact;
  final bool alignEnd;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final foreground = switch (tone) {
      KdsDateMarkTone.neutral => colors.onSurface,
      KdsDateMarkTone.inverse => colors.onInverseSurface,
      KdsDateMarkTone.accent => kds.brandAccent,
    };
    final secondary = tone == KdsDateMarkTone.inverse
        ? colors.onInverseSurface.withValues(alpha: 0.70)
        : kds.textSecondary;

    return SizedBox(
      width: compact ? 32 : 40,
      child: Column(
        crossAxisAlignment: alignEnd
            ? CrossAxisAlignment.end
            : CrossAxisAlignment.start,
        children: [
          Text(
            day,
            style: TextStyle(
              fontFamily: kds.fontFamilyDisplay,
              fontSize: compact ? 20 : 23,
              fontWeight: FontWeight.bold,
              height: 0.95,
              letterSpacing: -0.45,
              color: foreground,
              fontFeatures: const [FontFeature.tabularFigures()],
            ),
          ),
          const SizedBox(height: 2),
          Text(
            month.toUpperCase(),
            maxLines: 1,
            style: Theme.of(context).textTheme.labelSmall?.copyWith(
              color: secondary,
              fontSize: compact ? 8.5 : 9.2,
              fontWeight: FontWeight.w700,
              letterSpacing: 0.65,
              height: 1.05,
            ),
          ),
        ],
      ),
    );
  }
}

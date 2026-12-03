import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/scale_confirmation.dart';
import 'date_format.dart';
import '../shared/app_icons.dart';

/// Cartão editorial de escala com confirmação inline. A data vira um bloco
/// tipográfico próprio; o estado confirmado transforma a superfície inteira,
/// não apenas um selo.
class ScaleCarouselCard extends ConsumerWidget {
  const ScaleCarouselCard({super.key, required this.scale, this.compact = false});

  final ScaleAssignment scale;
  final bool compact;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final state = ref.watch(scaleConfirmationProvider(scale.id));
    final shouldFail = ref.watch(simulateFailureProvider);
    final colors = Theme.of(context).colorScheme;
    final textTheme = Theme.of(context).textTheme;
    final kds = Kds.of(context);
    final confirmed = state is ScaleConfirmed || scale.confirmed;
    final foreground = confirmed ? colors.onInverseSurface : colors.onSurface;
    final secondary = confirmed ? colors.onInverseSurface.withValues(alpha: 0.72) : kds.textSecondary;

    void confirm() => ref.read(scaleConfirmationProvider(scale.id).notifier).confirm(shouldFail: shouldFail);

    return AnimatedContainer(
      duration: KdsMotion.moderate,
      curve: KdsMotion.entrance,
      decoration: BoxDecoration(
        color: confirmed ? kds.surfaceInverse : colors.surface,
        borderRadius: BorderRadius.circular(24),
        border: confirmed ? null : Border.all(color: kds.borderSubtle.withValues(alpha: 0.7)),
        boxShadow: [
          BoxShadow(
            color: kds.surfaceInverse.withValues(alpha: confirmed ? 0.16 : 0.055),
            blurRadius: confirmed ? 28 : 18,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      clipBehavior: Clip.antiAlias,
      child: Padding(
        padding: const EdgeInsets.all(18),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: 58,
                  padding: const EdgeInsets.symmetric(vertical: 10),
                  decoration: BoxDecoration(
                    color: confirmed ? colors.onInverseSurface.withValues(alpha: 0.10) : kds.surfaceMuted,
                    borderRadius: BorderRadius.circular(18),
                  ),
                  child: Column(
                    children: [
                      Text(
                        formatDayNumber(scale.start),
                        style: TextStyle(
                          fontFamily: kds.fontFamilyDisplay,
                          fontSize: 25,
                          fontWeight: FontWeight.bold,
                          height: 0.95,
                          color: confirmed ? kds.brandAccent : colors.primary,
                          fontFeatures: const [FontFeature.tabularFigures()],
                        ),
                      ),
                      Text(
                        formatMonthAbbrev(scale.start).toUpperCase(),
                        style: textTheme.labelSmall?.copyWith(color: secondary, fontSize: 10.5),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        scale.serviceTitle,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: textTheme.titleMedium?.copyWith(color: foreground, height: 1.16, letterSpacing: -0.2),
                      ),
                      const SizedBox(height: 5),
                      Text(
                        '${scale.ministry} · ${scale.role}',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: textTheme.bodySmall?.copyWith(color: secondary),
                      ),
                      const SizedBox(height: 3),
                      Text(
                        '${formatTime(scale.start)} · chegada ${formatTime(scale.callTime)}',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: textTheme.bodySmall?.copyWith(color: secondary),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            if (scale.changedByLeader && !confirmed) ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
                decoration: BoxDecoration(color: kds.statusWarning, borderRadius: BorderRadius.circular(14)),
                child: Row(
                  children: [
                    Icon(AppIcons.warningFill, size: 17, color: kds.textOnAccent),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(l10n.servingScaleChanged, maxLines: 2, style: textTheme.bodySmall?.copyWith(color: kds.textOnAccent)),
                    ),
                  ],
                ),
              ),
            ],
            SizedBox(height: compact ? 12 : 16),
            switch (state) {
              ScaleSending() => KdsPrimaryButton(
                  label: l10n.servingConfirmPresence,
                  loadingLabel: l10n.servingSending,
                  loading: true,
                  onPressed: null,
                ),
              ScaleConfirmed() => _ConfirmedFooter(label: l10n.servingConfirmed),
              ScaleConnectionError() => Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    KdsNotice(flavor: KdsNoticeFlavor.danger, title: l10n.servingConnectionErrorTitle, message: l10n.servingConnectionError),
                    const SizedBox(height: 10),
                    KdsPrimaryButton(label: l10n.servingRetry, onPressed: confirm),
                  ],
                ),
              ScaleIdle() => confirmed
                  ? _ConfirmedFooter(label: l10n.servingConfirmed)
                  : KdsPrimaryButton(label: l10n.servingConfirmPresence, onPressed: confirm),
            },
          ],
        ),
      ),
    );
  }
}

class _ConfirmedFooter extends StatelessWidget {
  const _ConfirmedFooter({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    final kds = Kds.of(context);
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Icon(AppIcons.checkCircleFill, size: 21, color: kds.statusSuccess),
        const SizedBox(width: 8),
        Flexible(
          child: Text(
            label,
            style: Theme.of(context).textTheme.labelLarge?.copyWith(color: colors.onInverseSurface),
          ),
        ),
      ],
    );
  }
}

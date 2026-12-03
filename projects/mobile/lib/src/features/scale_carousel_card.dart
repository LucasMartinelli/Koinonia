import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/scale_confirmation.dart';
import 'date_format.dart';
import '../shared/app_icons.dart';

/// Cartão editorial de escala com resposta inline. A data vira um bloco
/// tipográfico próprio; confirmação, recusa, conflito e atualização têm
/// tratamentos textualmente distintos — nunca apenas cor.
class ScaleCarouselCard extends ConsumerWidget {
  const ScaleCarouselCard({
    super.key,
    required this.scale,
    this.compact = false,
  });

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
    final declined =
        state is ScaleDeclined || scale.response == ScaleResponse.recusada;
    final foreground = confirmed ? colors.onInverseSurface : colors.onSurface;
    final secondary = confirmed
        ? colors.onInverseSurface.withValues(alpha: 0.72)
        : kds.textSecondary;
    final notifier = ref.read(scaleConfirmationProvider(scale.id).notifier);

    void confirm() => notifier.confirm(shouldFail: shouldFail);
    void decline() => notifier.decline(shouldFail: shouldFail);

    return AnimatedContainer(
      duration: KdsMotion.moderate,
      curve: KdsMotion.entrance,
      decoration: BoxDecoration(
        color: confirmed ? kds.surfaceInverse : colors.surface,
        borderRadius: BorderRadius.circular(24),
        border: confirmed
            ? null
            : Border.all(color: kds.borderSubtle.withValues(alpha: 0.7)),
        boxShadow: [
          BoxShadow(
            color: kds.surfaceInverse.withValues(
              alpha: confirmed ? 0.16 : 0.055,
            ),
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
                    color: confirmed
                        ? colors.onInverseSurface.withValues(alpha: 0.10)
                        : kds.surfaceMuted,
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
                        style: textTheme.labelSmall?.copyWith(
                          color: secondary,
                          fontSize: 10.5,
                        ),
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
                        style: textTheme.titleMedium?.copyWith(
                          color: foreground,
                          height: 1.16,
                          letterSpacing: -0.2,
                        ),
                      ),
                      const SizedBox(height: 5),
                      Text(
                        '${scale.groupName} · ${scale.role}',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: textTheme.bodySmall?.copyWith(color: secondary),
                      ),
                      const SizedBox(height: 3),
                      Text(
                        scale.unitName,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: textTheme.bodySmall?.copyWith(
                          color: secondary,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      const SizedBox(height: 3),
                      Text(
                        '${formatTime(scale.start)} · ${l10n.servingArrivalTime(formatTime(scale.callTime))}',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: textTheme.bodySmall?.copyWith(color: secondary),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            if (scale.changedByLeader && !confirmed && !declined) ...[
              const SizedBox(height: 12),
              _WarningStrip(message: l10n.servingScaleChanged),
            ],
            SizedBox(height: compact ? 12 : 16),
            switch (state) {
              ScaleSending(response: final response) => KdsPrimaryButton(
                label: response == ScaleResponse.confirmada
                    ? l10n.servingConfirmPresence
                    : l10n.servingDecline,
                loadingLabel: l10n.servingSending,
                loading: true,
                onPressed: null,
              ),
              ScaleConfirmed() => _StatusFooter(
                label: l10n.servingConfirmed,
                icon: AppIcons.checkCircleFill,
                positive: true,
              ),
              ScaleDeclined() => _StatusFooter(
                label: l10n.servingDeclined,
                icon: AppIcons.calendarX,
                positive: false,
              ),
              ScaleConnectionError(afterSend: final afterSend) => Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  KdsNotice(
                    flavor: KdsNoticeFlavor.danger,
                    title: l10n.servingConnectionErrorTitle,
                    message: afterSend
                        ? l10n.servingAfterSendError
                        : l10n.servingConnectionError,
                  ),
                  const SizedBox(height: 10),
                  KdsPrimaryButton(
                    label: l10n.servingRetry,
                    onPressed: confirm,
                  ),
                ],
              ),
              ScaleOutdated() => Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  _WarningStrip(message: l10n.servingScaleOutdated),
                  const SizedBox(height: 10),
                  KdsPrimaryButton(
                    label: l10n.servingUpdateScale,
                    onPressed: notifier.refreshScale,
                  ),
                ],
              ),
              ScaleRefreshing() => KdsPrimaryButton(
                label: l10n.servingUpdateScale,
                loadingLabel: l10n.commonLoading,
                loading: true,
                onPressed: null,
              ),
              ScaleAccessDenied() => KdsNotice(
                flavor: KdsNoticeFlavor.info,
                message: l10n.servingAccessDenied,
              ),
              ScaleCancelled() => KdsNotice(
                flavor: KdsNoticeFlavor.warning,
                message: l10n.servingCancelled,
              ),
              ScaleIdle() =>
                confirmed
                    ? _StatusFooter(
                        label: l10n.servingConfirmed,
                        icon: AppIcons.checkCircleFill,
                        positive: true,
                      )
                    : Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          KdsPrimaryButton(
                            label: l10n.servingConfirmPresence,
                            onPressed: confirm,
                          ),
                          const SizedBox(height: 8),
                          KdsSecondaryButton(
                            label: l10n.servingDecline,
                            onPressed: decline,
                          ),
                        ],
                      ),
            },
          ],
        ),
      ),
    );
  }
}

class _WarningStrip extends StatelessWidget {
  const _WarningStrip({required this.message});

  final String message;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
      decoration: BoxDecoration(
        color: kds.statusWarning,
        borderRadius: BorderRadius.circular(14),
      ),
      child: Row(
        children: [
          Icon(AppIcons.warningFill, size: 17, color: kds.textOnAccent),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              message,
              maxLines: 3,
              style: Theme.of(context).textTheme.bodySmall
                  ?.copyWith(color: kds.textOnAccent),
            ),
          ),
        ],
      ),
    );
  }
}

class _StatusFooter extends StatelessWidget {
  const _StatusFooter({
    required this.label,
    required this.icon,
    required this.positive,
  });

  final String label;
  final IconData icon;
  final bool positive;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    final kds = Kds.of(context);
    final color = positive ? kds.statusSuccess : kds.textSecondary;
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Icon(icon, size: 21, color: color),
        const SizedBox(width: 8),
        Flexible(
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.labelLarge?.copyWith(
              color: positive ? colors.onInverseSurface : colors.onSurface,
            ),
          ),
        ),
      ],
    );
  }
}

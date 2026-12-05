import 'package:flutter/services.dart' show HapticFeedback;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/scale_confirmation.dart';
import 'date_format.dart';
import '../shared/app_icons.dart';

/// Cartão compacto de escala com resposta inline. A data vira uma pequena
/// cápsula de data em destaque e os estados
/// continuam explícitos em texto, nunca apenas cromáticos.
class ScaleCarouselCard extends ConsumerWidget {
  const ScaleCarouselCard({
    super.key,
    required this.scale,
    this.compact = false,
    this.onSettled,
    this.eyebrow,
  });

  final ScaleAssignment scale;
  final bool compact;

  /// Rótulo editorial pequeno no topo do cartão (ex.: "Sua próxima escala").
  /// Permite que o cartão carregue o contexto da seção, eliminando um título
  /// externo permanente na composição da Home.
  final String? eyebrow;

  /// Notifica quando uma resposta termina em confirmação/recusa. A Home usa
  /// esse sinal para manter o feedback visível por um instante e só então
  /// revelar a próxima pendência — sem descartar a transição de confirmação.
  final ValueChanged<ScaleResponse>? onSettled;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final state = ref.watch(scaleConfirmationProvider(scale.id));
    ref.listen(scaleConfirmationProvider(scale.id), (previous, next) {
      final settled = next is ScaleConfirmed && previous is! ScaleConfirmed
          ? ScaleResponse.confirmada
          : next is ScaleDeclined && previous is! ScaleDeclined
          ? ScaleResponse.recusada
          : null;
      if (settled != null) {
        // Confirmação é o momento central do app: o impacto médio ancora o
        // pop visual do selo no corpo — feedback físico completo, não só
        // visual. A recusa é mais leve, sem celebrar o "não".
        if (settled == ScaleResponse.confirmada) {
          HapticFeedback.mediumImpact();
        } else {
          HapticFeedback.selectionClick();
        }
        onSettled?.call(settled);
      }
    });
    final shouldFail = ref.watch(simulateFailureProvider);
    final colors = Theme.of(context).colorScheme;
    final kds = Kds.of(context);
    final confirmed = state is ScaleConfirmed || scale.confirmed;
    final declined =
        state is ScaleDeclined || scale.response == ScaleResponse.recusada;
    final notifier = ref.read(scaleConfirmationProvider(scale.id).notifier);

    void confirm() => notifier.confirm(shouldFail: shouldFail);
    void decline() => notifier.decline(shouldFail: shouldFail);

    final footer = switch (state) {
      ScaleSending(response: final response) => KeyedSubtree(
        key: ValueKey('sending-${response.name}'),
        child: KdsPrimaryButton(
          label: response == ScaleResponse.confirmada
              ? l10n.servingConfirmPresence
              : l10n.servingDecline,
          loadingLabel: l10n.servingSending,
          loading: true,
          compact: true,
          onPressed: null,
        ),
      ),
      ScaleConfirmed() => KeyedSubtree(
        key: const ValueKey('confirmed'),
        child: _StatusFooter(
          label: l10n.servingConfirmed,
          icon: AppIcons.checkCircleFill,
          positive: true,
          celebrate: true,
        ),
      ),
      ScaleDeclined() => KeyedSubtree(
        key: const ValueKey('declined'),
        child: _StatusFooter(
          label: l10n.servingDeclined,
          icon: AppIcons.calendarX,
          positive: false,
        ),
      ),
      ScaleConnectionError(
        afterSend: final afterSend,
        response: final response,
      ) =>
        KeyedSubtree(
          key: const ValueKey('connection-error'),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              KdsNotice(
                flavor: KdsNoticeFlavor.danger,
                title: l10n.servingConnectionErrorTitle,
                message: afterSend
                    ? l10n.servingAfterSendError
                    : l10n.servingConnectionError,
              ),
              const SizedBox(height: 8),
              // O retry repete a intenção original do usuário — confirmar ou
              // recusar — nunca a ação oposta. O envio é idempotente.
              KdsPrimaryButton(
                label: l10n.servingRetry,
                compact: true,
                onPressed: response == ScaleResponse.confirmada
                    ? confirm
                    : decline,
              ),
            ],
          ),
        ),
      ScaleRefreshError() => KeyedSubtree(
        key: const ValueKey('refresh-error'),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            KdsNotice(
              flavor: KdsNoticeFlavor.danger,
              title: l10n.servingConnectionErrorTitle,
              message: l10n.servingRefreshError,
            ),
            const SizedBox(height: 8),
            KdsPrimaryButton(
              label: l10n.servingRetry,
              compact: true,
              onPressed: notifier.refreshScale,
            ),
          ],
        ),
      ),
      ScaleOutdated() => KeyedSubtree(
        key: const ValueKey('outdated'),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _WarningStrip(message: l10n.servingScaleOutdated),
            const SizedBox(height: 8),
            KdsPrimaryButton(
              label: l10n.servingUpdateScale,
              compact: true,
              onPressed: notifier.refreshScale,
            ),
          ],
        ),
      ),
      ScaleRefreshing() => KeyedSubtree(
        key: const ValueKey('refreshing'),
        child: KdsPrimaryButton(
          label: l10n.servingUpdateScale,
          loadingLabel: l10n.commonLoading,
          loading: true,
          compact: true,
          onPressed: null,
        ),
      ),
      ScaleAccessDenied() => KeyedSubtree(
        key: const ValueKey('denied'),
        child: KdsNotice(
          flavor: KdsNoticeFlavor.info,
          message: l10n.servingAccessDenied,
        ),
      ),
      ScaleCancelled() => KeyedSubtree(
        key: const ValueKey('cancelled'),
        child: KdsNotice(
          flavor: KdsNoticeFlavor.warning,
          message: l10n.servingCancelled,
        ),
      ),
      ScaleIdle() => KeyedSubtree(
        key: ValueKey(confirmed ? 'idle-confirmed' : 'idle-pending'),
        child: confirmed
            ? _StatusFooter(
                label: l10n.servingConfirmed,
                icon: AppIcons.checkCircleFill,
                positive: true,
              )
            : Row(
                children: [
                  Expanded(
                    flex: 62,
                    child: KdsPrimaryButton(
                      label: l10n.servingConfirmPresence,
                      compact: true,
                      onPressed: confirm,
                    ),
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    flex: 38,
                    child: KdsTextButton(
                      label: MediaQuery.sizeOf(context).width < 380
                          ? l10n.servingDeclineShort
                          : l10n.servingDecline,
                      compact: true,
                      onPressed: decline,
                    ),
                  ),
                ],
              ),
      ),
    };

    return AnimatedSize(
      duration: KdsMotion.duration(context, KdsMotion.moderate),
      // O encolhimento do cartão celebrado usa mola: a superfície comprime
      // com física em vez de deslizar linear — o corpo lê o "assentar" da
      // confirmação. Overshoot mínimo do snappy é seguro aqui porque a
      // geometria final é compacta e nada escapa da borda.
      curve: KdsMotion.snappyCurve,
      alignment: Alignment.topCenter,
      child: AnimatedContainer(
        duration: KdsMotion.duration(context, KdsMotion.moderate),
        curve: KdsMotion.entrance,
        decoration: BoxDecoration(
          color: confirmed ? kds.surfaceInverse : Kds.surfaceRaised(context),
          borderRadius: BorderRadius.circular(18),
          border: confirmed
              ? null
              : Border.all(color: kds.borderSubtle.withValues(alpha: 0.44)),
          boxShadow: [
            BoxShadow(
              color: kds.surfaceInverse.withValues(
                alpha: confirmed
                    ? (Theme.of(context).brightness == Brightness.dark
                          ? 0.18
                          : 0.11)
                    : (Theme.of(context).brightness == Brightness.dark
                          ? 0.05
                          : 0.045),
              ),
              blurRadius: confirmed ? 16 : 12,
              offset: const Offset(0, 6),
            ),
            BoxShadow(
              color: kds.surfaceInverse.withValues(
                alpha: Theme.of(context).brightness == Brightness.dark
                    ? 0.08
                    : 0.035,
              ),
              blurRadius: 2,
              offset: const Offset(0, 1),
            ),
          ],
        ),
        clipBehavior: Clip.antiAlias,
        child: Stack(
          children: [
            if (confirmed && compact)
              Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: 14,
                  vertical: 11,
                ),
                child: _CompactConfirmedContent(scale: scale),
              )
            else
              Padding(
                padding: const EdgeInsets.all(15),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    if (eyebrow != null) ...[
                      Text(
                        eyebrow!,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: Theme.of(context).textTheme.labelMedium?.copyWith(
                          color: confirmed
                              ? colors.onInverseSurface.withValues(alpha: 0.76)
                              : colors.onSurface,
                          fontWeight: FontWeight.w700,
                          fontSize: 12.5,
                          height: 1.15,
                        ),
                      ),
                      const SizedBox(height: 9),
                    ],
                    _ScaleHeader(scale: scale, confirmed: confirmed),
                    if (scale.changedByLeader && !confirmed && !declined) ...[
                      const SizedBox(height: 10),
                      _WarningStrip(message: l10n.servingScaleChanged),
                    ],
                    SizedBox(height: compact ? 11 : 14),
                    AnimatedSwitcher(
                      duration: KdsMotion.duration(context, KdsMotion.quick),
                      // Entrada com mola: o rodapé de status sobe alguns
                      // pontos além da posição final antes de assentar —
                      // confirmação que chega com corpo, não com corte.
                      switchInCurve: KdsMotion.bouncyCurve,
                      switchOutCurve: KdsMotion.exit,
                      transitionBuilder: (child, animation) => FadeTransition(
                        opacity: animation,
                        child: SlideTransition(
                          position: Tween<Offset>(
                            begin: const Offset(0, 0.08),
                            end: Offset.zero,
                          ).animate(animation),
                          child: child,
                        ),
                      ),
                      child: footer,
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _CompactConfirmedContent extends StatelessWidget {
  const _CompactConfirmedContent({required this.scale});

  final ScaleAssignment scale;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final colors = Theme.of(context).colorScheme;
    final foreground = colors.onInverseSurface;
    final secondary = foreground.withValues(alpha: 0.74);

    return Row(
      children: [
        Container(
          width: 40,
          height: 48,
          decoration: BoxDecoration(
            color: foreground.withValues(alpha: 0.105),
            borderRadius: BorderRadius.circular(12),
          ),
          alignment: Alignment.center,
          child: Icon(
            AppIcons.checkCircleFill,
            size: 21,
            color: foreground,
          ),
        ),
        const SizedBox(width: 11),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                '${scale.groupName} · ${scale.role}'.toUpperCase(),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: Theme.of(context).textTheme.labelSmall?.copyWith(
                  color: secondary,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 0.8,
                  fontSize: 12,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                scale.serviceTitle,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: Theme.of(context).textTheme.titleSmall
                    ?.copyWith(color: foreground, fontSize: 15.5, height: 1.14),
              ),
              const SizedBox(height: 3),
              Text(
                '${l10n.servingConfirmed} · ${formatDayNumber(scale.start)} ${formatMonthAbbrev(scale.start)} · ${formatTime(scale.start)}',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: Theme.of(context).textTheme.bodySmall
                    ?.copyWith(color: secondary, fontSize: 12, height: 1.2),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _ScaleHeader extends StatelessWidget {
  const _ScaleHeader({required this.scale, required this.confirmed});

  final ScaleAssignment scale;
  final bool confirmed;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final textTheme = Theme.of(context).textTheme;
    final foreground = confirmed ? colors.onInverseSurface : colors.onSurface;
    final secondary = confirmed
        ? colors.onInverseSurface.withValues(alpha: 0.74)
        : kds.textSecondary;

    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _DateCapsule(scale: scale, confirmed: confirmed),
        const SizedBox(width: 13),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                '${scale.groupName} · ${scale.role}'.toUpperCase(),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: textTheme.labelSmall?.copyWith(
                  color: confirmed
                      ? colors.onInverseSurface.withValues(alpha: 0.72)
                      : kds.textSecondary,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 0.65,
                  fontSize: 12,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                scale.serviceTitle,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: textTheme.titleLarge?.copyWith(
                  color: foreground,
                  fontSize: 18.5,
                  height: 1.1,
                  letterSpacing: -0.35,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                scale.unitName,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: textTheme.bodySmall?.copyWith(
                  color: secondary,
                  fontWeight: FontWeight.w700,
                  height: 1.22,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                '${formatTime(scale.start)} · ${l10n.servingArrivalTime(formatTime(scale.callTime))}',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: textTheme.bodySmall?.copyWith(
                  color: secondary,
                  height: 1.22,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _DateCapsule extends StatelessWidget {
  const _DateCapsule({required this.scale, required this.confirmed});

  final ScaleAssignment scale;
  final bool confirmed;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 2),
      child: KdsDateMark(
        day: formatDayNumber(scale.start),
        month: formatMonthAbbrev(scale.start),
        tone: confirmed ? KdsDateMarkTone.inverse : KdsDateMarkTone.accent,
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
    // Aviso em tinta clara: duas áreas plenas de ouro no mesmo cartão
    // competiam entre si. O triângulo
    // e o texto mantêm a semântica de alerta sem gastar o acento duas vezes.
    final foreground = Theme.of(context).colorScheme.onSurface;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 8),
      decoration: BoxDecoration(
        color: kds.statusWarning.withValues(alpha: 0.16),
        borderRadius: BorderRadius.circular(10),
      ),
      child: Row(
        children: [
          Icon(AppIcons.warningFill, size: 16, color: foreground),
          const SizedBox(width: 7),
          Expanded(
            child: Text(
              message,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                color: foreground,
                fontWeight: FontWeight.w700,
                height: 1.25,
              ),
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
    this.celebrate = false,
  });

  final String label;
  final IconData icon;
  final bool positive;
  final bool celebrate;

  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    final kds = Kds.of(context);
    final foreground = positive ? colors.onInverseSurface : colors.onSurface;
    final badge = Container(
      width: 25,
      height: 25,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: positive
            ? colors.onInverseSurface.withValues(alpha: 0.14)
            : kds.textSecondary.withValues(alpha: 0.10),
      ),
      alignment: Alignment.center,
      child: Icon(
        icon,
        size: 16,
        color: positive ? colors.onInverseSurface : kds.textSecondary,
      ),
    );
    return SizedBox(
      height: 34,
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          celebrate ? KdsPopIn(child: badge) : badge,
          const SizedBox(width: 8),
          Flexible(
            child: Text(
              label,
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.labelMedium
                  ?.copyWith(color: foreground, fontWeight: FontWeight.bold),
            ),
          ),
        ],
      ),
    );
  }
}

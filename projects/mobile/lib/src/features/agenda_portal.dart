import 'package:go_router/go_router.dart';
import 'package:heroine/heroine.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../shared/app_icons.dart';
import 'date_format.dart';

/// Destaque contextual da Agenda — não um hero permanente. Ele só entra em
/// cena quando há uma responsabilidade ou ação relevante e acrescenta papel,
/// horário de chegada e caminho de resposta que a linha do tempo não carrega.
class AgendaNextFocus extends StatefulWidget {
  const AgendaNextFocus({
    super.key,
    required this.item,
    required this.scale,
    required this.primaryUnitId,
    this.onDirections,
    this.onRemind,
    this.onShare,
  });

  final AgendaItem item;
  final ScaleAssignment scale;
  final String primaryUnitId;
  final VoidCallback? onDirections;
  final VoidCallback? onRemind;
  final VoidCallback? onShare;

  @override
  State<AgendaNextFocus> createState() => _AgendaNextFocusState();
}

class _AgendaNextFocusState extends State<AgendaNextFocus> {
  var _reminded = false;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final away =
        (widget.item.locationUnitId ?? widget.item.organizerUnitId) !=
        widget.primaryUnitId;

    return Heroine(
      tag: 'agenda-event-${widget.item.id}',
      motion: KdsMotion.springSnappy,
      child: Container(
        decoration: BoxDecoration(
          color: Kds.surfaceRaised(context),
          borderRadius: BorderRadius.circular(kds.radiusCard),
          border: Border.all(color: kds.borderSubtle.withValues(alpha: 0.66)),
          boxShadow: [
            BoxShadow(
              color: kds.surfaceInverse.withValues(alpha: 0.045),
              blurRadius: 18,
              offset: const Offset(0, 8),
            ),
          ],
        ),
        clipBehavior: Clip.antiAlias,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            KdsPressable(
              semanticLabel:
                  '${l10n.agendaNextResponsibility}, ${widget.item.title}, ${formatDateLong(widget.item.start)}, ${formatTime(widget.item.start)}',
              focusBorderRadius: BorderRadius.circular(kds.radiusCard),
              onPressed: () =>
                  context.push('/evento/${widget.item.id}?hero=agenda'),
              child: Padding(
                padding: const EdgeInsets.fromLTRB(12, 12, 12, 10),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _FocusDateMark(date: widget.item.start),
                    const SizedBox(width: 11),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            widget.item.title,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: Theme.of(context).textTheme.titleSmall
                                ?.copyWith(
                                  fontSize: 16,
                                  height: 1.16,
                                  letterSpacing: -0.2,
                                  fontWeight: FontWeight.w700,
                                ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            [
                              formatDateCompact(widget.item.start),
                              formatTime(widget.item.start),
                              widget.item.location ?? widget.item.unitLabel,
                            ].join(' · '),
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: Theme.of(context).textTheme.bodySmall
                                ?.copyWith(
                                  color: kds.textSecondary,
                                  height: 1.28,
                                ),
                          ),
                          const SizedBox(height: 7),
                          Row(
                            children: [
                              Icon(
                                AppIcons.handHeart,
                                size: 14,
                                color: kds.brandActionWarm,
                              ),
                              const SizedBox(width: 5),
                              Expanded(
                                child: Text(
                                  '${l10n.agendaYouServe} · ${widget.scale.role} · ${l10n.servingArrivalTime(formatTime(widget.scale.callTime))}',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: Theme.of(context).textTheme.labelSmall
                                      ?.copyWith(
                                        color: colors.onSurface,
                                        fontSize: 12,
                                        fontWeight: FontWeight.w700,
                                      ),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            Container(
              height: 1,
              color: kds.borderSubtle.withValues(alpha: 0.48),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(10, 8, 10, 9),
              child: Row(
                children: [
                  Expanded(
                    child: _FocusTextAction(
                      label: widget.scale.response == ScaleResponse.pendente
                          ? l10n.agendaRespondScale
                          : l10n.agendaDetails,
                      primary: widget.scale.response == ScaleResponse.pendente,
                      onPressed: () {
                        if (widget.scale.response == ScaleResponse.pendente) {
                          context.go('/servicos');
                        } else {
                          context.push('/evento/${widget.item.id}?hero=agenda');
                        }
                      },
                    ),
                  ),
                  if (away) ...[
                    const SizedBox(width: 6),
                    _FocusIconAction(
                      icon: AppIcons.mapPin,
                      semanticLabel: l10n.agendaDirections,
                      onPressed: widget.onDirections,
                    ),
                  ],
                  const SizedBox(width: 6),
                  _FocusIconAction(
                    icon: _reminded ? AppIcons.bellRinging : AppIcons.bell,
                    active: _reminded,
                    semanticLabel: l10n.agendaRemind,
                    onPressed: () {
                      setState(() => _reminded = !_reminded);
                      if (_reminded) widget.onRemind?.call();
                    },
                  ),
                  const SizedBox(width: 6),
                  _FocusIconAction(
                    icon: AppIcons.shareNetwork,
                    semanticLabel: l10n.eventShare,
                    onPressed: widget.onShare,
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

class _FocusDateMark extends StatelessWidget {
  const _FocusDateMark({required this.date});

  final DateTime date;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    return Container(
      width: 44,
      height: 50,
      decoration: BoxDecoration(
        color: kds.surfaceMuted,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: kds.borderSubtle.withValues(alpha: 0.56)),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(
            formatDayNumber(date),
            style: TextStyle(
              fontFamily: kds.fontFamilyDisplay,
              fontSize: 19,
              height: 0.95,
              fontWeight: FontWeight.bold,
              letterSpacing: -0.55,
              color: Theme.of(context).colorScheme.onSurface,
              fontFeatures: const [FontFeature.tabularFigures()],
            ),
          ),
          const SizedBox(height: 2),
          Text(
            formatMonthAbbrev(date).toUpperCase(),
            style: Theme.of(context).textTheme.labelSmall?.copyWith(
              color: Kds.of(context).textSecondary,
              fontSize: 12,
              height: 1,
              letterSpacing: 0.7,
              fontWeight: FontWeight.w800,
            ),
          ),
        ],
      ),
    );
  }
}

class _FocusTextAction extends StatelessWidget {
  const _FocusTextAction({
    required this.label,
    required this.primary,
    required this.onPressed,
  });

  final String label;
  final bool primary;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final interactive = Kds.interactiveColor(context);
    return KdsPressable(
      semanticLabel: label,
      focusBorderRadius: BorderRadius.circular(8),
      onPressed: onPressed,
      child: AnimatedContainer(
        duration: KdsMotion.quick,
        constraints: const BoxConstraints(minHeight: 36),
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
        decoration: BoxDecoration(
          color: primary ? interactive : interactive.withValues(alpha: 0.065),
          borderRadius: BorderRadius.circular(8),
          border: primary
              ? null
              : Border.all(color: interactive.withValues(alpha: 0.18)),
        ),
        child: Align(
          alignment: Alignment.center,
          widthFactor: 1,
          heightFactor: 1,
          child: Text(
            label,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: Theme.of(context).textTheme.labelMedium?.copyWith(
              color: primary ? Colors.white : interactive,
              fontSize: 12.5,
              fontWeight: FontWeight.w800,
            ),
          ),
        ),
      ),
    );
  }
}

class _FocusIconAction extends StatelessWidget {
  const _FocusIconAction({
    required this.icon,
    required this.semanticLabel,
    this.onPressed,
    this.active = false,
  });

  final IconData icon;
  final String semanticLabel;
  final VoidCallback? onPressed;
  final bool active;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final interactive = Kds.interactiveColor(context);
    return KdsPressable(
      semanticLabel: semanticLabel,
      scale: 0.92,
      focusBorderRadius: BorderRadius.circular(8),
      onPressed: onPressed,
      child: AnimatedContainer(
        duration: KdsMotion.quick,
        width: 40,
        height: 40,
        decoration: BoxDecoration(
          color: active
              ? interactive.withValues(alpha: 0.10)
              : kds.surfaceMuted,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(
            color: active
                ? interactive.withValues(alpha: 0.24)
                : kds.borderSubtle.withValues(alpha: 0.46),
          ),
        ),
        child: AnimatedSwitcher(
          duration: KdsMotion.quick,
          transitionBuilder: (child, animation) => ScaleTransition(
            scale: Tween<double>(begin: 0.6, end: 1).animate(
              CurvedAnimation(parent: animation, curve: KdsMotion.poppyCurve),
            ),
            child: FadeTransition(opacity: animation, child: child),
          ),
          child: Icon(
            icon,
            key: ValueKey(icon),
            size: 17,
            color: active ? interactive : kds.textSecondary,
          ),
        ),
      ),
    );
  }
}

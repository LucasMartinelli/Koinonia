import 'package:go_router/go_router.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../shared/app_icons.dart';
import 'agenda_time_ribbon.dart';
import 'date_format.dart';

/// Item da espinha temporal. Não é um card: é uma linha de agenda com uma
/// coluna temporal estável, um marcador semântico e conteúdo editorial denso.
/// Eventos especiais recebem uma pequena capa; recorrentes permanecem compactos.
class AgendaItemCard extends StatelessWidget {
  const AgendaItemCard({
    super.key,
    required this.item,
    this.scale,
    this.personalLabel,
    this.away = false,
    this.connectsNext = true,
  });

  final AgendaItem item;
  final ScaleAssignment? scale;
  final String? personalLabel;
  final bool away;
  final bool connectsNext;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kindLabel = switch (item.kind) {
      'culto' => l10n.kindService,
      'ensaio' => l10n.kindRehearsal,
      _ => l10n.kindEvent,
    };
    final semantic = [
      kindLabel,
      item.title,
      formatDateLong(item.start),
      formatTime(item.start),
      item.unitLabel,
      if (item.cancelled) l10n.eventCancelled,
      ?personalLabel,
    ].join(', ');

    return KdsPressable(
      semanticLabel: semantic,
      focusBorderRadius: BorderRadius.circular(10),
      onPressed: () => context.push('/evento/${item.id}'),
      child: _TimelineAgendaItem(
        item: item,
        scale: scale,
        kindLabel: kindLabel,
        personalLabel: personalLabel,
        away: away,
        connectsNext: connectsNext,
      ),
    );
  }
}

class _TimelineAgendaItem extends StatelessWidget {
  const _TimelineAgendaItem({
    required this.item,
    required this.scale,
    required this.kindLabel,
    this.personalLabel,
    this.away = false,
    this.connectsNext = true,
  });

  final AgendaItem item;
  final ScaleAssignment? scale;
  final String kindLabel;
  final String? personalLabel;
  final bool away;
  final bool connectsNext;

  bool get _isSpecial =>
      item.kind == 'evento' && item.recurrence == null && !item.cancelled;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final end = item.end;
    final sameDayEnd =
        end != null && agendaDateOnly(end) == agendaDateOnly(item.start);
    final endText = end == null
        ? null
        : sameDayEnd
        ? '– ${formatTime(end)}'
        : '– ${formatTime(end)} ${formatWeekdayAbbrev(end)}';
    final locationText =
        item.location == null || item.location == item.unitLabel
        ? item.unitLabel
        : '${item.unitLabel} · ${item.location}';
    final special = _isSpecial;

    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          SizedBox(
            width: 48,
            child: Padding(
              padding: const EdgeInsets.only(top: 2),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text(
                    formatTime(item.start),
                    style: Theme.of(context).textTheme.labelMedium?.copyWith(
                      fontSize: 13,
                      height: 1.1,
                      fontWeight: FontWeight.w800,
                      color: item.cancelled
                          ? kds.textSecondary
                          : colors.onSurface,
                      fontFeatures: const [FontFeature.tabularFigures()],
                    ),
                  ),
                  if (endText != null) ...[
                    const SizedBox(height: 2),
                    Text(
                      endText,
                      textAlign: TextAlign.right,
                      style: Theme.of(context).textTheme.labelSmall?.copyWith(
                        color: kds.textSecondary.withValues(alpha: 0.78),
                        fontSize: 9.5,
                        height: 1.1,
                        fontWeight: FontWeight.w600,
                        fontFeatures: const [FontFeature.tabularFigures()],
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
          SizedBox(
            width: 30,
            child: Column(
              children: [
                Padding(
                  padding: const EdgeInsets.only(top: 1),
                  child: _AgendaKindMarker(
                    icon: _kindIcon(item.kind),
                    personal: personalLabel != null,
                    cancelled: item.cancelled,
                    special: special,
                  ),
                ),
                if (connectsNext)
                  Expanded(
                    child: Center(
                      child: Container(
                        width: 1,
                        margin: const EdgeInsets.only(top: 4),
                        color: kds.borderSubtle.withValues(alpha: 0.60),
                      ),
                    ),
                  ),
              ],
            ),
          ),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        SizedBox(
                          height: 18,
                          child: Row(
                            children: [
                              Flexible(
                                child: Text(
                                  kindLabel,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: Theme.of(context).textTheme.labelSmall
                                      ?.copyWith(
                                        color: kds.textSecondary,
                                        fontSize: 11.5,
                                        height: 1,
                                        fontWeight: FontWeight.w700,
                                      ),
                                ),
                              ),
                              if (personalLabel != null) ...[
                                const SizedBox(width: 6),
                                _InlineServeBadge(label: personalLabel!),
                              ],
                              if (item.cancelled) ...[
                                const SizedBox(width: 6),
                                Text(
                                  l10n.eventCancelled,
                                  maxLines: 1,
                                  style: Theme.of(context).textTheme.labelSmall
                                      ?.copyWith(
                                        color: kds.statusDanger,
                                        fontSize: 10.5,
                                        height: 1,
                                        fontWeight: FontWeight.w800,
                                      ),
                                ),
                              ],
                            ],
                          ),
                        ),
                        Text(
                          item.title,
                          maxLines: special ? 2 : 1,
                          overflow: TextOverflow.ellipsis,
                          style: Theme.of(context).textTheme.titleSmall
                              ?.copyWith(
                                fontSize: special ? 16.5 : 15.5,
                                height: 1.18,
                                letterSpacing: -0.2,
                                fontWeight: FontWeight.w700,
                                color: item.cancelled
                                    ? kds.textSecondary
                                    : colors.onSurface,
                                decoration: item.cancelled
                                    ? TextDecoration.lineThrough
                                    : null,
                                decorationColor: kds.textSecondary,
                              ),
                        ),
                        const SizedBox(height: 3),
                        Row(
                          children: [
                            if (away) ...[
                              Icon(
                                AppIcons.mapPin,
                                size: 12,
                                color: Kds.interactiveColor(context),
                              ),
                              const SizedBox(width: 3),
                            ],
                            Expanded(
                              child: Text(
                                locationText,
                                maxLines: special ? 2 : 1,
                                overflow: TextOverflow.ellipsis,
                                style: Theme.of(context).textTheme.bodySmall
                                    ?.copyWith(
                                      color: away
                                          ? Kds.interactiveColor(context)
                                          : kds.textSecondary,
                                      fontSize: 12.3,
                                      height: 1.2,
                                      fontWeight: away
                                          ? FontWeight.w700
                                          : FontWeight.w500,
                                    ),
                              ),
                            ),
                          ],
                        ),
                        if (scale != null) ...[
                          const SizedBox(height: 5),
                          Row(
                            children: [
                              Icon(
                                AppIcons.handHeart,
                                size: 13,
                                color: scale!.changedByLeader
                                    ? kds.statusWarning
                                    : kds.brandActionWarm,
                              ),
                              const SizedBox(width: 4),
                              Expanded(
                                child: Text(
                                  '${scale!.role} · ${l10n.servingArrivalTime(formatTime(scale!.callTime))}${scale!.changedByLeader ? ' · ${l10n.servingScaleUpdatedShort}' : ''}',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: Theme.of(context).textTheme.labelSmall
                                      ?.copyWith(
                                        color: colors.onSurface,
                                        fontSize: 11.5,
                                        height: 1,
                                        fontWeight: FontWeight.w700,
                                      ),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ],
                    ),
                  ),
                  if (special) ...[
                    const SizedBox(width: 10),
                    Padding(
                      padding: const EdgeInsets.only(top: 18),
                      child: _SpecialEventMark(icon: _kindIcon(item.kind)),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

IconData _kindIcon(String kind) => switch (kind) {
  'culto' => AppIcons.church,
  'ensaio' => AppIcons.musicNotes,
  _ => AppIcons.ticket,
};

/// Marca editorial discreta para eventos especiais. A diferença é
/// composicional — pequena capa tipográfica, filete quente e ícone — sem
/// transformar uma exceção em um bloco saturado disputando com a agenda.
class _SpecialEventMark extends StatelessWidget {
  const _SpecialEventMark({required this.icon});

  final IconData icon;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    return Container(
      width: 40,
      height: 50,
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            kds.surfaceInverse.withValues(alpha: 0.105),
            Kds.interactiveColor(context).withValues(alpha: 0.045),
          ],
        ),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: Kds.interactiveColor(context).withValues(alpha: 0.16),
        ),
      ),
      child: Stack(
        children: [
          Positioned(
            top: 7,
            bottom: 7,
            right: 6,
            width: 2,
            child: DecoratedBox(
              decoration: BoxDecoration(
                color: kds.brandAccent.withValues(alpha: 0.72),
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          ),
          Center(
            child: Padding(
              padding: const EdgeInsets.only(right: 5),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    icon,
                    size: 13,
                    color: colors.onSurface.withValues(alpha: 0.72),
                  ),
                  const SizedBox(height: 6),
                  Container(
                    width: 13,
                    height: 1.5,
                    decoration: BoxDecoration(
                      color: colors.onSurface.withValues(alpha: 0.24),
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                  const SizedBox(height: 3),
                  Container(
                    width: 8,
                    height: 1.5,
                    decoration: BoxDecoration(
                      color: colors.onSurface.withValues(alpha: 0.16),
                      borderRadius: BorderRadius.circular(2),
                    ),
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

class _AgendaKindMarker extends StatelessWidget {
  const _AgendaKindMarker({
    required this.icon,
    required this.personal,
    required this.cancelled,
    required this.special,
  });

  final IconData icon;
  final bool personal;
  final bool cancelled;
  final bool special;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final markerColor = cancelled
        ? kds.statusDanger.withValues(alpha: 0.10)
        : personal
        ? kds.brandAccent.withValues(alpha: 0.18)
        : special
        ? Kds.interactiveColor(context).withValues(alpha: 0.08)
        : kds.surfaceMuted;

    return Container(
      width: 21,
      height: 21,
      decoration: BoxDecoration(
        color: markerColor,
        borderRadius: BorderRadius.circular(7),
        border: Border.all(
          color: cancelled
              ? kds.statusDanger.withValues(alpha: 0.38)
              : personal
              ? kds.brandAccent.withValues(alpha: 0.38)
              : kds.borderSubtle.withValues(alpha: 0.58),
        ),
      ),
      child: Icon(
        icon,
        size: 11.5,
        color: cancelled
            ? kds.statusDanger
            : personal
            ? colors.onSurface
            : kds.textSecondary,
      ),
    );
  }
}

class _InlineServeBadge extends StatelessWidget {
  const _InlineServeBadge({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2.5),
      decoration: BoxDecoration(
        color: kds.brandAccent.withValues(alpha: 0.18),
        borderRadius: BorderRadius.circular(6),
        border: Border.all(color: kds.brandAccent.withValues(alpha: 0.30)),
      ),
      child: Text(
        label,
        maxLines: 1,
        style: Theme.of(context).textTheme.labelSmall?.copyWith(
          fontSize: 9.5,
          height: 1,
          fontWeight: FontWeight.w800,
          color: Theme.of(context).colorScheme.onSurface,
        ),
      ),
    );
  }
}

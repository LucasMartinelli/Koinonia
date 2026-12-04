import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../shared/app_icons.dart';
import 'date_format.dart';

DateTime groupActivityDateOnly(DateTime date) =>
    DateTime(date.year, date.month, date.day);

/// Encontro visto pela ótica do grupo: o evento da agenda, o grupo ao qual ele
/// pertence e — quando existe — a atribuição individual do membro naquele mesmo
/// evento. Essa composição evita transformar escala e agenda em objetos isolados.
final class GroupActivityEntry {
  const GroupActivityEntry({
    required this.event,
    required this.group,
    this.scale,
  });

  final AgendaItem event;
  final Group group;
  final ScaleAssignment? scale;

  bool get hasResponsibility => scale != null;
}

bool _sameInstant(DateTime a, DateTime b) =>
    a.year == b.year &&
    a.month == b.month &&
    a.day == b.day &&
    a.hour == b.hour &&
    a.minute == b.minute;

ScaleAssignment? _scaleForEvent(
  AgendaItem event,
  String groupId,
  List<ScaleAssignment> scales,
) {
  for (final scale in scales) {
    if (scale.groupId == groupId &&
        scale.serviceTitle == event.title &&
        _sameInstant(scale.start, event.start)) {
      return scale;
    }
  }
  return null;
}

/// Atividades realmente ligadas aos grupos do membro: eventos endereçados ao
/// grupo e eventos nos quais ele possui uma atribuição naquele grupo. Não
/// preenche a lista com programação genérica da unidade só para parecer rica.
List<GroupActivityEntry> resolveGroupActivities({
  required List<AgendaItem> events,
  required List<Group> groups,
  required List<ScaleAssignment> scales,
  String? groupId,
}) {
  final selectedGroups = groupId == null
      ? groups
      : groups.where((group) => group.id == groupId).toList(growable: false);
  final byId = <String, GroupActivityEntry>{};

  for (final group in selectedGroups) {
    for (final event in events) {
      if (event.groupId == group.id) {
        byId[event.id] = GroupActivityEntry(
          event: event,
          group: group,
          scale: _scaleForEvent(event, group.id, scales),
        );
      }
    }
    for (final scale in scales) {
      if (scale.groupId != group.id) continue;
      final event = events
          .where(
            (item) =>
                item.title == scale.serviceTitle &&
                _sameInstant(item.start, scale.start),
          )
          .firstOrNull;
      if (event != null) {
        byId[event.id] = GroupActivityEntry(
          event: event,
          group: group,
          scale: scale,
        );
      }
    }
  }

  final entries = byId.values.toList(growable: false)
    ..sort((a, b) => a.event.start.compareTo(b.event.start));
  return entries;
}

String groupActivityDateLabel(AppLocalizations l10n, DateTime date) {
  final today = groupActivityDateOnly(DateTime.now());
  final day = groupActivityDateOnly(date);
  final difference = day.difference(today).inDays;
  if (difference == 0) {
    return '${l10n.agendaToday}, ${formatDateLong(date)}';
  }
  if (difference == 1) {
    return '${l10n.agendaTomorrow}, ${formatDateLong(date)}';
  }
  return '${DateFormat.EEEE('pt').format(date)}, ${formatDateLong(date)}';
}

String groupActivityCompactDateLabel(AppLocalizations l10n, DateTime date) {
  final today = groupActivityDateOnly(DateTime.now());
  final day = groupActivityDateOnly(date);
  final difference = day.difference(today).inDays;
  final compactDay = '${formatDayNumber(date)} ${formatMonthAbbrev(date)}';
  if (difference == 0) return '${l10n.agendaToday.toLowerCase()}, $compactDay';
  if (difference == 1) {
    return '${l10n.agendaTomorrow.toLowerCase()}, $compactDay';
  }
  return formatDateCompact(date);
}

String groupActivityKindLabel(AppLocalizations l10n, AgendaItem item) =>
    switch (item.kind) {
      'culto' => l10n.kindService,
      'ensaio' => l10n.kindRehearsal,
      _ => l10n.kindEvent,
    };

/// Linha temporal compartilhada pelas superfícies de grupos. A hora fica na
/// coluna óptica da agenda principal; a data aparece no metadado quando a
/// linha não está sob um agrupamento de dia.
class GroupActivityRow extends StatelessWidget {
  const GroupActivityRow({
    super.key,
    required this.entry,
    this.showDate = true,
    this.showGroup = true,
    this.showUnit = true,
    this.dense = false,
    this.showChevron = true,
  });

  final GroupActivityEntry entry;
  final bool showDate;
  final bool showGroup;
  final bool showUnit;
  final bool dense;
  final bool showChevron;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final event = entry.event;
    final kind = groupActivityKindLabel(l10n, event);
    final scale = entry.scale;
    final location = _locationLabel(event, showUnit: showUnit);
    final metadata = [
      if (showDate) groupActivityCompactDateLabel(l10n, event.start),
      if (event.cancelled) l10n.eventCancelled else kind,
      if (showGroup) entry.group.name,
    ].join(' · ');
    final responsibility = scale == null
        ? null
        : [
            l10n.groupActivityPersonal(scale.role),
            l10n.servingArrivalTime(formatTime(scale.callTime)),
          ].join(' · ');
    final semantic = [
      metadata,
      event.title,
      formatTime(event.start),
      if (location.isNotEmpty) location,
      ?responsibility,
    ].join(', ');

    return KdsPressable(
      semanticLabel: semantic,
      focusBorderRadius: BorderRadius.circular(10),
      onPressed: () => context.push('/evento/${event.id}'),
      child: Padding(
        padding: EdgeInsets.symmetric(vertical: dense ? 8 : 10),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SizedBox(
              width: 54,
              child: Padding(
                padding: const EdgeInsets.only(top: 2),
                child: Text(
                  formatTime(event.start),
                  maxLines: 1,
                  style: Theme.of(context).textTheme.labelMedium?.copyWith(
                    fontWeight: FontWeight.w800,
                    fontFeatures: const [FontFeature.tabularFigures()],
                    color: event.cancelled
                        ? kds.textSecondary
                        : Theme.of(context).colorScheme.onSurface,
                  ),
                ),
              ),
            ),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    metadata,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.labelSmall?.copyWith(
                      color: event.cancelled
                          ? kds.statusDanger
                          : kds.textSecondary,
                      fontWeight: FontWeight.w700,
                      fontSize: 11.5,
                      height: 1.15,
                    ),
                  ),
                  const SizedBox(height: 3),
                  Text(
                    event.title,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontSize: dense ? 16 : 17,
                      height: 1.14,
                      letterSpacing: -0.24,
                      decoration: event.cancelled
                          ? TextDecoration.lineThrough
                          : null,
                      decorationColor: kds.statusDanger,
                    ),
                  ),
                  if (location.isNotEmpty) ...[
                    const SizedBox(height: 3),
                    Text(
                      location,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.bodySmall
                          ?.copyWith(color: kds.textSecondary, height: 1.25),
                    ),
                  ],
                  if (responsibility != null) ...[
                    const SizedBox(height: 5),
                    Row(
                      children: [
                        Container(
                          width: 6,
                          height: 6,
                          margin: const EdgeInsets.only(right: 7),
                          decoration: BoxDecoration(
                            color: kds.brandAccent,
                            borderRadius: BorderRadius.circular(2),
                          ),
                        ),
                        Expanded(
                          child: Text(
                            responsibility,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: Theme.of(context).textTheme.labelSmall
                                ?.copyWith(
                                  color: Theme.of(context)
                                      .colorScheme
                                      .onSurface,
                                  fontWeight: FontWeight.w800,
                                  fontSize: 11.5,
                                  height: 1.2,
                                ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
            if (showChevron) ...[
              const SizedBox(width: 8),
              Padding(
                padding: const EdgeInsets.only(top: 8),
                child: Icon(
                  AppIcons.caretRight,
                  size: 16,
                  color: kds.textSecondary.withValues(alpha: 0.78),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  String _locationLabel(AgendaItem event, {required bool showUnit}) {
    final place = event.location;
    final unit = event.unitLabel;
    if (!showUnit) {
      return place == null || place == unit ? '' : place;
    }
    if (place == null || place == unit) return unit;
    return '$place · $unit';
  }
}

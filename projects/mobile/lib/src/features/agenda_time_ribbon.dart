import 'package:intl/intl.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../shared/app_icons.dart';
import 'date_format.dart';

DateTime agendaDateOnly(DateTime date) =>
    DateTime(date.year, date.month, date.day);

DateTime agendaWeekStart(DateTime date) {
  final day = agendaDateOnly(date);
  // Semana de domingo a sábado, padrão familiar de calendário no Brasil.
  return day.subtract(Duration(days: day.weekday % 7));
}

/// Calendário central da Agenda: semana compacta e navegável por gesto, com
/// expansão mensal animada. A seleção é sempre explícita — deslizar muda o
/// período visível, mas nunca arrasta a lista sem que o membro escolha um dia.
class AgendaTimeRibbon extends StatefulWidget {
  const AgendaTimeRibbon({
    super.key,
    required this.items,
    required this.scales,
    required this.selectedDate,
    required this.onSelectDate,
    required this.monthExpanded,
    this.heightOverride,
    required this.onToggleMonth,
  });

  static const collapsedExtent = 128.0;
  static const expandedExtent = 346.0;

  final List<AgendaItem> items;
  final List<ScaleAssignment> scales;
  final DateTime selectedDate;
  final ValueChanged<DateTime> onSelectDate;
  final bool monthExpanded;

  /// Altura imposta pelo hospedeiro durante a expansão animada. Nula fora
  /// de transição — a fita cai na altura fixa do estado.
  final double? heightOverride;
  final VoidCallback onToggleMonth;

  @override
  State<AgendaTimeRibbon> createState() => _AgendaTimeRibbonState();
}

class _AgendaTimeRibbonState extends State<AgendaTimeRibbon> {
  static const _anchorPage = 5200;
  static final _baseWeek = agendaWeekStart(DateTime(2024, 1, 7));

  late DateTime _visibleWeekStart = agendaWeekStart(widget.selectedDate);
  late DateTime _visibleMonth = DateTime(
    widget.selectedDate.year,
    widget.selectedDate.month,
  );
  late final PageController _weekController = PageController(
    initialPage: _pageForWeek(_visibleWeekStart),
  );

  // Índice por dia memoizado: reconstruído só quando a identidade das
  // listas muda — as 42 células do mês fazem lookup O(1) em vez de
  // varrer eventos e escalas a cada build (inclusive a cada frame da
  // animação de expansão).
  late Map<DateTime, List<AgendaItem>> _itemsByDay = _indexItems(widget.items);
  late Set<DateTime> _scaleDays = _indexScaleDays(widget.scales);

  static Map<DateTime, List<AgendaItem>> _indexItems(List<AgendaItem> items) {
    final byDay = <DateTime, List<AgendaItem>>{};
    for (final item in items) {
      byDay.putIfAbsent(agendaDateOnly(item.start), () => []).add(item);
    }
    return byDay;
  }

  static Set<DateTime> _indexScaleDays(List<ScaleAssignment> scales) => {
    for (final scale in scales) agendaDateOnly(scale.start),
  };

  void _reindexIfNeeded() {
    if (!identical(_indexedItems, widget.items)) {
      _indexedItems = widget.items;
      _itemsByDay = _indexItems(widget.items);
    }
    if (!identical(_indexedScales, widget.scales)) {
      _indexedScales = widget.scales;
      _scaleDays = _indexScaleDays(widget.scales);
    }
  }

  List<AgendaItem>? _indexedItems;
  List<ScaleAssignment>? _indexedScales;

  @override
  void dispose() {
    _weekController.dispose();
    super.dispose();
  }

  @override
  void didUpdateWidget(covariant AgendaTimeRibbon oldWidget) {
    super.didUpdateWidget(oldWidget);
    _reindexIfNeeded();
    final selectedWeek = agendaWeekStart(widget.selectedDate);
    if (selectedWeek != _visibleWeekStart) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted || !_weekController.hasClients) return;
        _weekController.jumpToPage(_pageForWeek(selectedWeek));
        setState(() {
          _visibleWeekStart = selectedWeek;
          _visibleMonth = DateTime(
            widget.selectedDate.year,
            widget.selectedDate.month,
          );
        });
      });
    }
  }

  int _pageForWeek(DateTime week) =>
      _anchorPage + week.difference(_baseWeek).inDays ~/ 7;

  DateTime _weekForPage(int page) =>
      _baseWeek.add(Duration(days: (page - _anchorPage) * 7));

  void _jumpToWeek(DateTime date, {bool animate = false}) {
    final week = agendaWeekStart(date);
    final page = _pageForWeek(week);
    if (!_weekController.hasClients) return;
    if (animate) {
      _weekController.animateToPage(
        page,
        duration: KdsMotion.duration(context, KdsMotion.moderate),
        curve: KdsMotion.entrance,
      );
    } else {
      _weekController.jumpToPage(page);
    }
    _visibleWeekStart = week;
  }

  void _shiftMonth(int delta) {
    final next = DateTime(_visibleMonth.year, _visibleMonth.month + delta);
    final target =
        widget.selectedDate.year == next.year &&
            widget.selectedDate.month == next.month
        ? widget.selectedDate
        : DateTime(next.year, next.month);
    setState(() => _visibleMonth = next);
    _jumpToWeek(target, animate: true);
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final weekMonthDate = _visibleWeekStart.add(const Duration(days: 3));
    final labelDate = widget.monthExpanded ? _visibleMonth : weekMonthDate;
    final monthLabel = capitalizeFirst(
      DateFormat.yMMMM('pt').format(labelDate),
    );

    // A altura vem de fora (heightOverride) durante a expansão animada:
    // o sliver que hospeda a fita interpola o próprio extent com mola e
    // injeta o mesmo valor aqui — geometria de scroll e altura pintada
    // nunca divergem. O ClipRect contém a grade do mês, mais alta que a
    // fita, enquanto a interpolação está no meio do caminho.
    return SizedBox(
      height:
          widget.heightOverride ??
          (widget.monthExpanded
              ? AgendaTimeRibbon.expandedExtent
              : AgendaTimeRibbon.collapsedExtent),
      child: ClipRect(
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: colors.surface,
            border: Border(
              bottom: BorderSide(
                color: kds.borderSubtle.withValues(alpha: 0.52),
              ),
            ),
          ),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 6),
            child: Column(
              children: [
                SizedBox(
                  height: 44,
                  child: Row(
                    children: [
                      Expanded(
                        child: AnimatedSwitcher(
                          duration: KdsMotion.duration(
                            context,
                            KdsMotion.quick,
                          ),
                          child: Text(
                            monthLabel,
                            key: ValueKey(monthLabel),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: Theme.of(context).textTheme.titleSmall
                                ?.copyWith(
                                  fontSize: 15.5,
                                  letterSpacing: -0.15,
                                  fontWeight: FontWeight.w700,
                                ),
                          ),
                        ),
                      ),
                      if (widget.monthExpanded) ...[
                        _MonthNavButton(
                          icon: AppIcons.caretLeft,
                          semanticLabel: l10n.agendaPreviousMonth,
                          onPressed: () => _shiftMonth(-1),
                        ),
                        _MonthNavButton(
                          icon: AppIcons.caretRight,
                          semanticLabel: l10n.agendaNextMonth,
                          onPressed: () => _shiftMonth(1),
                        ),
                        const SizedBox(width: 2),
                      ],
                      KdsPressable(
                        semanticLabel: widget.monthExpanded
                            ? l10n.agendaWeekView
                            : l10n.agendaMonthView,
                        focusBorderRadius: BorderRadius.circular(8),
                        onPressed: widget.onToggleMonth,
                        child: Padding(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 7,
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Text(
                                widget.monthExpanded
                                    ? l10n.agendaWeekView
                                    : l10n.agendaMonthView,
                                style: Theme.of(context).textTheme.labelMedium
                                    ?.copyWith(
                                      color: Kds.interactiveColor(context),
                                      fontSize: 12.5,
                                      fontWeight: FontWeight.w800,
                                    ),
                              ),
                              const SizedBox(width: 3),
                              Icon(
                                widget.monthExpanded
                                    ? AppIcons.caretDown
                                    : AppIcons.caretRight,
                                size: 13,
                                color: Kds.interactiveColor(context),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                SizedBox(
                  height: 17,
                  child: Row(
                    children: [
                      for (var index = 0; index < 7; index++)
                        Expanded(
                          child: Center(
                            child: Text(
                              formatWeekdayAbbrev(DateTime(2024, 1, 7 + index)),
                              style: Theme.of(context).textTheme.labelSmall
                                  ?.copyWith(
                                    color: kds.textSecondary,
                                    fontSize: 12,
                                    fontWeight: FontWeight.w700,
                                    height: 1,
                                  ),
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
                Expanded(
                  child: AnimatedCrossFade(
                    duration: KdsMotion.duration(context, KdsMotion.moderate),
                    firstCurve: KdsMotion.entrance,
                    secondCurve: KdsMotion.exit,
                    sizeCurve: KdsMotion.entrance,
                    crossFadeState: widget.monthExpanded
                        ? CrossFadeState.showSecond
                        : CrossFadeState.showFirst,
                    firstChild: SizedBox(
                      height: 56,
                      child: PageView.builder(
                        controller: _weekController,
                        onPageChanged: (page) {
                          final week = _weekForPage(page);
                          setState(() {
                            _visibleWeekStart = week;
                            final middle = week.add(const Duration(days: 3));
                            _visibleMonth = DateTime(middle.year, middle.month);
                          });
                        },
                        itemBuilder: (context, page) => _AgendaWeekRow(
                          weekStart: _weekForPage(page),
                          itemsByDay: _itemsByDay,
                          scaleDays: _scaleDays,
                          selectedDate: widget.selectedDate,
                          onSelectDate: widget.onSelectDate,
                        ),
                      ),
                    ),
                    secondChild: _AgendaMonthGrid(
                      month: _visibleMonth,
                      itemsByDay: _itemsByDay,
                      scaleDays: _scaleDays,
                      selectedDate: widget.selectedDate,
                      onSelectDate: widget.onSelectDate,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _MonthNavButton extends StatelessWidget {
  const _MonthNavButton({
    required this.icon,
    required this.semanticLabel,
    required this.onPressed,
  });

  final IconData icon;
  final String semanticLabel;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    return KdsPressable(
      semanticLabel: semanticLabel,
      scale: 0.94,
      focusBorderRadius: BorderRadius.circular(8),
      onPressed: onPressed,
      child: SizedBox(
        width: 44,
        height: 44,
        child: Icon(icon, size: 16, color: Kds.of(context).textSecondary),
      ),
    );
  }
}

class _AgendaWeekRow extends StatelessWidget {
  const _AgendaWeekRow({
    required this.weekStart,
    required this.itemsByDay,
    required this.scaleDays,
    required this.selectedDate,
    required this.onSelectDate,
  });

  final DateTime weekStart;
  final Map<DateTime, List<AgendaItem>> itemsByDay;
  final Set<DateTime> scaleDays;
  final DateTime selectedDate;
  final ValueChanged<DateTime> onSelectDate;

  @override
  Widget build(BuildContext context) {
    final today = agendaDateOnly(DateTime.now());
    return SizedBox(
      height: 56,
      child: Row(
        children: [
          for (var index = 0; index < 7; index++)
            Expanded(
              child: Padding(
                padding: EdgeInsets.only(right: index == 6 ? 0 : 3),
                child: _AgendaDayCell(
                  date: weekStart.add(Duration(days: index)),
                  items:
                      itemsByDay[agendaDateOnly(
                        weekStart.add(Duration(days: index)),
                      )] ??
                      const <AgendaItem>[],
                  personal: scaleDays.contains(
                    agendaDateOnly(weekStart.add(Duration(days: index))),
                  ),
                  selected:
                      agendaDateOnly(selectedDate) ==
                      weekStart.add(Duration(days: index)),
                  today: today == weekStart.add(Duration(days: index)),
                  monthView: false,
                  onSelect: () =>
                      onSelectDate(weekStart.add(Duration(days: index))),
                ),
              ),
            ),
        ],
      ),
    );
  }

}

class _AgendaMonthGrid extends StatelessWidget {
  const _AgendaMonthGrid({
    required this.month,
    required this.itemsByDay,
    required this.scaleDays,
    required this.selectedDate,
    required this.onSelectDate,
  });

  final DateTime month;
  final Map<DateTime, List<AgendaItem>> itemsByDay;
  final Set<DateTime> scaleDays;
  final DateTime selectedDate;
  final ValueChanged<DateTime> onSelectDate;

  @override
  Widget build(BuildContext context) {
    final first = agendaWeekStart(DateTime(month.year, month.month));
    final today = agendaDateOnly(DateTime.now());
    return SizedBox(
      height: 274,
      child: Column(
        children: [
          for (var week = 0; week < 6; week++)
            Expanded(
              child: Padding(
                padding: EdgeInsets.only(bottom: week == 5 ? 0 : 2),
                child: Row(
                  children: [
                    for (var weekday = 0; weekday < 7; weekday++)
                      Expanded(
                        child: Padding(
                          padding: EdgeInsets.only(right: weekday == 6 ? 0 : 2),
                          child: _AgendaDayCell(
                            date: first.add(Duration(days: week * 7 + weekday)),
                            items:
                                itemsByDay[agendaDateOnly(
                                  first.add(Duration(days: week * 7 + weekday)),
                                )] ??
                                const <AgendaItem>[],
                            personal: scaleDays.contains(
                              agendaDateOnly(
                                first.add(Duration(days: week * 7 + weekday)),
                              ),
                            ),
                            selected:
                                agendaDateOnly(selectedDate) ==
                                first.add(Duration(days: week * 7 + weekday)),
                            today:
                                today ==
                                first.add(Duration(days: week * 7 + weekday)),
                            muted:
                                first
                                    .add(Duration(days: week * 7 + weekday))
                                    .month !=
                                month.month,
                            monthView: true,
                            onSelect: () => onSelectDate(
                              first.add(Duration(days: week * 7 + weekday)),
                            ),
                          ),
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

class _AgendaDayCell extends StatelessWidget {
  const _AgendaDayCell({
    required this.date,
    required this.items,
    required this.personal,
    required this.selected,
    required this.today,
    required this.monthView,
    required this.onSelect,
    this.muted = false,
  });

  final DateTime date;
  final List<AgendaItem> items;
  final bool personal;
  final bool selected;
  final bool today;
  final bool monthView;
  final bool muted;
  final VoidCallback onSelect;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final interactive = Kds.interactiveColor(context);
    final l10n = AppLocalizations.of(context);
    final semanticDate = DateFormat.yMMMMd('pt').format(date);
    final foreground = selected
        ? colors.onInverseSurface
        : muted
        ? kds.textTertiary
        : items.isEmpty && !personal
        ? kds.textSecondary
        : colors.onSurface;

    return KdsPressable(
      semanticLabel:
          '$semanticDate, ${l10n.agendaEventsCount(items.length)}${personal ? ', ${l10n.agendaYouServe}' : ''}',
      focusBorderRadius: BorderRadius.circular(8),
      scale: 0.94,
      onPressed: onSelect,
      child: AnimatedContainer(
        duration: KdsMotion.quick,
        curve: KdsMotion.entrance,
        decoration: BoxDecoration(
          color: selected ? kds.surfaceInverse : Colors.transparent,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(
            color: selected
                ? kds.surfaceInverse
                : today
                ? interactive.withValues(alpha: 0.52)
                : kds.borderSubtle.withValues(alpha: monthView ? 0.22 : 0.30),
            width: today && !selected ? 1.2 : 1,
          ),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(
              formatDayNumber(date),
              style: Theme.of(context).textTheme.labelMedium?.copyWith(
                color: foreground,
                fontSize: monthView ? 12.5 : 15,
                height: 1,
                fontWeight: selected || today || items.isNotEmpty
                    ? FontWeight.w800
                    : FontWeight.w600,
                fontFeatures: const [FontFeature.tabularFigures()],
              ),
            ),
            SizedBox(height: monthView ? 3 : 5),
            _DayMarkers(
              items: items,
              personal: personal,
              selected: selected,
              compact: monthView,
            ),
          ],
        ),
      ),
    );
  }
}

/// Marcadores com significado composicional: círculos cheios são programações,
/// círculos vazados indicam cancelamento e o losango quente marca um dia em
/// que o membro serve. A forma complementa a cor — a cor nunca trabalha sozinha.
class _DayMarkers extends StatelessWidget {
  const _DayMarkers({
    required this.items,
    required this.personal,
    required this.selected,
    required this.compact,
  });

  final List<AgendaItem> items;
  final bool personal;
  final bool selected;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final visibleItems = items.take(2).toList(growable: false);
    final hiddenCount = items.length - visibleItems.length;
    final baseColor = selected
        ? colors.onInverseSurface.withValues(alpha: 0.82)
        : colors.onSurface.withValues(alpha: 0.48);

    if (items.isEmpty && !personal) {
      return SizedBox(height: compact ? 7 : 9);
    }

    return SizedBox(
      height: compact ? 7 : 9,
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          if (personal) ...[
            Transform.rotate(
              angle: 0.785398,
              child: Container(
                width: compact ? 4.5 : 5.5,
                height: compact ? 4.5 : 5.5,
                decoration: BoxDecoration(
                  color: kds.brandAccent,
                  borderRadius: BorderRadius.circular(1.2),
                ),
              ),
            ),
            if (visibleItems.isNotEmpty) SizedBox(width: compact ? 2 : 3),
          ],
          for (final item in visibleItems) ...[
            Container(
              width: compact ? 3.5 : 4.5,
              height: compact ? 3.5 : 4.5,
              decoration: BoxDecoration(
                color: item.cancelled ? Colors.transparent : baseColor,
                shape: BoxShape.circle,
                border: item.cancelled
                    ? Border.all(color: kds.statusDanger, width: 1.1)
                    : null,
              ),
            ),
            if (item != visibleItems.last || hiddenCount > 0)
              SizedBox(width: compact ? 2 : 3),
          ],
          // O excesso vira um terceiro marcador — a quantidade exata já é
          // anunciada pelo rótulo semântico da célula e texto de 7–8 px
          // seria ilegível no tamanho físico do componente.
          if (hiddenCount > 0)
            Container(
              width: compact ? 3.5 : 4.5,
              height: compact ? 3.5 : 4.5,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                border: Border.all(color: baseColor, width: 1.1),
              ),
            ),
        ],
      ),
    );
  }
}

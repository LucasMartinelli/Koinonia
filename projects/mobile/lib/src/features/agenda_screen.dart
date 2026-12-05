import 'package:flutter/services.dart' show Clipboard, ClipboardData;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/repositories.dart';
import '../shared/app_icons.dart';
import '../shared/error_copy.dart';
import 'agenda_filter_sheet.dart';
import 'agenda_item_card.dart';
import 'agenda_portal.dart';
import 'agenda_time_ribbon.dart';
import 'date_format.dart';
import 'staggered_entrance.dart';

/// Agenda temporal do membro: contexto de data compacto, calendário sempre
/// presente e uma espinha contínua de compromissos — leitura de agenda, não
/// vitrine de cards independentes.
class AgendaScreen extends ConsumerStatefulWidget {
  const AgendaScreen({super.key});

  @override
  ConsumerState<AgendaScreen> createState() => _AgendaScreenState();
}

class _AgendaScreenState extends ConsumerState<AgendaScreen>
    with SingleTickerProviderStateMixin {
  final _scrollController = ScrollController();
  final _dayKeys = <DateTime, GlobalKey>{};
  late DateTime _selectedDate = agendaDateOnly(DateTime.now());
  var _monthExpanded = false;

  // Derivados memoizados por identidade das entradas. A animação de
  // expansão do mês reconstrói a tela a cada frame — invariante da
  // geometria do sliver — então nenhum trabalho O(n) pode acontecer no
  // build: filtro, foco e índice de escalas recomputam apenas quando os
  // dados ou filtros realmente mudam.
  List<AgendaItem>? _memoSourceItems;
  List<ScaleAssignment>? _memoSourceScales;
  AgendaScopeSelection? _memoScope;
  Set<String>? _memoCategories;
  MockSession? _memoSession;
  List<AgendaItem> _memoItems = const <AgendaItem>[];
  (AgendaItem, ScaleAssignment)? _memoFocus;
  Map<String, ScaleAssignment> _memoScaleByItem = const {};

  void _recomputeDerivados({
    required List<AgendaItem> allItems,
    required List<ScaleAssignment> scales,
    required AgendaScopeSelection scope,
    required Set<String> categories,
    required MockSession session,
  }) {
    if (identical(_memoSourceItems, allItems) &&
        identical(_memoSourceScales, scales) &&
        identical(_memoScope, scope) &&
        identical(_memoCategories, categories) &&
        identical(_memoSession, session)) {
      return;
    }
    _memoSourceItems = allItems;
    _memoSourceScales = scales;
    _memoScope = scope;
    _memoCategories = categories;
    _memoSession = session;
    _memoItems = _visibleItems(allItems, scope, categories, session);
    _memoFocus = _nextFocus(_memoItems, scales);
    final byItem = <String, ScaleAssignment>{};
    for (final scale in scales) {
      final item = _itemForScale(_memoItems, scale);
      if (item != null) byItem[item.id] = scale;
    }
    _memoScaleByItem = byItem;
  }

  // A expansão do mês é dirigida por um único controlador: a altura pintada
  // da fita e o extent do sliver pinned derivam do mesmo valor frame a
  // frame, então a geometria do scroll nunca diverge do que está na tela —
  // invariante que a versão anterior (altura fixa cortada num frame)
  // sequer precisava garantir, mas que qualquer animação de extent exige.
  late final _expansion = AnimationController(
    vsync: this,
    duration: KdsMotion.moderate,
  )..addListener(() => setState(() {}));

  void _setMonthExpanded(bool expanded) {
    if (_monthExpanded == expanded) return;
    setState(() => _monthExpanded = expanded);
    final target = expanded ? 1.0 : 0.0;
    if (KdsMotion.reduceMotion(context)) {
      _expansion.value = target;
    } else {
      // Curva de mola snappy: a fita infla alguns pontos além da altura
      // final e recolhe — painel que abre com corpo, não corte de layout.
      _expansion.animateTo(target, curve: KdsMotion.snappyCurve);
    }
  }

  @override
  void dispose() {
    _expansion.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final agenda = ref.watch(agendaProvider);
    final scaleAssignments = ref.watch(myScalesProvider);
    final scope = ref.watch(agendaScopeProvider);
    final categories = ref.watch(agendaCategoryProvider);
    final session = ref.watch(sessionProvider);
    final allItems = agenda.value ?? const <AgendaItem>[];
    final scales = scaleAssignments.value ?? const <ScaleAssignment>[];
    _recomputeDerivados(
      allItems: allItems,
      scales: scales,
      scope: scope,
      categories: categories,
      session: session,
    );
    final items = _memoItems;
    final focus = _memoFocus;
    final hasFilters = !scope.isDefault || categories.isNotEmpty;

    return SafeArea(
      bottom: false,
      child: LayoutBuilder(
        builder: (context, constraints) {
          final wide = constraints.maxWidth >= 860;
          final body = agenda.when(
            loading: () => const _AgendaLoadingBody(),
            error: (_, _) =>
                _AgendaErrorBody(onRetry: () => ref.invalidate(agendaProvider)),
            data: (_) => _AgendaDataBody(
              items: items,
              scales: scales,
              scalesError: scaleAssignments.error,
              onRetryScales: () => ref.invalidate(myScalesProvider),
              scaleByItemId: _memoScaleByItem,
              selectedDate: _selectedDate,
              primaryUnitId: session.primaryUnitId,
              focus: focus,
              showFocus: !wide,
              hasFilters: hasFilters,
              dayKeys: _dayKeys,
              onResetFilters: _clearFilters,
              onDirections: focus == null
                  ? null
                  : () => _copyDirections(context, focus.$1),
              onRemind: () => _showReminder(context),
              onShare: focus == null
                  ? null
                  : () => _copyShare(context, focus.$1),
            ),
          );

          Widget ribbonWith(double? height) => AgendaTimeRibbon(
            items: items,
            scales: scales,
            selectedDate: _selectedDate,
            onSelectDate: _selectDate,
            monthExpanded: _monthExpanded,
            heightOverride: height,
            onToggleMonth: () => _setMonthExpanded(!_monthExpanded),
          );

          final ribbonHeight =
              AgendaTimeRibbon.collapsedExtent +
              (AgendaTimeRibbon.expandedExtent -
                      AgendaTimeRibbon.collapsedExtent) *
                  _expansion.value;
          final ribbon = ribbonWith(ribbonHeight);

          if (wide) {
            return Column(
              children: [
                _AgendaHeader(
                  selectedDate: _selectedDate,
                  hasFilters: hasFilters,
                  onOpenFilters: () => _openFilterSheet(context),
                ),
                _AgendaFilterBar(
                  scope: scope,
                  categories: categories,
                  onOpenScope: () => _openScopeSheet(context),
                  onToggleCategory: (kind) =>
                      ref.read(agendaCategoryProvider.notifier).toggle(kind),
                  onClearCategories: () =>
                      ref.read(agendaCategoryProvider.notifier).clear(),
                ),
                Expanded(
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      SizedBox(
                        width: 348,
                        child: ListView(
                          padding: const EdgeInsets.only(bottom: 28),
                          children: [
                            ribbon,
                            if (focus != null)
                              Padding(
                                padding: const EdgeInsets.fromLTRB(
                                  16,
                                  12,
                                  16,
                                  0,
                                ),
                                child: AgendaNextFocus(
                                  item: focus.$1,
                                  scale: focus.$2,
                                  primaryUnitId: session.primaryUnitId,
                                  onDirections: () =>
                                      _copyDirections(context, focus.$1),
                                  onRemind: () => _showReminder(context),
                                  onShare: () => _copyShare(context, focus.$1),
                                ),
                              ),
                          ],
                        ),
                      ),
                      VerticalDivider(
                        width: 1,
                        thickness: 1,
                        color: Kds.of(context).borderSubtle
                            .withValues(alpha: 0.55),
                      ),
                      Expanded(
                        child: SingleChildScrollView(
                          controller: _scrollController,
                          padding: const EdgeInsets.fromLTRB(22, 12, 28, 40),
                          child: body,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            );
          }

          return CustomScrollView(
            controller: _scrollController,
            slivers: [
              SliverToBoxAdapter(
                child: _AgendaHeader(
                  selectedDate: _selectedDate,
                  hasFilters: hasFilters,
                  onOpenFilters: () => _openFilterSheet(context),
                ),
              ),
              SliverToBoxAdapter(
                child: _AgendaFilterBar(
                  scope: scope,
                  categories: categories,
                  onOpenScope: () => _openScopeSheet(context),
                  onToggleCategory: (kind) =>
                      ref.read(agendaCategoryProvider.notifier).toggle(kind),
                  onClearCategories: () =>
                      ref.read(agendaCategoryProvider.notifier).clear(),
                ),
              ),
              SliverPersistentHeader(
                pinned: true,
                delegate: _AgendaCalendarHeaderDelegate(
                  height: ribbonHeight,
                  child: ribbon,
                ),
              ),
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(16, 6, 16, 112),
                  child: body,
                ),
              ),
            ],
          );
        },
      ),
    );
  }

  List<AgendaItem> _visibleItems(
    List<AgendaItem> items,
    AgendaScopeSelection scope,
    Set<String> categories,
    MockSession session,
  ) {
    bool inScope(AgendaItem item) {
      return switch (scope.scope) {
        // O repositório já devolve a agenda relevante para a persona — inclui
        // organização, unidade, subárvore e grupos. “Para você” não deve
        // esconder compromissos ministeriais ou setoriais por um segundo filtro.
        AgendaDiscoveryScope.forYou => true,
        AgendaDiscoveryScope.nearby =>
          item.isPublic ||
              item.organizerUnitId == session.primaryUnitId ||
              item.locationUnitId == session.primaryUnitId,
        AgendaDiscoveryScope.unit =>
          item.organizerUnitId == scope.unitId ||
              item.locationUnitId == scope.unitId,
      };
    }

    return items
        .where(
          (item) =>
              inScope(item) &&
              (categories.isEmpty || categories.contains(item.kind)),
        )
        .toList(growable: false);
  }

  (AgendaItem, ScaleAssignment)? _nextFocus(
    List<AgendaItem> items,
    List<ScaleAssignment> scales,
  ) {
    final now = DateTime.now();
    final future =
        scales
            .where(
              (scale) =>
                  scale.scaleStatus == ScaleStatus.publicada &&
                  scale.end.isAfter(now),
            )
            .toList()
          ..sort((a, b) => a.start.compareTo(b.start));
    if (future.isEmpty) return null;

    ScaleAssignment? chosen;
    for (final scale in future) {
      if (scale.response == ScaleResponse.pendente || scale.changedByLeader) {
        chosen = scale;
        break;
      }
    }
    chosen ??= future
        .where((scale) => scale.start.difference(now).inDays <= 3)
        .firstOrNull;
    if (chosen == null) return null;
    final item = _itemForScale(items, chosen);
    return item == null ? null : (item, chosen);
  }

  AgendaItem? _itemForScale(List<AgendaItem> items, ScaleAssignment scale) {
    for (final item in items) {
      final sameTitle = item.title.toLowerCase().contains(
        scale.serviceTitle.toLowerCase(),
      );
      final sameDay = agendaDateOnly(item.start) == agendaDateOnly(scale.start);
      final sameHour =
          item.start.hour == scale.start.hour &&
          item.start.minute == scale.start.minute;
      if (sameTitle && sameDay && sameHour) return item;
    }
    return null;
  }

  void _selectDate(DateTime date) {
    setState(() {
      _selectedDate = agendaDateOnly(date);
    });
    _setMonthExpanded(false);
    WidgetsBinding.instance.addPostFrameCallback((_) => _scrollToDay(date));
  }

  void _scrollToDay(DateTime date) {
    final key = _dayKeys[agendaDateOnly(date)];
    final target = key?.currentContext;
    if (target == null || !mounted) return;
    Scrollable.ensureVisible(
      target,
      duration: KdsMotion.duration(context, KdsMotion.moderate),
      curve: KdsMotion.entrance,
      alignment: 0.10,
    );
  }

  void _openScopeSheet(BuildContext context) {
    final current = ref.read(agendaScopeProvider);
    showKdsSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (sheetContext) => AgendaScopeSheet(
        current: current,
        onSelect: (selection) =>
            ref.read(agendaScopeProvider.notifier).select(selection),
      ),
    );
  }

  void _openFilterSheet(BuildContext context) {
    final scope = ref.read(agendaScopeProvider);
    final categories = ref.read(agendaCategoryProvider);
    showKdsSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (sheetContext) => AgendaFilterSheet(
        initialScope: scope,
        initialCategories: categories,
        onApply: (nextScope, nextCategories) {
          ref.read(agendaScopeProvider.notifier).select(nextScope);
          ref.read(agendaCategoryProvider.notifier).replace(nextCategories);
        },
      ),
    );
  }

  void _clearFilters() {
    ref.read(agendaScopeProvider.notifier).reset();
    ref.read(agendaCategoryProvider.notifier).clear();
  }

  Future<void> _copyDirections(BuildContext context, AgendaItem item) async {
    final text = item.address ?? '${item.title} — ${item.unitLabel}';
    await Clipboard.setData(ClipboardData(text: text));
    if (!context.mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          content: Text(AppLocalizations.of(context).agendaAddressCopied),
        ),
      );
  }

  Future<void> _copyShare(BuildContext context, AgendaItem item) async {
    await Clipboard.setData(
      ClipboardData(
        text:
            '${item.title} — ${formatDateLong(item.start)}, ${formatTime(item.start)} · ${item.unitLabel}',
      ),
    );
    if (!context.mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(content: Text(AppLocalizations.of(context).eventShareCopied)),
      );
  }

  void _showReminder(BuildContext context) {
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(content: Text(AppLocalizations.of(context).agendaReminderSet)),
      );
  }
}

class _AgendaCalendarHeaderDelegate extends SliverPersistentHeaderDelegate {
  const _AgendaCalendarHeaderDelegate({
    required this.height,
    required this.child,
  });

  final double height;
  final Widget child;

  // Extent vem do valor interpolado da expansão — a geometria do scroll
  // acompanha frame a frame a altura pintada da fita, sem divergência.
  @override
  double get minExtent => height;

  @override
  double get maxExtent => height;

  @override
  Widget build(
    BuildContext context,
    double shrinkOffset,
    bool overlapsContent,
  ) => child;

  @override
  bool shouldRebuild(_AgendaCalendarHeaderDelegate oldDelegate) =>
      height != oldDelegate.height || child != oldDelegate.child;
}

class _AgendaHeader extends StatelessWidget {
  const _AgendaHeader({
    required this.selectedDate,
    required this.hasFilters,
    required this.onOpenFilters,
  });

  final DateTime selectedDate;
  final bool hasFilters;
  final VoidCallback onOpenFilters;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final today = agendaDateOnly(DateTime.now());
    final selected = agendaDateOnly(selectedDate);
    final isToday = selected == today;
    final todayText = '${l10n.agendaToday}, ${formatDateLong(today)}';
    final subtitle = isToday
        ? todayText
        : '$todayText · ${l10n.agendaViewingDate(formatDateCompact(selected))}';

    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 5, 16, 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  l10n.agendaTitle,
                  style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                    fontSize: 27,
                    height: 1.05,
                    letterSpacing: -0.75,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 3),
                AnimatedSwitcher(
                  duration: KdsMotion.duration(context, KdsMotion.quick),
                  child: Text(
                    subtitle,
                    key: ValueKey(subtitle),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: kds.textSecondary,
                      fontSize: 12.5,
                      height: 1.15,
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 10),
          KdsPressable(
            key: const ValueKey('agenda-filter-button'),
            semanticLabel: l10n.agendaOpenFilters,
            focusBorderRadius: BorderRadius.circular(10),
            onPressed: onOpenFilters,
            child: Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                color: hasFilters
                    ? Kds.interactiveColor(context).withValues(alpha: 0.085)
                    : kds.surfaceMuted.withValues(alpha: 0.64),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(
                  color: hasFilters
                      ? Kds.interactiveColor(context).withValues(alpha: 0.22)
                      : kds.borderSubtle.withValues(alpha: 0.44),
                ),
              ),
              child: Stack(
                alignment: Alignment.center,
                children: [
                  Icon(
                    AppIcons.funnel,
                    size: 17,
                    color: hasFilters
                        ? Kds.interactiveColor(context)
                        : kds.textSecondary,
                  ),
                  if (hasFilters)
                    Positioned(
                      top: 8,
                      right: 8,
                      child: Container(
                        width: 6,
                        height: 6,
                        decoration: BoxDecoration(
                          color: kds.brandAccent,
                          shape: BoxShape.circle,
                          border: Border.all(
                            color: Theme.of(context).colorScheme.surface,
                            width: 1,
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

class _AgendaFilterBar extends StatelessWidget {
  const _AgendaFilterBar({
    required this.scope,
    required this.categories,
    required this.onOpenScope,
    required this.onToggleCategory,
    required this.onClearCategories,
  });

  final AgendaScopeSelection scope;
  final Set<String> categories;
  final VoidCallback onOpenScope;
  final ValueChanged<String> onToggleCategory;
  final VoidCallback onClearCategories;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kinds = [
      ('culto', l10n.agendaFilterServices),
      ('evento', l10n.agendaFilterEvents),
      ('ensaio', l10n.agendaFilterRehearsals),
    ];
    return SizedBox(
      height: 49,
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.fromLTRB(20, 3, 20, 6),
        children: [
          _ScopeSelector(
            label: agendaScopeLabel(l10n, scope),
            active: !scope.isDefault,
            onTap: onOpenScope,
          ),
          Container(
            width: 1,
            height: 18,
            margin: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
            color: Kds.of(context).borderSubtle.withValues(alpha: 0.72),
          ),
          _CategoryChip(
            label: l10n.agendaAllCategories,
            selected: categories.isEmpty,
            onTap: onClearCategories,
          ),
          for (final (kind, label) in kinds)
            _CategoryChip(
              label: label,
              selected: categories.contains(kind),
              onTap: () => onToggleCategory(kind),
            ),
        ],
      ),
    );
  }
}

class _ScopeSelector extends StatelessWidget {
  const _ScopeSelector({
    required this.label,
    required this.active,
    required this.onTap,
  });

  final String label;
  final bool active;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final interactive = Kds.interactiveColor(context);
    return Padding(
      padding: const EdgeInsets.only(right: 2),
      child: KdsPressable(
        key: const ValueKey('agenda-scope-selector'),
        semanticLabel: label,
        focusBorderRadius: BorderRadius.circular(8),
        onPressed: onTap,
        child: AnimatedContainer(
          duration: KdsMotion.quick,
          constraints: const BoxConstraints(minHeight: 38),
          padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 7),
          decoration: BoxDecoration(
            color: active
                ? interactive.withValues(alpha: 0.075)
                : kds.surfaceMuted.withValues(alpha: 0.58),
            borderRadius: BorderRadius.circular(8),
            border: Border.all(
              color: active
                  ? interactive.withValues(alpha: 0.24)
                  : kds.borderSubtle.withValues(alpha: 0.42),
            ),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                AppIcons.mapPin,
                size: 14,
                color: active ? interactive : kds.textSecondary,
              ),
              const SizedBox(width: 4),
              Text(
                label,
                style: Theme.of(context).textTheme.labelMedium?.copyWith(
                  color: active
                      ? interactive
                      : Theme.of(context).colorScheme.onSurface,
                  fontSize: 12.5,
                  height: 1,
                  fontWeight: FontWeight.w800,
                ),
              ),
              const SizedBox(width: 3),
              Icon(
                AppIcons.caretDown,
                size: 11,
                color: active ? interactive : kds.textSecondary,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _CategoryChip extends StatelessWidget {
  const _CategoryChip({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final interactive = Kds.interactiveColor(context);
    return Padding(
      padding: const EdgeInsets.only(right: 6),
      child: Semantics(
        selected: selected,
        child: KdsPressable(
          semanticLabel: label,
          focusBorderRadius: BorderRadius.circular(8),
          onPressed: onTap,
          child: AnimatedContainer(
            duration: KdsMotion.quick,
            constraints: const BoxConstraints(minHeight: 38),
            padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 7),
            decoration: BoxDecoration(
              color: selected
                  ? interactive.withValues(alpha: 0.075)
                  : Colors.transparent,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(
                color: selected
                    ? interactive.withValues(alpha: 0.28)
                    : kds.borderSubtle.withValues(alpha: 0.48),
              ),
            ),
            child: Center(
              widthFactor: 1,
              child: Text(
                label,
                style: Theme.of(context).textTheme.labelMedium?.copyWith(
                  color: selected ? interactive : kds.textSecondary,
                  fontSize: 12.5,
                  height: 1,
                  fontWeight: selected ? FontWeight.w800 : FontWeight.w600,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _AgendaLoadingBody extends StatelessWidget {
  const _AgendaLoadingBody();

  @override
  Widget build(BuildContext context) {
    return const Column(
      children: [
        SizedBox(height: 12),
        KdsAgendaCardSkeleton(),
        SizedBox(height: 12),
        KdsAgendaCardSkeleton(),
      ],
    );
  }
}

class _AgendaErrorBody extends StatelessWidget {
  const _AgendaErrorBody({required this.onRetry});

  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return Padding(
      padding: const EdgeInsets.only(top: 28),
      child: KdsEmptyState(
        icon: AppIcons.warningFill,
        title: l10n.agendaUnavailableTitle,
        message: l10n.agendaUnavailableMessage,
        actionLabel: l10n.servingRetry,
        onAction: onRetry,
      ),
    );
  }
}

class _AgendaDataBody extends StatelessWidget {
  const _AgendaDataBody({
    required this.items,
    required this.scales,
    required this.scalesError,
    required this.onRetryScales,
    required this.scaleByItemId,
    required this.selectedDate,
    required this.primaryUnitId,
    required this.focus,
    required this.showFocus,
    required this.hasFilters,
    required this.dayKeys,
    required this.onResetFilters,
    this.onDirections,
    this.onRemind,
    this.onShare,
  });

  final List<AgendaItem> items;
  final List<ScaleAssignment> scales;
  final Object? scalesError;
  final VoidCallback onRetryScales;
  final Map<String, ScaleAssignment> scaleByItemId;
  final DateTime selectedDate;
  final String primaryUnitId;
  final (AgendaItem, ScaleAssignment)? focus;
  final bool showFocus;
  final bool hasFilters;
  final Map<DateTime, GlobalKey> dayKeys;
  final VoidCallback onResetFilters;
  final VoidCallback? onDirections;
  final VoidCallback? onRemind;
  final VoidCallback? onShare;

  @override
  Widget build(BuildContext context) {
    final groups = _groupByDay(items, selectedDate);
    for (final group in groups) {
      dayKeys.putIfAbsent(group.date, () => GlobalKey());
    }

    final l10n = AppLocalizations.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Falha parcial explícita: a agenda abre, mas os indicadores de
        // "você serve" dependem das escalas — melhor avisar com recuperação
        // do que omitir a responsabilidade do usuário em silêncio.
        if (scalesError != null)
          Padding(
            padding: const EdgeInsets.only(bottom: 14),
            child: KdsNotice(
              flavor: KdsNoticeFlavor.danger,
              message: errorMessageFor(
                l10n,
                scalesError,
                l10n.scalesLoadError,
              ),
              actionLabel: l10n.commonRetry,
              onAction: onRetryScales,
            ),
          ),
        if (showFocus && focus != null)
          Padding(
            padding: const EdgeInsets.only(bottom: 14),
            child: StaggeredEntrance(
              index: 0,
              child: AgendaNextFocus(
                item: focus!.$1,
                scale: focus!.$2,
                primaryUnitId: primaryUnitId,
                onDirections: onDirections,
                onRemind: onRemind,
                onShare: onShare,
              ),
            ),
          ),
        for (var index = 0; index < groups.length; index++)
          StaggeredEntrance(
            index: index + (focus == null ? 0 : 1),
            child: AnimatedSize(
              duration: KdsMotion.quick,
              curve: KdsMotion.entrance,
              alignment: Alignment.topCenter,
              child: _AgendaDaySection(
                key: dayKeys[groups[index].date],
                group: groups[index],
                scaleByItemId: scaleByItemId,
                primaryUnitId: primaryUnitId,
                filteredEmpty: items.isEmpty && hasFilters,
                onResetFilters: onResetFilters,
              ),
            ),
          ),
      ],
    );
  }

  List<_AgendaDayGroup> _groupByDay(
    List<AgendaItem> items,
    DateTime selectedDate,
  ) {
    final groups = <_AgendaDayGroup>[];
    for (final item in items) {
      final day = agendaDateOnly(item.start);
      if (groups.isEmpty || groups.last.date != day) {
        groups.add(_AgendaDayGroup(date: day));
      }
      groups.last.items.add(item);
    }
    final selected = agendaDateOnly(selectedDate);
    if (!groups.any((group) => group.date == selected)) {
      groups.add(_AgendaDayGroup(date: selected));
      groups.sort((a, b) => a.date.compareTo(b.date));
    }
    return groups;
  }
}

class _AgendaDayGroup {
  _AgendaDayGroup({required this.date});

  final DateTime date;
  final List<AgendaItem> items = [];
}

class _AgendaDaySection extends StatelessWidget {
  const _AgendaDaySection({
    super.key,
    required this.group,
    required this.scaleByItemId,
    required this.primaryUnitId,
    required this.filteredEmpty,
    required this.onResetFilters,
  });

  final _AgendaDayGroup group;
  final Map<String, ScaleAssignment> scaleByItemId;
  final String primaryUnitId;
  final bool filteredEmpty;
  final VoidCallback onResetFilters;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final dayLabel = capitalizeFirst(_relativeDayLabel(context, group.date));
    return Padding(
      padding: const EdgeInsets.only(top: 3, bottom: 5),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.only(left: 78, bottom: 2),
            child: Row(
              children: [
                Text(
                  dayLabel,
                  style: Theme.of(context).textTheme.titleSmall?.copyWith(
                    fontSize: 14.5,
                    height: 1.1,
                    letterSpacing: -0.1,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(width: 8),
                Text(
                  _dayMetadataLabel(context, group.date),
                  style: Theme.of(context).textTheme.labelSmall?.copyWith(
                    color: kds.textSecondary,
                    fontSize: 12,
                    height: 1.1,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Container(
                    height: 1,
                    color: kds.borderSubtle.withValues(alpha: 0.54),
                  ),
                ),
              ],
            ),
          ),
          if (group.items.isEmpty)
            _AgendaEmptyDay(
              filteredEmpty: filteredEmpty,
              onResetFilters: onResetFilters,
            )
          else
            for (var index = 0; index < group.items.length; index++)
              Builder(
                builder: (context) {
                  final item = group.items[index];
                  final scale = scaleByItemId[item.id];
                  final away =
                      (item.locationUnitId ?? item.organizerUnitId) !=
                      primaryUnitId;
                  return AgendaItemCard(
                    item: item,
                    scale: scale,
                    personalLabel: scale == null ? null : l10n.agendaYouServe,
                    away: away,
                    connectsNext: index < group.items.length - 1,
                  );
                },
              ),
        ],
      ),
    );
  }

}

String _dayMetadataLabel(BuildContext context, DateTime date) {
  final today = agendaDateOnly(DateTime.now());
  final day = agendaDateOnly(date);
  if (day == today || day == today.add(const Duration(days: 1))) {
    return formatDateCompact(date);
  }
  return '${formatDayNumber(date)} ${formatMonthAbbrev(date)}';
}

String _relativeDayLabel(BuildContext context, DateTime date) {
  final l10n = AppLocalizations.of(context);
  final today = agendaDateOnly(DateTime.now());
  final day = agendaDateOnly(date);
  if (day == today) return l10n.agendaToday;
  if (day == today.add(const Duration(days: 1))) return l10n.agendaTomorrow;
  return DateFormat.EEEE('pt').format(date);
}

class _AgendaEmptyDay extends StatelessWidget {
  const _AgendaEmptyDay({
    required this.filteredEmpty,
    required this.onResetFilters,
  });

  final bool filteredEmpty;
  final VoidCallback onResetFilters;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(left: 78, top: 6, bottom: 8),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
      decoration: BoxDecoration(
        color: kds.surfaceMuted.withValues(alpha: 0.42),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: kds.borderSubtle.withValues(alpha: 0.40)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            l10n.agendaEmptyDayTitle,
            style: Theme.of(context).textTheme.labelLarge
                ?.copyWith(fontSize: 13.5, fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 3),
          Text(
            filteredEmpty
                ? l10n.agendaNoEventsFiltered
                : '${l10n.agendaEmptyDayMessage} ${l10n.agendaEmptyDaySuggestion}',
            style: Theme.of(context).textTheme.bodySmall
                ?.copyWith(color: kds.textSecondary, height: 1.28),
          ),
          if (filteredEmpty) ...[
            const SizedBox(height: 7),
            KdsButton(
              label: l10n.agendaClearFilters,
              variant: KdsButtonVariant.text,
              compact: true,
              onPressed: onResetFilters,
            ),
          ],
        ],
      ),
    );
  }
}

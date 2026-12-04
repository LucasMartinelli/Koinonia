import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../shared/app_icons.dart';

/// Escopo de descoberta da agenda. É uma dimensão diferente das categorias:
/// ele responde “de onde/quão perto”, enquanto cultos, eventos e ensaios
/// respondem “que tipo de programação”.
enum AgendaDiscoveryScope { forYou, nearby, unit }

final class AgendaScopeSelection {
  const AgendaScopeSelection._(this.scope, this.unitId);
  const AgendaScopeSelection.forYou()
    : this._(AgendaDiscoveryScope.forYou, null);
  const AgendaScopeSelection.nearby()
    : this._(AgendaDiscoveryScope.nearby, null);
  const AgendaScopeSelection.unit(String unitId)
    : this._(AgendaDiscoveryScope.unit, unitId);

  final AgendaDiscoveryScope scope;
  final String? unitId;

  bool get isDefault => scope == AgendaDiscoveryScope.forYou;

  @override
  bool operator ==(Object other) =>
      other is AgendaScopeSelection &&
      other.scope == scope &&
      other.unitId == unitId;

  @override
  int get hashCode => Object.hash(scope, unitId);
}

final agendaScopeProvider =
    NotifierProvider<_AgendaScopeController, AgendaScopeSelection>(
      _AgendaScopeController.new,
    );

class _AgendaScopeController extends Notifier<AgendaScopeSelection> {
  @override
  AgendaScopeSelection build() => const AgendaScopeSelection.forYou();

  void select(AgendaScopeSelection selection) => state = selection;
  void reset() => state = const AgendaScopeSelection.forYou();
}

/// Conjunto vazio significa “todas as categorias”. As categorias são
/// combináveis: cultos + ensaios, por exemplo, sem expulsar o escopo.
final agendaCategoryProvider =
    NotifierProvider<_AgendaCategoryController, Set<String>>(
      _AgendaCategoryController.new,
    );

class _AgendaCategoryController extends Notifier<Set<String>> {
  @override
  Set<String> build() => const <String>{};

  void toggle(String kind) {
    final next = Set<String>.of(state);
    if (next.contains(kind)) {
      next.remove(kind);
    } else {
      next.add(kind);
    }
    // Se as três categorias estiverem ativas, o estado canônico volta a ser
    // “todas”, evitando duas representações visuais para o mesmo resultado.
    state = next.length == 3 ? const <String>{} : Set.unmodifiable(next);
  }

  void clear() => state = const <String>{};

  void replace(Set<String> kinds) =>
      state = kinds.length == 3 ? const <String>{} : Set.unmodifiable(kinds);
}

String agendaScopeLabel(AppLocalizations l10n, AgendaScopeSelection selection) {
  return switch (selection.scope) {
    AgendaDiscoveryScope.forYou => l10n.agendaLensForYou,
    AgendaDiscoveryScope.nearby => l10n.agendaLensNearYou,
    AgendaDiscoveryScope.unit => () {
      final unit = mockUnitById(selection.unitId ?? 'sede');
      return unit.neighborhood ?? unit.name;
    }(),
  };
}

/// Seletor direto de escopo. Abre como sheet porque é uma escolha de contexto
/// importante no celular — alvos grandes, descrições claras e sem misturar a
/// decisão com as categorias de evento.
class AgendaScopeSheet extends StatelessWidget {
  const AgendaScopeSheet({
    super.key,
    required this.current,
    required this.onSelect,
  });

  final AgendaScopeSelection current;
  final ValueChanged<AgendaScopeSelection> onSelect;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(20, 4, 20, 18),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              l10n.agendaScopePickerTitle,
              style: Theme.of(context).textTheme.titleLarge
                  ?.copyWith(letterSpacing: -0.35, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 14),
            _ScopeOption(
              label: l10n.agendaLensForYou,
              description: l10n.agendaScopeForYouDescription,
              selected: current.scope == AgendaDiscoveryScope.forYou,
              onTap: () =>
                  _choose(context, const AgendaScopeSelection.forYou()),
            ),
            _ScopeOption(
              label: l10n.agendaLensNearYou,
              description: l10n.agendaScopeNearYouDescription,
              selected: current.scope == AgendaDiscoveryScope.nearby,
              onTap: () =>
                  _choose(context, const AgendaScopeSelection.nearby()),
            ),
            const SizedBox(height: 8),
            Text(
              l10n.agendaChooseUnit,
              style: Theme.of(context).textTheme.labelMedium?.copyWith(
                color: Kds.of(context).textSecondary,
                fontWeight: FontWeight.w800,
              ),
            ),
            const SizedBox(height: 4),
            for (final unit in mockUnits)
              _ScopeOption(
                label: unit.neighborhood ?? unit.name,
                description: unit.name,
                selected:
                    current.scope == AgendaDiscoveryScope.unit &&
                    current.unitId == unit.id,
                compact: true,
                onTap: () =>
                    _choose(context, AgendaScopeSelection.unit(unit.id)),
              ),
          ],
        ),
      ),
    );
  }

  void _choose(BuildContext context, AgendaScopeSelection selection) {
    onSelect(selection);
    Navigator.of(context).pop();
  }
}

class _ScopeOption extends StatelessWidget {
  const _ScopeOption({
    required this.label,
    required this.description,
    required this.selected,
    required this.onTap,
    this.compact = false,
  });

  final String label;
  final String description;
  final bool selected;
  final VoidCallback onTap;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final interactive = Kds.interactiveColor(context);
    return Padding(
      padding: EdgeInsets.only(bottom: compact ? 2 : 6),
      child: KdsPressable(
        semanticLabel: label,
        focusBorderRadius: BorderRadius.circular(10),
        onPressed: onTap,
        child: AnimatedContainer(
          duration: KdsMotion.quick,
          padding: EdgeInsets.symmetric(
            horizontal: 12,
            vertical: compact ? 9 : 11,
          ),
          decoration: BoxDecoration(
            color: selected
                ? interactive.withValues(alpha: 0.075)
                : Colors.transparent,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(
              color: selected
                  ? interactive.withValues(alpha: 0.32)
                  : kds.borderSubtle.withValues(alpha: 0.42),
            ),
          ),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      label,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.labelLarge?.copyWith(
                        fontSize: compact ? 14 : 15,
                        fontWeight: selected
                            ? FontWeight.w800
                            : FontWeight.w600,
                      ),
                    ),
                    if (!compact || description != label) ...[
                      const SizedBox(height: 2),
                      Text(
                        description,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: Theme.of(context).textTheme.bodySmall
                            ?.copyWith(color: kds.textSecondary, fontSize: 12),
                      ),
                    ],
                  ],
                ),
              ),
              if (selected)
                Icon(AppIcons.checkCircleFill, size: 18, color: interactive),
            ],
          ),
        ),
      ),
    );
  }
}

/// Folha de filtros detalhados. Escopo e categoria permanecem separados por
/// seção e por comportamento: escopo é exclusivo; categorias são combináveis.
class AgendaFilterSheet extends StatefulWidget {
  const AgendaFilterSheet({
    super.key,
    required this.initialScope,
    required this.initialCategories,
    required this.onApply,
  });

  final AgendaScopeSelection initialScope;
  final Set<String> initialCategories;
  final void Function(AgendaScopeSelection scope, Set<String> categories)
  onApply;

  @override
  State<AgendaFilterSheet> createState() => _AgendaFilterSheetState();
}

class _AgendaFilterSheetState extends State<AgendaFilterSheet> {
  late AgendaScopeSelection _scope = widget.initialScope;
  late Set<String> _categories = Set.of(widget.initialCategories);

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kinds = [
      ('culto', l10n.agendaFilterServices),
      ('evento', l10n.agendaFilterEvents),
      ('ensaio', l10n.agendaFilterRehearsals),
    ];

    return SafeArea(
      child: SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(
          22,
          4,
          22,
          18 + MediaQuery.viewInsetsOf(context).bottom,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              l10n.agendaFiltersTitle,
              style: Theme.of(context).textTheme.titleLarge
                  ?.copyWith(letterSpacing: -0.45, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 18),
            _SheetSectionLabel(label: l10n.agendaFilterScope),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                KdsChoicePill(
                  label: l10n.agendaLensForYou,
                  selected: _scope.scope == AgendaDiscoveryScope.forYou,
                  onTap: () => setState(
                    () => _scope = const AgendaScopeSelection.forYou(),
                  ),
                ),
                KdsChoicePill(
                  label: l10n.agendaLensNearYou,
                  selected: _scope.scope == AgendaDiscoveryScope.nearby,
                  onTap: () => setState(
                    () => _scope = const AgendaScopeSelection.nearby(),
                  ),
                ),
                for (final unit in mockUnits)
                  KdsChoicePill(
                    label: unit.neighborhood ?? unit.name,
                    selected:
                        _scope.scope == AgendaDiscoveryScope.unit &&
                        _scope.unitId == unit.id,
                    onTap: () => setState(
                      () => _scope = AgendaScopeSelection.unit(unit.id),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 20),
            _SheetSectionLabel(label: l10n.agendaFilterCategories),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                KdsChoicePill(
                  label: l10n.agendaAllCategories,
                  selected: _categories.isEmpty,
                  onTap: () => setState(() => _categories = const <String>{}),
                ),
                for (final (value, label) in kinds)
                  KdsChoicePill(
                    label: label,
                    selected: _categories.contains(value),
                    onTap: () => setState(() {
                      final next = Set<String>.of(_categories);
                      if (next.contains(value)) {
                        next.remove(value);
                      } else {
                        next.add(value);
                      }
                      _categories = next.length == 3 ? const <String>{} : next;
                    }),
                  ),
              ],
            ),
            const SizedBox(height: 24),
            Row(
              children: [
                Expanded(
                  child: KdsButton(
                    label: l10n.agendaClearFilters,
                    variant: KdsButtonVariant.text,
                    compact: true,
                    onPressed: () => setState(() {
                      _scope = const AgendaScopeSelection.forYou();
                      _categories = const <String>{};
                    }),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  flex: 2,
                  child: KdsButton(
                    label: l10n.commonConfirm,
                    compact: true,
                    onPressed: () {
                      widget.onApply(_scope, _categories);
                      Navigator.of(context).pop();
                    },
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _SheetSectionLabel extends StatelessWidget {
  const _SheetSectionLabel({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) => Text(
    label,
    style: Theme.of(context).textTheme.labelMedium?.copyWith(
      color: Kds.of(context).textSecondary,
      fontWeight: FontWeight.w800,
    ),
  );
}

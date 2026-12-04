import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';

/// Selo de honestidade do protótipo. Vive acima do Navigator para permanecer
/// visível em qualquer rota — inclusive nas páginas empilhadas fora do shell
/// (avisos, detalhe de evento e de grupo), que antes perdiam a sinalização.
class MockBadgeOverlay extends StatelessWidget {
  const MockBadgeOverlay({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return Stack(
      children: [
        Positioned.fill(child: child),
        SafeArea(
          child: Align(
            alignment: Alignment.topRight,
            child: Padding(
              padding: const EdgeInsets.only(top: 8, right: 12),
              child: IgnorePointer(
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    color: Theme.of(context).colorScheme.surface
                        .withValues(alpha: 0.78),
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(
                      color: Kds.of(context).borderSubtle
                          .withValues(alpha: 0.55),
                    ),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 5,
                    ),
                    child: Text(
                      l10n.mockBanner,
                      style: Theme.of(context).textTheme.labelSmall?.copyWith(
                        color: Kds.of(context).textSecondary,
                        fontSize: 10.5,
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

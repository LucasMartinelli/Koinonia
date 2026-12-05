import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import '../theme/kds_theme.dart';
import 'kds_button.dart';
import 'kds_pop_in.dart';

/// Estado vazio contextual. Uma pequena composição editorial em camadas
/// substitui ilustrações genéricas: acolhedor, institucional e contido.
class KdsEmptyState extends StatelessWidget {
  const KdsEmptyState({
    super.key,
    required this.message,
    this.title,
    this.icon = Icons.inbox_outlined,
    this.actionLabel,
    this.onAction,
  });

  final String message;
  final String? title;
  final IconData icon;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    // O vazio também chega com física: a composição editorial estoura de
    // dentro para fora uma única vez por aparecimento — nada de painel
    // morto materializando do nada no lugar da lista.
    return KdsPopIn(
      initialScale: 0.9,
      child: Center(
        child: Padding(
          padding: const EdgeInsets.all(KdsSpacingValues.s6),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              SizedBox(
                width: 118,
                height: 82,
                child: Stack(
                  alignment: Alignment.center,
                  children: [
                    Positioned.fill(
                      child: Container(
                        decoration: BoxDecoration(
                          color: Kds.surfaceRaised(context),
                          borderRadius: BorderRadius.circular(24),
                          border: Border.all(
                            color: kds.borderSubtle.withValues(alpha: 0.58),
                          ),
                          boxShadow: [
                            BoxShadow(
                              color: kds.surfaceInverse.withValues(alpha: 0.04),
                              blurRadius: 16,
                              offset: const Offset(0, 7),
                            ),
                          ],
                        ),
                      ),
                    ),
                    Positioned(
                      left: 17,
                      top: 15,
                      child: Container(
                        width: 8,
                        height: 8,
                        decoration: BoxDecoration(
                          color: kds.brandAccent,
                          borderRadius: BorderRadius.circular(2),
                        ),
                      ),
                    ),
                    Positioned(
                      right: -4,
                      bottom: 9,
                      child: Transform.rotate(
                        angle: -0.18,
                        child: Container(
                          width: 42,
                          height: 28,
                          decoration: BoxDecoration(
                            color: Kds.interactiveColor(context)
                                .withValues(alpha: 0.065),
                            borderRadius: BorderRadius.circular(8),
                          ),
                        ),
                      ),
                    ),
                    ExcludeSemantics(
                      child: Icon(
                        icon,
                        size: 31,
                        color: Kds.interactiveColor(context),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: KdsSpacingValues.s5),
              if (title != null) ...[
                Text(
                  title!,
                  textAlign: TextAlign.center,
                  style: Theme.of(context).textTheme.titleLarge
                      ?.copyWith(fontSize: 21, letterSpacing: -0.3),
                ),
                const SizedBox(height: KdsSpacingValues.s2),
              ],
              Text(
                message,
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.bodyMedium
                    ?.copyWith(color: kds.textSecondary, height: 1.45),
              ),
              if (actionLabel != null && onAction != null) ...[
                const SizedBox(height: KdsSpacingValues.s5),
                KdsSecondaryButton(label: actionLabel!, onPressed: onAction),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

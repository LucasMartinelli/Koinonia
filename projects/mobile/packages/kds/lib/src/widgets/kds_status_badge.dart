import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import '../theme/kds_theme.dart';

/// Sabor semântico de um [KdsStatusBadge].
enum KdsStatusFlavor { success, pending, warning, danger, neutral }

/// Marcador curto de estado em formato pill, como "Confirmada".
///
/// Receita do DESIGN.md: o estado permanece legível como texto — o ícone é
/// redundante e fica oculto da árvore de acessibilidade. Um estado passivo
/// não entra na ordem de tabulação; um filtro com a mesma forma recebe
/// semântica de controle.
class KdsStatusBadge extends StatelessWidget {
  const KdsStatusBadge({
    super.key,
    required this.label,
    this.flavor = KdsStatusFlavor.neutral,
    this.icon,
  });

  final String label;
  final KdsStatusFlavor flavor;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final (foreground, background) = switch (flavor) {
      KdsStatusFlavor.success => (
        kds.statusSuccess,
        kds.statusSuccess.withValues(alpha: 0.10),
      ),
      KdsStatusFlavor.pending => (colors.onSurface, kds.surfaceMuted),
      KdsStatusFlavor.warning => (kds.textOnAccent, kds.statusWarning),
      KdsStatusFlavor.danger => (
        kds.statusDanger,
        kds.statusDanger.withValues(alpha: 0.10),
      ),
      KdsStatusFlavor.neutral => (kds.textSecondary, kds.surfaceMuted),
    };
    return Semantics(
      label: label,
      child: Container(
        padding: const EdgeInsets.symmetric(
          horizontal: KdsSpacingValues.s3,
          vertical: KdsSpacingValues.s1,
        ),
        decoration: BoxDecoration(
          color: background,
          borderRadius: kds.pillRadius,
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (icon != null) ...[
              ExcludeSemantics(child: Icon(icon, size: 16, color: foreground)),
              const SizedBox(width: KdsSpacingValues.s1),
            ],
            ExcludeSemantics(
              child: Text(
                label,
                style: Theme.of(context).textTheme.labelSmall
                    ?.copyWith(color: foreground),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

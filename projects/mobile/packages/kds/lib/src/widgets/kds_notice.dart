import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import '../theme/kds_theme.dart';
import 'kds_pressable.dart';

enum KdsNoticeFlavor { info, success, warning, danger }

/// Aviso contextual com motivo por escrito e, quando cabível, ação.
///
/// Receita do DESIGN.md: azul acompanha a informação por escrito; verde no
/// ícone de confirmação ao lado da resposta legível em texto primário; aviso
/// amarelo com texto escuro; erro em vermelho sobre branco com motivo e ação
/// de recuperação.
class KdsNotice extends StatelessWidget {
  const KdsNotice({
    super.key,
    required this.message,
    this.flavor = KdsNoticeFlavor.info,
    this.title,
    this.actionLabel,
    this.onAction,
  });

  final String message;
  final KdsNoticeFlavor flavor;
  final String? title;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final (accent, background, foreground) = switch (flavor) {
      KdsNoticeFlavor.info => (
        kds.statusInfo,
        kds.surfaceMuted,
        colors.onSurface,
      ),
      KdsNoticeFlavor.success => (
        kds.statusSuccess,
        kds.statusSuccess.withValues(alpha: 0.10),
        colors.onSurface,
      ),
      KdsNoticeFlavor.warning => (
        kds.textOnAccent,
        kds.statusWarning,
        kds.textOnAccent,
      ),
      KdsNoticeFlavor.danger => (
        kds.statusDanger,
        kds.statusDanger.withValues(alpha: 0.08),
        colors.onSurface,
      ),
    };
    final icon = switch (flavor) {
      KdsNoticeFlavor.info => Icons.info_outline,
      KdsNoticeFlavor.success => Icons.check_circle_outline,
      KdsNoticeFlavor.warning => Icons.warning_amber_outlined,
      KdsNoticeFlavor.danger => Icons.error_outline,
    };
    return Semantics(
      liveRegion: true,
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(KdsSpacingValues.s4),
        decoration: BoxDecoration(
          color: background,
          borderRadius: kds.cardRadius,
          border: flavor == KdsNoticeFlavor.info
              ? Border.all(color: kds.borderSubtle)
              : null,
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            ExcludeSemantics(child: Icon(icon, size: 22, color: accent)),
            const SizedBox(width: KdsSpacingValues.s3),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (title != null)
                    Text(
                      title!,
                      style: Theme.of(context).textTheme.titleSmall
                          ?.copyWith(color: foreground),
                    ),
                  Text(
                    message,
                    style: Theme.of(context).textTheme.bodyMedium
                        ?.copyWith(color: foreground),
                  ),
                  if (actionLabel != null && onAction != null)
                    Padding(
                      padding: const EdgeInsets.only(top: KdsSpacingValues.s2),
                      child: KdsPressable(
                        semanticLabel: actionLabel,
                        onPressed: onAction,
                        child: Padding(
                          padding: const EdgeInsets.symmetric(vertical: 10),
                          child: Text(
                            actionLabel!,
                            style: Theme.of(context).textTheme.labelLarge
                                ?.copyWith(
                                  color: flavor == KdsNoticeFlavor.warning
                                      ? foreground
                                      : Kds.interactiveColor(context),
                                  decoration: TextDecoration.underline,
                                ),
                          ),
                        ),
                      ),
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

import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import '../theme/kds_theme.dart';
import 'kds_motion.dart';
import 'kds_pressable.dart';

enum KdsButtonVariant { primary, warm, secondary, text, accent }

/// Botão editorial do KDS: alvo generoso, raio flúido, feedback físico e
/// loading sem mudança de geometria. O Material é infraestrutura de input;
/// a linguagem visual é do Koinonia.
class KdsButton extends StatelessWidget {
  const KdsButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.loading = false,
    this.loadingLabel,
    this.icon,
    this.expand = true,
    this.variant = KdsButtonVariant.primary,
    this.compact = false,
  });

  final String label;
  final VoidCallback? onPressed;
  final bool loading;
  final String? loadingLabel;
  final IconData? icon;
  final bool expand;
  final KdsButtonVariant variant;

  /// Mantém o alvo mínimo de 44px, mas reduz a presença visual para ações
  /// dentro de composições densas. O formato padrão de 52px continua sendo
  /// a escolha para fluxos e formulários principais.
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final enabled = onPressed != null && !loading;

    final (background, foreground, border) = switch (variant) {
      KdsButtonVariant.primary => (colors.primary, colors.onPrimary, null),
      KdsButtonVariant.accent => (kds.brandAccent, kds.textOnAccent, null),
      KdsButtonVariant.warm => (kds.brandActionWarm, kds.textOnAccent, null),
      KdsButtonVariant.secondary => (
        Kds.interactiveColor(context).withValues(alpha: 0.10),
        Kds.interactiveColor(context),
        Border.all(
          color: Kds.interactiveColor(context).withValues(alpha: 0.22),
        ),
      ),
      KdsButtonVariant.text => (
        null,
        colors.onSurface.withValues(alpha: 0.76),
        null,
      ),
    };

    final disabledBackground = variant == KdsButtonVariant.text
        ? null
        : kds.surfaceMuted;
    final disabledForeground = kds.textSecondary.withValues(alpha: 0.62);
    final radius = BorderRadius.circular(kds.radiusButton + 5);
    final textStyle = Theme.of(context).textTheme.labelLarge?.copyWith(
      fontSize: compact ? 14 : 15,
      height: 1.1,
      letterSpacing: -0.1,
      color: enabled ? foreground : disabledForeground,
    );

    final content = AnimatedContainer(
      duration: KdsMotion.fast,
      curve: KdsMotion.standardCurve,
      width: expand ? double.infinity : null,
      constraints: BoxConstraints(minHeight: compact ? 44 : 52, minWidth: 48),
      padding: EdgeInsets.symmetric(
        horizontal: variant == KdsButtonVariant.text
            ? KdsSpacingValues.s2
            : compact
            ? 10.0
            : KdsSpacingValues.s5,
        vertical: compact ? KdsSpacingValues.s2 : KdsSpacingValues.s3,
      ),
      decoration: BoxDecoration(
        color: enabled ? background : disabledBackground,
        borderRadius: radius,
        border: border,
        boxShadow:
            enabled &&
                (variant == KdsButtonVariant.primary ||
                    variant == KdsButtonVariant.accent)
            ? [
                BoxShadow(
                  color:
                      (variant == KdsButtonVariant.primary
                              ? colors.primary
                              : kds.brandAccent)
                          .withValues(alpha: 0.16),
                  blurRadius: 14,
                  offset: const Offset(0, 6),
                ),
              ]
            : null,
      ),
      // Align com fatores 1.0: encolhe para o conteúdo, mas respeita a altura
      // mínima propagada do alvo de toque e centraliza — sem isso o padding
      // simétrico deixa o rótulo montado no topo quando a altura mínima
      // estica o botão além do conteúdo.
      child: Align(
        alignment: Alignment.center,
        widthFactor: 1.0,
        heightFactor: 1.0,
        child: AnimatedSwitcher(
          duration: KdsMotion.quick,
          switchInCurve: KdsMotion.entrance,
          switchOutCurve: KdsMotion.exit,
          child: Row(
            key: ValueKey(loading),
            mainAxisSize: expand ? MainAxisSize.max : MainAxisSize.min,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (loading) ...[
                SizedBox(
                  width: 17,
                  height: 17,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    color: foreground,
                  ),
                ),
                const SizedBox(width: KdsSpacingValues.s2),
              ] else if (icon != null) ...[
                Icon(
                  icon,
                  size: 20,
                  color: enabled ? foreground : disabledForeground,
                ),
                const SizedBox(width: KdsSpacingValues.s2),
              ],
              Flexible(
                child: Text(
                  loading ? (loadingLabel ?? label) : label,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  textAlign: TextAlign.center,
                  style: textStyle,
                ),
              ),
            ],
          ),
        ),
      ),
    );

    return KdsPressable(
      semanticLabel: label,
      onPressed: enabled ? onPressed : null,
      child: content,
    );
  }
}

class KdsPrimaryButton extends StatelessWidget {
  const KdsPrimaryButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.loading = false,
    this.loadingLabel,
    this.icon,
    this.compact = false,
  });

  final String label;
  final VoidCallback? onPressed;
  final bool loading;
  final String? loadingLabel;
  final IconData? icon;
  final bool compact;

  @override
  Widget build(BuildContext context) => KdsButton(
    label: label,
    onPressed: onPressed,
    loading: loading,
    loadingLabel: loadingLabel,
    icon: icon,
    compact: compact,
  );
}

class KdsAccentButton extends StatelessWidget {
  const KdsAccentButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.loading = false,
    this.loadingLabel,
    this.icon,
    this.compact = false,
  });

  final String label;
  final VoidCallback? onPressed;
  final bool loading;
  final String? loadingLabel;
  final IconData? icon;
  final bool compact;

  @override
  Widget build(BuildContext context) => KdsButton(
    label: label,
    onPressed: onPressed,
    loading: loading,
    loadingLabel: loadingLabel,
    icon: icon,
    compact: compact,
    variant: KdsButtonVariant.accent,
  );
}

class KdsWarmButton extends StatelessWidget {
  const KdsWarmButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.loading = false,
    this.loadingLabel,
    this.compact = false,
  });

  final String label;
  final VoidCallback? onPressed;
  final bool loading;
  final String? loadingLabel;
  final bool compact;

  @override
  Widget build(BuildContext context) => KdsButton(
    label: label,
    onPressed: onPressed,
    loading: loading,
    loadingLabel: loadingLabel,
    compact: compact,
    variant: KdsButtonVariant.warm,
  );
}

class KdsSecondaryButton extends StatelessWidget {
  const KdsSecondaryButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
    this.compact = false,
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final bool compact;

  @override
  Widget build(BuildContext context) => KdsButton(
    label: label,
    onPressed: onPressed,
    icon: icon,
    compact: compact,
    variant: KdsButtonVariant.secondary,
  );
}

class KdsTextButton extends StatelessWidget {
  const KdsTextButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.compact = false,
  });

  final String label;
  final VoidCallback? onPressed;
  final bool compact;

  @override
  Widget build(BuildContext context) => KdsButton(
    label: label,
    onPressed: onPressed,
    compact: compact,
    variant: KdsButtonVariant.text,
  );
}

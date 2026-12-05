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

    final interactive = Kds.interactiveColor(context);
    final filled = switch (variant) {
      KdsButtonVariant.primary ||
      KdsButtonVariant.accent ||
      KdsButtonVariant.warm => true,
      _ => false,
    };
    final baseFill = switch (variant) {
      KdsButtonVariant.primary => colors.primary,
      KdsButtonVariant.accent => kds.brandAccent,
      KdsButtonVariant.warm => kds.brandActionWarm,
      KdsButtonVariant.secondary => Kds.surfaceRaised(context),
      KdsButtonVariant.text => null,
    };
    final foreground = switch (variant) {
      KdsButtonVariant.primary => colors.onPrimary,
      KdsButtonVariant.accent => kds.textOnAccent,
      KdsButtonVariant.warm => kds.textOnAccent,
      KdsButtonVariant.secondary => interactive,
      KdsButtonVariant.text => colors.onSurface.withValues(alpha: 0.76),
    };
    final border = switch (variant) {
      KdsButtonVariant.primary ||
      KdsButtonVariant.accent ||
      KdsButtonVariant.warm => Border.all(
        color: Colors.white.withValues(alpha: 0.10),
      ),
      KdsButtonVariant.secondary => Border.all(
        color: interactive.withValues(alpha: 0.15),
      ),
      KdsButtonVariant.text => null,
    };
    final gradient = !filled || baseFill == null
        ? null
        : LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              Color.lerp(baseFill, Colors.white, 0.045)!,
              Color.lerp(baseFill, colors.scrim, 0.075)!,
            ],
          );

    final disabledBackground = variant == KdsButtonVariant.text
        ? null
        : kds.surfaceMuted;
    final disabledForeground = kds.textSecondary.withValues(alpha: 0.62);
    final radius = BorderRadius.circular(compact ? 12 : 14);
    final textStyle = Theme.of(context).textTheme.labelLarge?.copyWith(
      fontSize: compact ? 14 : 15,
      height: 1.1,
      letterSpacing: -0.12,
      fontWeight: FontWeight.w800,
      color: enabled ? foreground : disabledForeground,
    );

    final content = AnimatedContainer(
      duration: KdsMotion.fast,
      curve: KdsMotion.standardCurve,
      width: expand ? double.infinity : null,
      constraints: BoxConstraints(minHeight: compact ? 44 : 54, minWidth: 48),
      padding: EdgeInsets.symmetric(
        horizontal: variant == KdsButtonVariant.text
            ? KdsSpacingValues.s2
            : compact
            ? 12.0
            : KdsSpacingValues.s5,
        vertical: compact ? KdsSpacingValues.s2 : KdsSpacingValues.s3,
      ),
      decoration: BoxDecoration(
        color: enabled && gradient == null ? baseFill : disabledBackground,
        gradient: enabled ? gradient : null,
        borderRadius: radius,
        border: border,
        boxShadow: !enabled || variant == KdsButtonVariant.text
            ? null
            : [
                if (filled)
                  BoxShadow(
                    color: baseFill!.withValues(alpha: 0.22),
                    blurRadius: 18,
                    offset: const Offset(0, 8),
                  ),
                BoxShadow(
                  color: kds.surfaceInverse.withValues(
                    alpha: variant == KdsButtonVariant.secondary ? 0.045 : 0.07,
                  ),
                  blurRadius: variant == KdsButtonVariant.secondary ? 10 : 6,
                  offset: const Offset(0, 2),
                ),
              ],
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
          transitionBuilder: (child, animation) => FadeTransition(
            opacity: animation,
            child: SlideTransition(
              position: Tween<Offset>(
                begin: const Offset(0, 0.12),
                end: Offset.zero,
              ).animate(
                CurvedAnimation(
                  parent: animation,
                  curve: KdsMotion.snappyCurve,
                ),
              ),
              child: child,
            ),
          ),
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

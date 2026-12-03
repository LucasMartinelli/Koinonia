import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import '../theme/kds_theme.dart';
import 'kds_motion.dart';
import 'kds_pressable.dart';

enum KdsButtonVariant { primary, warm, secondary, text }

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
  });

  final String label;
  final VoidCallback? onPressed;
  final bool loading;
  final String? loadingLabel;
  final IconData? icon;
  final bool expand;
  final KdsButtonVariant variant;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final enabled = onPressed != null && !loading;

    final (background, foreground, border) = switch (variant) {
      KdsButtonVariant.primary => (colors.primary, colors.onPrimary, null),
      KdsButtonVariant.warm => (kds.brandActionWarm, kds.textOnAccent, null),
      KdsButtonVariant.secondary => (
          colors.primary.withValues(alpha: 0.10),
          colors.primary,
          Border.all(color: colors.primary.withValues(alpha: 0.14)),
        ),
      KdsButtonVariant.text => (null, colors.primary, null),
    };

    final disabledBackground = variant == KdsButtonVariant.text ? null : kds.surfaceMuted;
    final disabledForeground = kds.textSecondary.withValues(alpha: 0.62);
    final radius = BorderRadius.circular(kds.radiusButton * 2.1);
    final textStyle = Theme.of(context).textTheme.labelLarge?.copyWith(
          fontSize: 15,
          height: 1.1,
          letterSpacing: -0.1,
          color: enabled ? foreground : disabledForeground,
        );

    final content = AnimatedContainer(
      duration: KdsMotion.fast,
      curve: KdsMotion.standardCurve,
      width: expand ? double.infinity : null,
      constraints: const BoxConstraints(minHeight: 52, minWidth: 48),
      padding: EdgeInsets.symmetric(
        horizontal: variant == KdsButtonVariant.text ? KdsSpacingValues.s3 : KdsSpacingValues.s5,
        vertical: KdsSpacingValues.s3,
      ),
      decoration: BoxDecoration(
        color: enabled ? background : disabledBackground,
        borderRadius: radius,
        border: border,
        boxShadow: enabled && variant == KdsButtonVariant.primary
            ? [
                BoxShadow(
                  color: colors.primary.withValues(alpha: 0.20),
                  blurRadius: 18,
                  offset: const Offset(0, 8),
                ),
              ]
            : null,
      ),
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
              Icon(icon, size: 20, color: enabled ? foreground : disabledForeground),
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
  });

  final String label;
  final VoidCallback? onPressed;
  final bool loading;
  final String? loadingLabel;
  final IconData? icon;

  @override
  Widget build(BuildContext context) => KdsButton(
        label: label,
        onPressed: onPressed,
        loading: loading,
        loadingLabel: loadingLabel,
        icon: icon,
      );
}

class KdsWarmButton extends StatelessWidget {
  const KdsWarmButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.loading = false,
    this.loadingLabel,
  });

  final String label;
  final VoidCallback? onPressed;
  final bool loading;
  final String? loadingLabel;

  @override
  Widget build(BuildContext context) => KdsButton(
        label: label,
        onPressed: onPressed,
        loading: loading,
        loadingLabel: loadingLabel,
        variant: KdsButtonVariant.warm,
      );
}

class KdsSecondaryButton extends StatelessWidget {
  const KdsSecondaryButton({super.key, required this.label, required this.onPressed, this.icon});

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;

  @override
  Widget build(BuildContext context) => KdsButton(
        label: label,
        onPressed: onPressed,
        icon: icon,
        variant: KdsButtonVariant.secondary,
      );
}

class KdsTextButton extends StatelessWidget {
  const KdsTextButton({super.key, required this.label, required this.onPressed});

  final String label;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) => KdsButton(
        label: label,
        onPressed: onPressed,
        variant: KdsButtonVariant.text,
      );
}

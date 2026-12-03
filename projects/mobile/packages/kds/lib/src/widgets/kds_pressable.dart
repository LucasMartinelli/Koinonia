import 'package:flutter/services.dart' show HapticFeedback;
import 'package:material_ui/material_ui.dart';

import 'kds_motion.dart';

/// Alvo de toque com feedback físico imediato: compressão sutil, opacidade
/// estável e haptics moderados. É a base dos botões e cartões interativos.
class KdsPressable extends StatefulWidget {
  const KdsPressable({
    super.key,
    required this.child,
    this.onPressed,
    this.semanticLabel,
    this.scale = 0.975,
    this.haptic = true,
    this.borderRadius,
  });

  final Widget child;
  final VoidCallback? onPressed;
  final String? semanticLabel;
  final double scale;
  final bool haptic;
  final BorderRadius? borderRadius;

  @override
  State<KdsPressable> createState() => _KdsPressableState();
}

class _KdsPressableState extends State<KdsPressable> {
  var _pressed = false;

  void _setPressed(bool value) {
    if (_pressed == value) return;
    setState(() => _pressed = value);
  }

  @override
  Widget build(BuildContext context) {
    final enabled = widget.onPressed != null;
    final reduceMotion = KdsMotion.reduceMotion(context);
    final child = AnimatedScale(
      scale: _pressed && enabled ? widget.scale : 1,
      duration: reduceMotion ? Duration.zero : KdsMotion.fast,
      curve: KdsMotion.entrance,
      child: widget.child,
    );

    return Semantics(
      button: true,
      enabled: enabled,
      label: widget.semanticLabel,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTapDown: enabled ? (_) => _setPressed(true) : null,
        onTapCancel: enabled ? () => _setPressed(false) : null,
        onTapUp: enabled ? (_) => _setPressed(false) : null,
        onTap: enabled
            ? () {
                if (widget.haptic) HapticFeedback.selectionClick();
                widget.onPressed!();
              }
            : null,
        child: child,
      ),
    );
  }
}

import 'package:material_ui/material_ui.dart';

import '../theme/kds_theme.dart';
import 'kds_pressable.dart';

/// Botão circular de retorno para páginas empilhadas — especialmente as que
/// abrem sobre um hero imersivo sem AppBar. A variante [inverse] é para uso
/// sobre superfícies escuras/fotográficas; a padrão flutua sobre o conteúdo.
class KdsBackButton extends StatelessWidget {
  const KdsBackButton({
    super.key,
    required this.onPressed,
    required this.semanticLabel,
    this.inverse = false,
  });

  final VoidCallback onPressed;
  final String semanticLabel;

  /// Verdadeiro quando o botão flutua sobre hero/fotografia escura.
  final bool inverse;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final background = inverse ? colors.onInverseSurface.withValues(alpha: 0.14) : colors.surface.withValues(alpha: 0.92);
    final foreground = inverse ? colors.onInverseSurface : colors.onSurface;

    return KdsPressable(
      semanticLabel: semanticLabel,
      haptic: false,
      focusBorderRadius: BorderRadius.circular(18),
      onPressed: onPressed,
      child: Container(
        width: 48,
        height: 48,
        decoration: BoxDecoration(
          color: background,
          borderRadius: BorderRadius.circular(18),
          border: inverse ? null : Border.all(color: kds.borderSubtle.withValues(alpha: 0.5)),
          boxShadow: inverse
              ? null
              : [
                  BoxShadow(
                    color: kds.surfaceInverse.withValues(alpha: 0.08),
                    blurRadius: 14,
                    offset: const Offset(0, 5),
                  ),
                ],
        ),
        alignment: Alignment.center,
        child: Icon(Icons.arrow_back_rounded, size: 22, color: foreground),
      ),
    );
  }
}

import 'package:material_ui/material_ui.dart';

import '../theme/kds_theme.dart';
import 'kds_glass.dart';
import 'kds_pressable.dart';

/// Botão circular de retorno para páginas empilhadas — especialmente as que
/// abrem sobre um hero imersivo sem AppBar. A variante [inverse] é vidro
/// fosco para uso sobre superfícies escuras/fotográficas; a padrão é uma
/// esfera clara que flutua sobre o conteúdo.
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
    final foreground = inverse ? colors.onInverseSurface : colors.onSurface;

    final sphere = KdsGlass(
      inverse: inverse,
      blur: 14,
      borderRadius: BorderRadius.circular(22),
      child: Container(
        width: 44,
        height: 44,
        decoration: inverse
            ? null
            : BoxDecoration(
                shape: BoxShape.circle,
                boxShadow: [
                  BoxShadow(
                    color: kds.surfaceInverse.withValues(alpha: 0.10),
                    blurRadius: 16,
                    offset: const Offset(0, 5),
                  ),
                ],
              ),
        alignment: Alignment.center,
        child: Padding(
          // O glifo do chevron pende à direita; este respiro ótico o centraliza.
          padding: const EdgeInsets.only(right: 2),
          child: Icon(
            Icons.arrow_back_ios_new_rounded,
            size: 17,
            color: foreground,
          ),
        ),
      ),
    );

    return KdsPressable(
      semanticLabel: semanticLabel,
      haptic: false,
      focusBorderRadius: BorderRadius.circular(22),
      onPressed: onPressed,
      child: sphere,
    );
  }
}

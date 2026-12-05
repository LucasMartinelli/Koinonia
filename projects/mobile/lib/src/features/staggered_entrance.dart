import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

/// Entrada em cascata — cada bloco sobe e aparece em sequência. Respeita
/// movimento reduzido e tem teto de atraso: depois dos primeiros itens o
/// conteúdo entra junto, porque motion orienta a atenção mas nunca segura
/// a leitura de listas longas.
class StaggeredEntrance extends StatelessWidget {
  const StaggeredEntrance({
    super.key,
    required this.index,
    required this.child,
  });

  final int index;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    if (KdsMotion.reduceMotion(context)) return child;
    const base = 460;
    final effectiveIndex = index > KdsMotion.staggerMaxItems
        ? KdsMotion.staggerMaxItems
        : index;
    final delayMs = effectiveIndex * KdsMotion.staggerStep.inMilliseconds;
    final total = base + delayMs;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: Duration(milliseconds: total),
      // Mola em vez de ease-out mecânico: o bloco sobe, ultrapassa alguns
      // pontos a posição final e assenta — cascata com cara de física,
      // não de tween. Opacidade abre rápido no início para a leitura
      // começar antes do assentamento.
      curve: Interval(delayMs / total, 1, curve: KdsMotion.bouncyCurve),
      builder: (context, value, child) => Opacity(
        opacity: (value / 0.45).clamp(0.0, 1.0).toDouble(),
        child: Transform.translate(
          offset: Offset(0, 26 * (1 - value)),
          child: Transform.scale(
            scale: 0.965 + 0.035 * value,
            child: child,
          ),
        ),
      ),
      child: child,
    );
  }
}

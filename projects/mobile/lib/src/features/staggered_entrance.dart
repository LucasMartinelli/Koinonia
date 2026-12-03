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
    const base = 380;
    final effectiveIndex = index > KdsMotion.staggerMaxItems
        ? KdsMotion.staggerMaxItems
        : index;
    final delayMs = effectiveIndex * KdsMotion.staggerStep.inMilliseconds;
    final total = base + delayMs;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: Duration(milliseconds: total),
      curve: Interval(delayMs / total, 1, curve: Curves.easeOutCubic),
      builder: (context, value, child) => Opacity(
        opacity: value,
        child: Transform.translate(
          offset: Offset(0, 18 * (1 - value)),
          child: child,
        ),
      ),
      child: child,
    );
  }
}

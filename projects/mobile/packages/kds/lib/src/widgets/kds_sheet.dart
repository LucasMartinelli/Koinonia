import 'package:material_ui/material_ui.dart';

import 'kds_motion.dart';

/// Bottom sheet com coreografia física: o contêiner sobe pelo sistema e o
/// conteúdo aterrissa em seguida — deslize curto com mola, fade rápido e
/// escala quase imperceptível. A entrada em dois tempos separa a chegada da
/// superfície da chegada da informação, e é essa separação que o polegar
/// lê como cuidado.
Future<T?> showKdsSheet<T>({
  required BuildContext context,
  required WidgetBuilder builder,
  bool isScrollControlled = false,
}) {
  return showModalBottomSheet<T>(
    context: context,
    isScrollControlled: isScrollControlled,
    useSafeArea: true,
    showDragHandle: true,
    builder: (context) => KdsSheetEntrance(child: builder(context)),
  );
}

/// Entrada física de conteúdo de sheets. Uso único por sheet, na raiz do
/// conteúdo — itens internos não devem animar de novo.
class KdsSheetEntrance extends StatelessWidget {
  const KdsSheetEntrance({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    if (KdsMotion.reduceMotion(context)) return child;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: KdsMotion.emphasized,
      curve: KdsMotion.snappyCurve,
      builder: (context, value, child) => Opacity(
        opacity: (value / 0.45).clamp(0.0, 1.0).toDouble(),
        child: Transform.translate(
          offset: Offset(0, 26 * (1 - value)),
          child: child,
        ),
      ),
      child: child,
    );
  }
}

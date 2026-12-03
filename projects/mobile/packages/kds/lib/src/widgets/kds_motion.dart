import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';

/// Movimento centralizado do KDS. Componentes e telas usam estes presets —
/// nunca durações ou curvas soltas no código das funcionalidades.
abstract final class KdsMotion {
  static const fast = Duration(milliseconds: KdsMotionValues.durationFast);
  static const quick = Duration(milliseconds: 150);
  static const standard = Duration(milliseconds: 220);
  static const moderate = Duration(milliseconds: KdsMotionValues.durationSlow);
  static const emphasized = Duration(milliseconds: 400);
  static const expressive = Duration(milliseconds: 500);

  static const standardCurve = Cubic(0.2, 0.0, 0.2, 1.0);

  /// Curva de entrada com cauda longa e sem overshoot — sensação premium,
  /// sem o “pulo” artificial de back-easing em UI operacional.
  static const entrance = Cubic(0.22, 1.0, 0.36, 1.0);
  static const exit = Cubic(0.4, 0.0, 1.0, 1.0);
  static const emphasizedCurve = Curves.easeInOutCubic;

  static bool reduceMotion(BuildContext context) =>
      MediaQuery.maybeOf(context)?.disableAnimations ?? false;
}

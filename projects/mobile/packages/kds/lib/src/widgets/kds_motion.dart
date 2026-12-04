import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';

/// Movimento centralizado do KDS. Componentes e telas usam estes presets —
/// nunca durações ou curvas soltas no código das funcionalidades.
///
/// Todos os valores vêm dos tokens oficiais (`--motion-*`), gerados pelo
/// pipeline do design system. Nomes seguem a escala semântica da especificação
/// de motion: feedback de toque é instantâneo, transições de tela são
/// enfatizadas, e nada operacional passa de meio segundo.
abstract final class KdsMotion {
  /// Feedback de toque e mudanças sutis de cor/opacidade — 120ms.
  static const fast = Duration(milliseconds: KdsMotionValues.durationFast);

  /// Microinterações e mudanças pequenas de estado — 180ms.
  static const quick = Duration(milliseconds: KdsMotionValues.durationBase);

  /// Microinterações padrão — alias semântica de [quick].
  static const standard = Duration(milliseconds: KdsMotionValues.durationBase);

  /// Transições de componentes (sheets, expansões, troca de superfície) — 280ms.
  static const moderate = Duration(milliseconds: KdsMotionValues.durationSlow);

  /// Transições entre telas e elementos compartilhados — 400ms.
  static const emphasized = Duration(
    milliseconds: KdsMotionValues.durationEmphasized,
  );

  /// Experiências especiais e coreografias de primeira entrada — 500ms.
  static const expressive = Duration(
    milliseconds: KdsMotionValues.durationExpressive,
  );

  static const standardCurve = Cubic(0.2, 0.0, 0.2, 1.0);

  /// Curva de entrada com cauda longa e sem overshoot — sensação premium,
  /// sem o “pulo” artificial de back-easing em UI operacional.
  static const entrance = Cubic(0.22, 1.0, 0.36, 1.0);
  static const exit = Cubic(0.4, 0.0, 1.0, 1.0);
  static const emphasizedCurve = Curves.easeInOutCubic;

  /// Verdadeiro quando o usuário pediu redução de movimento no sistema.
  static bool reduceMotion(BuildContext context) =>
      MediaQuery.maybeOf(context)?.disableAnimations ?? false;

  /// Duração efetiva respeitando a preferência de redução de movimento:
  /// transições espaciais viram instantâneas — o conteúdo aparece no lugar
  /// final em vez de ser escondido, preservando o comportamento equivalente.
  static Duration duration(BuildContext context, Duration value) =>
      reduceMotion(context) ? Duration.zero : value;

  /// Intervalo máximo entre itens de uma entrada escalonada. Listas longas
  /// não podem atrasar o conteúdo além deste teto — motion orienta, nunca segura.
  static const staggerStep = Duration(milliseconds: 60);
  static const staggerMaxItems = 5;
}

import 'package:material_ui/material_ui.dart';
import 'package:motor/motor.dart';

import '../gen/kds_tokens.g.dart';

/// Movimento centralizado do KDS. Componentes e telas usam estes presets —
/// nunca durações ou curvas soltas no código das funcionalidades.
///
/// O sistema tem duas camadas complementares:
///
/// * **Durações e curvas tokenizadas** (`--motion-*`) para coreografias
///   sincronizadas — cross-fades, orquestração de entrada, opacidade.
/// * **Springs físicos** (pacote `motor`) para tudo que é espacial: toque,
///   deslizes, pops e transições de tela. A mola carrega velocidade e
///   overshoot naturais — é o que torna o movimento físico em vez de
///   mecânico. Nunca interpolar opacidade/cor com overshoot: o canal alfa
///   não existe além de 0–1 e o overshoot vira flicker.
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

  /// Curva de entrada com cauda longa e sem overshoot — reservada a
  /// opacidade e sincronizações cruzadas, onde overshoot não existe.
  static const entrance = Cubic(0.22, 1.0, 0.36, 1.0);
  static const exit = Cubic(0.4, 0.0, 1.0, 1.0);
  static const emphasizedCurve = Curves.easeInOutCubic;

  // ---------------------------------------------------------------------------
  // Springs físicos — a assinatura de motion do produto.
  //
  // Presets espelham a linguagem do SwiftUI (CupertinoMotion): resposta
  // rápida com assentamento natural. O grau de overshoot é hierárquico:
  // snappy acompanha o dedo sem chamar atenção, bouncy celebra mudanças de
  // estado, poppy é reservado a momentos raros de confirmação — se tudo
  // quica, nada quica.
  // ---------------------------------------------------------------------------

  /// Mola de resposta direta com overshoot mínimo (~0,6%): troca de abas,
  /// indicadores, chips — o padrão espacial da interface.
  static const springSnappy = CupertinoMotion.snappy(
    duration: Duration(milliseconds: 460),
  );

  /// Mola com overshoot presente (~4%): entradas de conteúdo, transições
  /// laterais de tela, cartões que chegam em cena.
  static const springBouncy = CupertinoMotion.bouncy(
    duration: Duration(milliseconds: 500),
  );

  /// Mola de celebração — overshoot alto para pops de confirmação e
  /// micro-momentos raros. Uso exclusivo de feedback de sucesso.
  static const springPoppy = CupertinoMotion.bouncy(
    duration: Duration(milliseconds: 520),
    extraBounce: 0.22,
  );

  /// Mola sem overshoot para painéis grandes e superfícies fotográficas,
  /// onde o quique de pixels inteiros pesaria na composição.
  static const springGentle = CupertinoMotion.smooth(
    duration: Duration(milliseconds: 430),
  );

  // ---------------------------------------------------------------------------
  // Versões `Curve` das molas — para contextos de duração fixa (transições
  // de rota, AnimatedFoo implícitos), onde o framework exige Curve.
  //
  // Medição empírica da implementação do motor: a janela normalizada t∈[0,1]
  // da curve equivale a um segundo de tempo físico da mola, e os presets
  // acima assentam dentro da janela (≤1,005 no instante final — o framework
  // ancora o valor final exato, imperceptível). Picos de overshoot medidos:
  // snappy ≈1,006 em t≈0,5 · bouncy ≈1,045 em t≈0,6 · poppy ≈1,09 em t≈0,6.
  // ---------------------------------------------------------------------------

  static final snappyCurve = MotionCurve(motion: springSnappy);
  static final bouncyCurve = MotionCurve(motion: springBouncy);
  static final poppyCurve = MotionCurve(motion: springPoppy);
  static final gentleCurve = MotionCurve(motion: springGentle);

  /// Verdadeiro quando o usuário pediu redução de movimento no sistema.
  static bool reduceMotion(BuildContext context) =>
      MediaQuery.maybeOf(context)?.disableAnimations ?? false;

  /// Duração efetiva respeitando a preferência de redução de movimento:
  /// transições espaciais viram instantâneas — o conteúdo aparece no lugar
  /// final em vez de ser escondido, preservando o comportamento equivalente.
  static Duration duration(BuildContext context, Duration value) =>
      reduceMotion(context) ? Duration.zero : value;

  /// Curva efetiva respeitando a redução de movimento: com duração zero o
  /// valor final é aplicado no primeiro frame, então a curva é irrelevante —
  /// o linear evita a ilusão de que ainda haveria interpolação.
  static Curve curve(BuildContext context, Curve value) =>
      reduceMotion(context) ? Curves.linear : value;

  /// Intervalo máximo entre itens de uma entrada escalonada. Listas longas
  /// não podem atrasar o conteúdo além deste teto — motion orienta, nunca segura.
  static const staggerStep = Duration(milliseconds: 60);
  static const staggerMaxItems = 5;
}

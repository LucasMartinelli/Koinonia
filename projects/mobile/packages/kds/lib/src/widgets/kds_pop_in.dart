import 'package:material_ui/material_ui.dart';

import 'kds_motion.dart';

/// Entrada com pop físico: o filho nasce menor e cresce com overshoot de
/// mola até o tamanho final, enquanto a opacidade resolve rápido no início
/// da trajetória. É a assinatura de feedback dos momentos de confirmação —
/// o check que "aterrissa" na tela em vez de simplesmente aparecer.
///
/// Uso disciplinado: pops existem para celebrar mudanças de estado raras
/// e relevantes (confirmação, selo conquistado, ativação de lembrete).
/// Conteúdo editorial comum entra em cena com deslize suave, não com pop.
///
/// Respeita a redução de movimento do sistema: o filho simplesmente aparece.
class KdsPopIn extends StatelessWidget {
  const KdsPopIn({
    super.key,
    required this.child,
    this.delay = Duration.zero,
    this.initialScale = 0.55,
    this.curve,
  });

  final Widget child;

  /// Atraso coreografado antes do pop — útil quando o pop coroa uma
  /// sequência (ex.: cartão inverte a cor e então o selo aterrissa).
  final Duration delay;

  /// Escala inicial do filho. Valores menores aumentam o drama do pop;
  /// o padrão 0,55 é perceptível sem parecer caricato.
  final double initialScale;

  /// Mola do pop em forma de curva. Padrão: [KdsMotion.poppyCurve].
  final Curve? curve;

  @override
  Widget build(BuildContext context) {
    if (KdsMotion.reduceMotion(context)) return child;
    const base = 460;
    final delayMs = delay.inMilliseconds;
    final total = base + delayMs;
    final spring = curve ?? KdsMotion.poppyCurve;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: Duration(milliseconds: total),
      // A mola acontece na janela pós-delay; a opacidade abre nos primeiros
      // 40% para o elemento já ser legível enquanto ainda cresce.
      curve: Interval(total == 0 ? 1 : delayMs / total, 1, curve: spring),
      builder: (context, value, child) {
        final opacity = (value / 0.4).clamp(0.0, 1.0).toDouble();
        return Opacity(
          opacity: opacity,
          child: Transform.scale(
            scale: initialScale + (1 - initialScale) * value,
            child: child,
          ),
        );
      },
      child: child,
    );
  }
}

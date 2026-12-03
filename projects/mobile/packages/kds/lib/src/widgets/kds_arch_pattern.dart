import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../theme/kds_theme.dart';

/// Motivo generativo de arcos — a assinatura visual do app. Arcos eclesiais
/// em fila, traçados com as cores da instância em baixíssima opacidade: eco
/// de arquitetura sem clip-art, 100% derivado do tema (outra instância gera
/// outro padrão automaticamente). Nunca carrega bitmap; offline por construção.
class KdsArchPattern extends StatelessWidget {
  const KdsArchPattern({super.key, this.opacity = 1});

  final double opacity;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final reduceMotion = MediaQuery.maybeOf(context)?.disableAnimations ?? false;
    if (reduceMotion) {
      return CustomPaint(
        painter: _ArchPainter(
          accent: kds.brandAccent,
          light: Theme.of(context).colorScheme.onInverseSurface,
          opacity: opacity,
          progress: 1,
        ),
        size: Size.infinite,
      );
    }
    // Os arcos se desenham — cada um traca a si mesmo em sequencia, como um
    // gesto de construcao: a assinatura nasce na frente do usuario.
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: const Duration(milliseconds: 900),
      curve: Curves.easeInOut,
      builder: (context, progress, _) => CustomPaint(
        painter: _ArchPainter(
          accent: kds.brandAccent,
          light: Theme.of(context).colorScheme.onInverseSurface,
          opacity: opacity,
          progress: progress,
        ),
        size: Size.infinite,
      ),
    );
  }
}

class _ArchPainter extends CustomPainter {
  _ArchPainter({
    required this.accent,
    required this.light,
    required this.opacity,
    required this.progress,
  });

  final Color accent;
  final Color light;
  final double opacity;
  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    // Uma fila de arcos românicos crescendo da base, alternando presença.
    // Arco central recebe o acento da marca — o único ponto de acento.
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.8;
    const count = 5;
    final spacing = size.width / (count - 0.5);
    final baseY = size.height + 30;

    for (var i = 0; i < count; i++) {
      final cx = spacing * i - spacing * 0.25;
      final archW = spacing * 1.5;
      final archH = archW * 1.9;
      final isAccent = i == count ~/ 2 + 1;
      paint.color = (isAccent ? accent : light).withValues(alpha: (isAccent ? 0.55 : 0.16) * opacity);

      final rect = Rect.fromCenter(
        center: Offset(cx, baseY - archH / 2),
        width: archW,
        height: archH,
      );
      final path = Path()
        ..moveTo(rect.left, baseY)
        ..lineTo(rect.left, rect.center.dy)
        // ogiva: arco de círculo na metade superior
        ..arcTo(
          Rect.fromCircle(center: rect.center, radius: archW / 2),
          math.pi,
          math.pi,
          false,
        )
        ..lineTo(rect.right, baseY);
      // Cascata: o progresso global e distribuido — cada arco comeca quando
      // o anterior ja esta a meio caminho.
      final local = (progress * (count + 1) - i * 0.9).clamp(0.0, 1.0);
      if (local <= 0) continue;
      if (local >= 1) {
        canvas.drawPath(path, paint);
      } else {
        for (final metric in path.computeMetrics()) {
          canvas.drawPath(metric.extractPath(0, metric.length * local), paint);
        }
      }
    }
  }

  @override
  bool shouldRepaint(_ArchPainter oldDelegate) =>
      oldDelegate.accent != accent || oldDelegate.light != light || oldDelegate.opacity != opacity || oldDelegate.progress != progress;
}

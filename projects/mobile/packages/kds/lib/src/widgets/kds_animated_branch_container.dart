import 'package:material_ui/material_ui.dart';

import 'kds_motion.dart';

/// Contêiner animado para áreas paralelas preservadas em árvore.
///
/// Mantém todos os filhos montados — estado, rolagem e pilhas internas não se
/// perdem — enquanto a troca de área acontece como deslize lateral físico:
/// a área que chega desliza da borda do seu lado natural na ordem das abas
/// (esquerda/direita) com mola, escala sutil e cross-fade sincronizado. A
/// opacidade continua em curva suave — overshoot não existe em canal alfa —
/// e tudo respeita a redução de movimento do sistema.
class KdsAnimatedBranchContainer extends StatelessWidget {
  const KdsAnimatedBranchContainer({
    super.key,
    required this.currentIndex,
    required this.children,
  });

  final int currentIndex;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final duration = KdsMotion.duration(context, KdsMotion.moderate);
    return Stack(
      fit: StackFit.expand,
      children: [
        for (var index = 0; index < children.length; index++)
          _AnimatedBranch(
            active: index == currentIndex,
            duration: duration,
            index: index,
            currentIndex: currentIndex,
            child: children[index],
          ),
      ],
    );
  }
}

class _AnimatedBranch extends StatefulWidget {
  const _AnimatedBranch({
    required this.active,
    required this.duration,
    required this.index,
    required this.currentIndex,
    required this.child,
  });

  final bool active;
  final Duration duration;
  final int index;
  final int currentIndex;
  final Widget child;

  @override
  State<_AnimatedBranch> createState() => _AnimatedBranchState();
}

class _AnimatedBranchState extends State<_AnimatedBranch> {
  late bool _offstage;

  @override
  void initState() {
    super.initState();
    _offstage = !widget.active;
  }

  @override
  void didUpdateWidget(covariant _AnimatedBranch oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.active) {
      // A entrada precisa voltar à árvore visível no primeiro frame — sem isso
      // não haveria fade-in. A saída só vira Offstage no fim do fade-out.
      _offstage = false;
    } else if (widget.duration == Duration.zero) {
      _offstage = true;
    }
  }

  void _hideInactiveBranch() {
    if (!mounted || widget.active || _offstage) return;
    setState(() => _offstage = true);
  }

  @override
  Widget build(BuildContext context) {
    final curve = widget.active ? KdsMotion.entrance : KdsMotion.exit;
    // Lado natural da área na ordem das abas: índices menores moram à
    // esquerda, maiores à direita. O deslize nasce sempre do lado correto
    // sem rastrear a direção do gesto — a geometria já carrega a direção.
    final side = widget.index < widget.currentIndex
        ? -1.0
        : widget.index > widget.currentIndex
        ? 1.0
        : 0.0;
    final spatialDuration = KdsMotion.duration(context, KdsMotion.emphasized);
    return Offstage(
      offstage: _offstage,
      child: ExcludeSemantics(
        excluding: !widget.active,
        child: ExcludeFocus(
          excluding: !widget.active,
          child: IgnorePointer(
            ignoring: !widget.active,
            child: AnimatedOpacity(
              key: ValueKey('kds-branch-opacity-${widget.index}'),
              opacity: widget.active ? 1 : 0,
              duration: widget.duration,
              curve: curve,
              onEnd: _hideInactiveBranch,
              child: AnimatedSlide(
                offset: widget.active
                    ? Offset.zero
                    : Offset(0.14 * (side == 0 ? 1 : side), 0),
                duration: spatialDuration,
                curve: KdsMotion.bouncyCurve,
                child: AnimatedScale(
                  scale: widget.active ? 1 : 0.965,
                  duration: spatialDuration,
                  curve: KdsMotion.snappyCurve,
                  child: TickerMode(
                    enabled: widget.active,
                    child: widget.child,
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

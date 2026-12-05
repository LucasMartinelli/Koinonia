import 'package:flutter/services.dart' show HapticFeedback;
import 'package:material_ui/material_ui.dart';
import 'package:motor/motor.dart';

import '../theme/kds_theme.dart';
import 'kds_motion.dart';

/// Alvo de toque com feedback físico imediato: compressão sutil, opacidade
/// estável e haptics moderados. É a base dos botões e cartões interativos.
///
/// Também é a primitiva de acessibilidade do KDS: alcançável por teclado
/// (Tab), ativável com Enter/Espaço via [ActivateIntent] e com anel de foco
/// visível quando a navegação é por teclado — requisito da versão web.
class KdsPressable extends StatefulWidget {
  const KdsPressable({
    super.key,
    required this.child,
    this.onPressed,
    this.semanticLabel,
    this.scale = 0.975,
    this.haptic = true,
    this.borderRadius,
    this.focusBorderRadius,
    this.autofocus = false,
  });

  final Widget child;
  final VoidCallback? onPressed;
  final String? semanticLabel;
  final double scale;
  final bool haptic;
  final BorderRadius? borderRadius;

  /// Raio do anel de foco. Deve acompanhar o raio visual do filho para o
  /// foco não parecer desalinhado — padrão circular grande, adequado a pills.
  final BorderRadius? focusBorderRadius;
  final bool autofocus;

  @override
  State<KdsPressable> createState() => _KdsPressableState();
}

class _KdsPressableState extends State<KdsPressable> {
  var _pressed = false;
  var _focusHighlight = false;

  void _setPressed(bool value) {
    if (_pressed == value) return;
    setState(() => _pressed = value);
  }

  void _activate() {
    if (widget.haptic) HapticFeedback.selectionClick();
    widget.onPressed!();
  }

  @override
  Widget build(BuildContext context) {
    final enabled = widget.onPressed != null;
    final reduceMotion = KdsMotion.reduceMotion(context);
    final focusRingColor = Kds.of(context).focusRing;
    final radius =
        widget.focusBorderRadius ??
        widget.borderRadius ??
        BorderRadius.circular(16);

    // Simulação física de verdade, não curva pré-computada: a mola preserva
    // a velocidade quando o gesto interrompe a animação no meio — toques
    // rápidos em sequência nunca saltam, porque o retorno já nasce com a
    // velocidade que a compressão tinha. Compressão com mola snappy (firme,
    // quase sem overshoot — o dedo manda) e soltura com mola bouncy (o
    // estouro alguns pontos além do repouso que o polegar lê como superfície
    // viva). Com redução de movimento o valor acompanha o alvo sem simular.
    final pressed = _pressed && enabled;
    Widget child = SingleMotionBuilder(
      value: pressed ? widget.scale : 1.0,
      motion: pressed ? const CupertinoMotion.snappy() : const CupertinoMotion.bouncy(),
      active: !reduceMotion,
      builder: (context, value, child) =>
          Transform.scale(scale: value, child: child),
      child: widget.child,
    );

    // Alvo mínimo de 44×44 — decisão de produto para ações frequentes. O
    // conteúdo visual pode ser menor (ícone de 16, pill compacta): a área
    // sensível cresce em volta sem mudar a aparência. Em pais com restrição
    // apertada (ex.: grade de calendário) as restrições externas vencem e o
    // alvo é o espaço disponível — por isso células de grade precisam de
    // altura própria adequada, não dependem só deste mínimo.
    child = ConstrainedBox(
      constraints: const BoxConstraints(minWidth: 44, minHeight: 44),
      child: child,
    );

    // Anel de foco desenhado por cima do conteúdo, sem alterar a geometria —
    // visível apenas quando o foco veio de teclado (não de toque).
    child = AnimatedContainer(
      duration: reduceMotion ? Duration.zero : KdsMotion.fast,
      curve: KdsMotion.standardCurve,
      foregroundDecoration: BoxDecoration(
        borderRadius: radius,
        border: _focusHighlight && enabled
            ? Border.all(color: focusRingColor, width: 2.5)
            : null,
      ),
      child: child,
    );

    return Semantics(
      button: true,
      enabled: enabled,
      label: widget.semanticLabel,
      // Sem exclusão, o leitor de tela anuncia o rótulo seguido do texto
      // visível interno ("Confirmar presença Confirmar presença"). Quando um
      // rótulo explícito existe, ele descreve o controle por completo.
      excludeSemantics: widget.semanticLabel != null,
      child: FocusableActionDetector(
        enabled: enabled,
        autofocus: widget.autofocus,
        mouseCursor: enabled
            ? SystemMouseCursors.click
            : SystemMouseCursors.basic,
        onShowFocusHighlight: (value) =>
            setState(() => _focusHighlight = value),
        actions: {
          ActivateIntent: CallbackAction<ActivateIntent>(
            onInvoke: (_) {
              if (enabled) _activate();
              return null;
            },
          ),
        },
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTapDown: enabled ? (_) => _setPressed(true) : null,
          onTapCancel: enabled ? () => _setPressed(false) : null,
          onTapUp: enabled ? (_) => _setPressed(false) : null,
          onTap: enabled ? _activate : null,
          child: child,
        ),
      ),
    );
  }
}

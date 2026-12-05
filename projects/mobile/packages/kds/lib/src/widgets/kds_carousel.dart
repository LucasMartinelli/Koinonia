import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import '../theme/kds_theme.dart';
import 'kds_motion.dart';

/// Carrossel horizontal com snap e "peek" do próximo cartão — a assimetria
/// deliberada que indica rolagem sem precisar de setas. Os indicadores em
/// bolinha refletem a posição; um carrossel de um item só não mostra nada.
///
/// Cada página é um filho de largura fixa proporcional ao viewport; gestos
/// naturais de arrastar com física de página.
class KdsCarousel extends StatefulWidget {
  const KdsCarousel({
    super.key,
    required this.children,
    this.height = 240,
    this.viewportFraction = 0.84,
  });

  final List<Widget> children;
  final double height;
  final double viewportFraction;

  @override
  State<KdsCarousel> createState() => _KdsCarouselState();
}

class _KdsCarouselState extends State<KdsCarousel> {
  late final PageController _controller;
  int _currentPage = 0;

  @override
  void initState() {
    super.initState();
    _controller = PageController(viewportFraction: widget.viewportFraction);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (widget.children.length == 1) {
      return SizedBox(height: widget.height, child: widget.children.single);
    }
    final kds = Kds.of(context);
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        SizedBox(
          height: widget.height,
          child: PageView.builder(
            controller: _controller,
            padEnds: false,
            onPageChanged: (page) => setState(() => _currentPage = page),
            itemCount: widget.children.length,
            itemBuilder: (context, index) => AnimatedBuilder(
              animation: _controller,
              builder: (context, child) {
                var delta = 0.0;
                if (_controller.hasClients &&
                    _controller.position.haveDimensions) {
                  delta = ((_controller.page ?? 0) - index).clamp(-1.0, 1.0);
                }
                final distance = delta.abs();
                // Fisica de shelf: o cartao em foco cresce e sobe; os
                // vizinhos recuam menores e mais baixos.
                final scale = 1 - distance * 0.07;
                final lift = distance * 10;
                return Transform.translate(
                  offset: Offset(0, lift),
                  child: Transform.scale(
                    scale: scale,
                    alignment: Alignment.topCenter,
                    child: child,
                  ),
                );
              },
              child: Padding(
                padding: const EdgeInsets.only(right: KdsSpacingValues.s3),
                child: widget.children[index],
              ),
            ),
          ),
        ),
        const SizedBox(height: KdsSpacingValues.s3),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            for (var i = 0; i < widget.children.length; i++)
              AnimatedContainer(
                duration: const Duration(
                  milliseconds: KdsMotionValues.durationSlow,
                ),
                // A bolinha estica com mola ao virar indicador ativo —
                // overshoot lateral curto que faz o carrossel parecer vivo.
                curve: KdsMotion.bouncyCurve,
                margin: const EdgeInsets.symmetric(horizontal: 3),
                width: i == _currentPage ? 20 : 7,
                height: 7,
                decoration: BoxDecoration(
                  color: i == _currentPage
                      ? Kds.interactiveColor(context)
                      : kds.borderSubtle,
                  borderRadius: kds.pillRadius,
                ),
              ),
          ],
        ),
      ],
    );
  }
}

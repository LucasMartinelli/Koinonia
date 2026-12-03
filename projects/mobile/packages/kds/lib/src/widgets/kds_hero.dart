import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import '../theme/kds_theme.dart';
import 'kds_arch_pattern.dart';
import 'kds_motion.dart';

/// Hero imersivo editorial. A composição é assimétrica por design: identidade
/// e saudação no topo, título grande à esquerda, data monumental como grafismo
/// à direita e metadados compactos. Funciona sem fotografia porque a geometria
/// de arcos e a cor institucional carregam a atmosfera.
class KdsHero extends StatelessWidget {
  const KdsHero({
    super.key,
    this.greeting,
    required this.eyebrow,
    required this.title,
    required this.supportLine,
    required this.monumentalNumber,
    required this.monumentalLabel,
    this.actionLabel,
    this.onAction,
    this.heroTag,
    this.topClearance = 0,
  });

  final String? greeting;
  final String eyebrow;
  final String title;
  final String supportLine;
  final String monumentalNumber;
  final String monumentalLabel;
  final String? actionLabel;
  final VoidCallback? onAction;
  final Object? heroTag;

  /// Respiro extra no topo do conteúdo — usado quando navegação flutuante
  /// (ex.: botão de voltar) se sobrepõe ao painel.
  final double topClearance;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final inverse = colors.onInverseSurface;
    final inverseSecondary = inverse.withValues(alpha: 0.76);
    final size = MediaQuery.sizeOf(context);
    final compact = size.width < 350;
    // Landscape de telefone e janelas baixas: o hero compacta o ritmo vertical
    // em vez de monopolizar a altura útil da tela.
    final short = size.height < 500;
    final hasAction = actionLabel != null && onAction != null;

    final panel = ClipRRect(
      borderRadius: const BorderRadius.vertical(bottom: Radius.circular(36)),
      child: Container(
        width: double.infinity,
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              kds.surfaceInverse,
              Color.lerp(kds.surfaceInverse, colors.primary, 0.48)!,
            ],
          ),
        ),
        child: Stack(
          children: [
            const Positioned.fill(child: IgnorePointer(child: KdsArchPattern(opacity: 0.74))),
            Positioned(
              right: -30,
              top: 72,
              child: ExcludeSemantics(
                child: Text(
                  monumentalNumber,
                  style: TextStyle(
                    fontFamily: kds.fontFamilyDisplay,
                    fontSize: compact ? 118 : 150,
                    fontWeight: FontWeight.bold,
                    height: 0.82,
                    letterSpacing: -8,
                    color: inverse.withValues(alpha: 0.075),
                  ),
                ),
              ),
            ),
            SafeArea(
              bottom: false,
              child: Padding(
                padding: EdgeInsets.fromLTRB(
                  KdsSpacingValues.s5,
                  KdsSpacingValues.s4 + topClearance,
                  KdsSpacingValues.s5,
                  short ? KdsSpacingValues.s5 : KdsSpacingValues.s8,
                ),
                child: SingleChildScrollView(
                  // Durante a transição Hero o painel pode receber a geometria
                  // da origem por alguns frames. O conteúdo não deve estourar
                  // layout nesse intervalo; depois ele ocupa sua altura normal.
                  physics: const NeverScrollableScrollPhysics(),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                    if (greeting != null) ...[
                      Text(
                        greeting!,
                        style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: inverseSecondary),
                      ),
                      SizedBox(height: short ? KdsSpacingValues.s4 : compact ? KdsSpacingValues.s6 : KdsSpacingValues.s8),
                    ],
                    Text(
                      eyebrow,
                      style: Theme.of(context).textTheme.labelSmall?.copyWith(
                            color: kds.brandAccent,
                            fontWeight: FontWeight.bold,
                            letterSpacing: 1.8,
                          ),
                    ),
                    const SizedBox(height: KdsSpacingValues.s2),
                    ConstrainedBox(
                      constraints: BoxConstraints(maxWidth: MediaQuery.sizeOf(context).width * 0.72),
                      child: Text(
                        title,
                        style: kdsTypeRolesOf(context).display.copyWith(
                              fontSize: short ? 30 : compact ? 34 : 40,
                              height: 1.02,
                              letterSpacing: -1.1,
                              color: inverse,
                            ),
                      ),
                    ),
                    const SizedBox(height: KdsSpacingValues.s4),
                    Text(
                      monumentalLabel,
                      style: Theme.of(context).textTheme.labelMedium?.copyWith(
                            color: kds.brandAccent,
                            fontWeight: FontWeight.bold,
                          ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      supportLine,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: inverseSecondary,
                            height: 1.35,
                          ),
                    ),
                    // Quando há ação, o painel reserva a área dela como espaço
                    // vazio. O botão real flutua fora da subárvore do Hero —
                    // durante o voo compartilhado, o conteúdo que viaja é só o
                    // núcleo editorial idêntico nas duas telas, e espaço vazio
                    // não estoura layout quando a geometria intermediária é
                    // menor que a da origem.
                    if (hasAction) const SizedBox(height: KdsSpacingValues.s5 + 48),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );

    final tagged = heroTag == null ? panel : Hero(tag: heroTag!, child: panel);
    final composed = !hasAction
        ? tagged
        : Stack(
            children: [
              tagged,
              Positioned(
                left: KdsSpacingValues.s5,
                bottom: short ? KdsSpacingValues.s5 : KdsSpacingValues.s8,
                child: Material(
                  color: inverse.withValues(alpha: 0.12),
                  borderRadius: kds.pillRadius,
                  child: InkWell(
                    borderRadius: kds.pillRadius,
                    onTap: onAction,
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(minHeight: 48),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 11),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(
                              actionLabel!,
                              style: Theme.of(context).textTheme.labelMedium?.copyWith(color: inverse),
                            ),
                            const SizedBox(width: 6),
                            Icon(Icons.arrow_forward, size: 17, color: inverse),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ],
          );
    if (KdsMotion.reduceMotion(context)) return composed;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: KdsMotion.emphasized,
      curve: KdsMotion.entrance,
      builder: (context, value, child) => Opacity(
        opacity: value,
        child: Transform.translate(offset: Offset(0, 16 * (1 - value)), child: child),
      ),
      child: composed,
    );
  }
}

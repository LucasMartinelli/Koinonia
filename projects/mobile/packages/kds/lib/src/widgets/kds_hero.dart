import 'package:material_ui/material_ui.dart';

import '../gen/kds_tokens.g.dart';
import 'package:heroine/heroine.dart';
import '../theme/kds_theme.dart';
import 'kds_glass.dart';
import 'kds_motion.dart';
import 'kds_pressable.dart';

/// Hero editorial compacto. A peça principal é um painel em camadas — imagem
/// quando a igreja a fornece, gradiente e luz da instância quando não há
/// fotografia — e a tipografia ocupa a largura inteira, sem elementos
/// laterais disputando espaço com o texto.
class KdsHero extends StatelessWidget {
  const KdsHero({
    super.key,
    this.greeting,
    this.contextLabel,
    required this.eyebrow,
    required this.title,
    required this.supportLine,
    this.actionLabel,
    this.onAction,
    this.heroTag,
    this.topTrailing,
    this.image,
    this.topClearance = 0,
    this.immersive = false,
    this.parallax = 0,
  });

  final String? greeting;

  /// Contexto institucional curto ao lado da saudação (ex.: nome da instância).
  final String? contextLabel;
  final String eyebrow;
  final String title;
  final String supportLine;
  final String? actionLabel;
  final VoidCallback? onAction;
  final Object? heroTag;

  /// Controle contextual fora da subárvore do Hero compartilhado. Na home é
  /// o acesso a avisos; no detalhe, normalmente permanece vazio.
  final Widget? topTrailing;

  /// Fotografia institucional opcional. Sem ela, o painel permanece completo
  /// com gradiente e luz derivados dos tokens da instância.
  final ImageProvider? image;

  /// Respiro extra no topo do conteúdo — usado quando navegação flutuante
  /// (ex.: botão de voltar) se sobrepõe ao painel.
  final double topClearance;

  /// Quando verdadeiro, o painel sangra até as bordas da tela e entra na área
  /// do status bar: sem margens laterais, arredondando apenas a base. É o
  /// modo editorial imersivo da Home — o contraste com o canvas claro acontece
  /// na curva inferior, não em uma moldura afastada das bordas.
  final bool immersive;

  /// Progresso normalizado do afastamento inicial da rolagem. A imagem reage
  /// com um deslocamento curto dentro do recorte do painel; o conteúdo editorial
  /// permanece estável para não prejudicar leitura nem desempenho.
  final double parallax;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final inverse = colors.onInverseSurface;
    final inverseSecondary = inverse.withValues(alpha: 0.76);
    final size = MediaQuery.sizeOf(context);
    final compact = size.width < 360;
    // Landscape de telefone e janelas baixas: o hero compacta o ritmo vertical
    // em vez de monopolizar a altura útil da tela.
    final short = size.height < 500;
    final hasAction = actionLabel != null && onAction != null;
    final horizontalInset = compact ? 12.0 : 16.0;
    final titleSize = short
        ? KdsTypographyValues.fontSizeDisplaySm
        : compact
        ? 27.0
        : 28.5;
    final parallaxValue = parallax.clamp(0.0, 1.0).toDouble();
    final supportLines = supportLine
        .split('\n')
        .where((line) => line.trim().isNotEmpty)
        .toList(growable: false);

    final dark = Theme.of(context).brightness == Brightness.dark;
    final first = dark
        ? Color.lerp(kds.surfaceInverse, colors.surface, 0.22)!
        : kds.surfaceInverse;
    final second = Color.lerp(
      kds.surfaceInverse,
      colors.primary,
      dark ? 0.34 : 0.42,
    )!;
    final third = Color.lerp(
      kds.surfaceInverse,
      colors.primary,
      dark ? 0.68 : 0.72,
    )!;
    final shade = colors.scrim;

    final panel = Container(
      width: double.infinity,
      constraints: BoxConstraints(
        minHeight: immersive
            ? short
                  ? 216
                  : compact
                  ? 244
                  : 262
            : 0,
      ),
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        borderRadius: immersive
            ? const BorderRadius.vertical(bottom: Radius.circular(28))
            : BorderRadius.circular(22),
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          stops: const [0, 0.56, 1],
          colors: [first, second, third],
        ),
        border: Border.all(
          color: inverse.withValues(alpha: dark ? 0.10 : 0.045),
        ),
        boxShadow: [
          BoxShadow(
            color: kds.surfaceInverse.withValues(alpha: dark ? 0.22 : 0.11),
            blurRadius: 18,
            offset: const Offset(0, 9),
          ),
        ],
      ),
      child: Stack(
        children: [
          if (image != null) ...[
            Positioned.fill(
              child: Transform.translate(
                offset: Offset(0, 20 * parallaxValue),
                child: Transform.scale(
                  scale: 1.075,
                  child: Image(
                    // Decodifica no tamanho físico de exibição: o asset de
                    // 1600px custaria ~6,8 MB decodificado por instância;
                    // em um telefone comum o painel usa menos da metade disso.
                    image: ResizeImage.resizeIfNeeded(
                      (size.width * MediaQuery.devicePixelRatioOf(context))
                          .round(),
                      null,
                      image!,
                    ),
                    fit: BoxFit.cover,
                    alignment: Alignment.centerRight,
                    filterQuality: FilterQuality.medium,
                  ),
                ),
              ),
            ),
            // A fotografia conduz o painel. A sombra nasce na área do texto e
            // abre o terço superior/direito para a luz original da cena; não há
            // véu azul uniforme cobrindo a imagem inteira.
            Positioned.fill(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  gradient: RadialGradient(
                    center: const Alignment(-0.78, 0.56),
                    radius: 1.16,
                    stops: const [0, 0.48, 1],
                    colors: [
                      shade.withValues(alpha: dark ? 0.76 : 0.68),
                      shade.withValues(alpha: dark ? 0.36 : 0.27),
                      shade.withValues(alpha: 0.02),
                    ],
                  ),
                ),
              ),
            ),
            Positioned.fill(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    stops: const [0, 0.34, 1],
                    colors: [
                      shade.withValues(alpha: 0.25),
                      shade.withValues(alpha: 0.02),
                      shade.withValues(alpha: dark ? 0.55 : 0.43),
                    ],
                  ),
                ),
              ),
            ),
          ] else ...[
            // Sem fotografia: gradiente da instância com uma floração de luz
            // suave — nunca linhas ou arcos tramados sobre o conteúdo.
            Positioned(
              right: -60,
              top: -70,
              child: IgnorePointer(
                child: Container(
                  width: 220,
                  height: 220,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    gradient: RadialGradient(
                      colors: [
                        inverse.withValues(alpha: 0.10),
                        inverse.withValues(alpha: 0.0),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ],
          Padding(
            padding: EdgeInsets.fromLTRB(
              24,
              15 +
                  topClearance +
                  (immersive ? MediaQuery.paddingOf(context).top : 0),
              24,
              immersive ? 44 : 16,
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
                    Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                greeting!,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: Theme.of(context).textTheme.bodyMedium
                                    ?.copyWith(
                                      color: inverse,
                                      fontSize: 14.5,
                                      fontWeight: FontWeight.w700,
                                      height: 1.2,
                                    ),
                              ),
                              if (contextLabel != null) ...[
                                const SizedBox(height: 1),
                                Text(
                                  contextLabel!,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: Theme.of(context).textTheme.bodySmall
                                      ?.copyWith(
                                        color: inverseSecondary,
                                        fontSize: 12,
                                        height: 1.2,
                                      ),
                                ),
                              ],
                            ],
                          ),
                        ),
                        if (topTrailing != null) const SizedBox(width: 44),
                      ],
                    ),
                    const SizedBox(height: 18),
                  ],
                  Text(
                    eyebrow,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.labelMedium?.copyWith(
                      color: inverseSecondary,
                      fontWeight: FontWeight.w700,
                      fontSize: 12,
                      height: 1.2,
                    ),
                  ),
                  const SizedBox(height: 7),
                  ConstrainedBox(
                    constraints: BoxConstraints(maxWidth: size.width * 0.78),
                    child: Text(
                      title,
                      maxLines: short ? 2 : 3,
                      overflow: TextOverflow.ellipsis,
                      style: kdsTypeRolesOf(context).display.copyWith(
                        fontSize: titleSize,
                        height: 1.08,
                        letterSpacing: -0.55,
                        color: inverse,
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  if (supportLines.isNotEmpty)
                    ConstrainedBox(
                      constraints: BoxConstraints(maxWidth: size.width * 0.82),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            supportLines.first,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: Theme.of(context).textTheme.bodySmall
                                ?.copyWith(
                                  color: inverse.withValues(alpha: 0.93),
                                  height: 1.32,
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w700,
                                ),
                          ),
                          if (supportLines.length > 1) ...[
                            const SizedBox(height: 2),
                            Text(
                              supportLines.skip(1).join('\n'),
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                              style: Theme.of(context).textTheme.bodySmall
                                  ?.copyWith(
                                    color: inverseSecondary,
                                    height: 1.3,
                                    fontSize: 13,
                                  ),
                            ),
                          ],
                        ],
                      ),
                    ),
                  // A ação real flutua fora da subárvore do Hero — durante o
                  // voo compartilhado viaja só o núcleo editorial comum às telas.
                  // A reserva cobre a altura do alvo (44) mais o respiro entre
                  // o texto de apoio e a ação: sem o excedente o texto quase
                  // encosta na ação, porque ela ocupa a reserva inteira.
                  if (hasAction) const SizedBox(height: 44 + 12),
                ],
              ),
            ),
          ),
        ],
      ),
    );

    final tagged = heroTag == null
        ? panel
        // Voo compartilhado com física de mola: o painel aterrissa no
        // detalhe com o mesmo overshoot sutil do resto da interface.
        : Heroine(tag: heroTag!, motion: KdsMotion.springSnappy, child: panel);

    final action = !hasAction
        ? null
        : KdsPressable(
            semanticLabel: actionLabel!,
            focusBorderRadius: kds.pillRadius,
            onPressed: onAction,
            child: KdsGlass(
              inverse: true,
              borderRadius: kds.pillRadius,
              blur: 14,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: ConstrainedBox(
                constraints: const BoxConstraints(minHeight: 44, minWidth: 48),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      actionLabel!,
                      style: Theme.of(context).textTheme.labelMedium?.copyWith(
                        color: inverse,
                        fontSize: 13.5,
                        fontWeight: FontWeight.w800,
                        letterSpacing: -0.1,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Icon(
                      Icons.arrow_forward,
                      size: 15,
                      color: inverse.withValues(alpha: 0.92),
                    ),
                  ],
                ),
              ),
            ),
          );

    final composed = Stack(
      children: [
        tagged,
        if (topTrailing != null)
          Positioned(
            top: 11 + (immersive ? MediaQuery.paddingOf(context).top : 0),
            right: 20,
            child: topTrailing!,
          ),
        if (action != null)
          Positioned(left: 24, bottom: immersive ? 39 : 16, child: action),
      ],
    );

    final inset = immersive
        ? composed
        : SafeArea(
            bottom: false,
            child: Padding(
              padding: EdgeInsets.fromLTRB(
                horizontalInset,
                8,
                horizontalInset,
                0,
              ),
              child: composed,
            ),
          );

    if (KdsMotion.reduceMotion(context)) return inset;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: KdsMotion.expressive,
      // Painel grande usa mola snappy: overshoot mínimo, assentamento
      // físico — quique demais em superfície inteira pesa na composição.
      curve: KdsMotion.snappyCurve,
      builder: (context, value, child) => Opacity(
        opacity: (value / 0.5).clamp(0.0, 1.0).toDouble(),
        child: Transform.translate(
          offset: Offset(0, 30 * (1 - value)),
          child: Transform.scale(
            scale: 0.975 + 0.025 * value,
            child: child,
          ),
        ),
      ),
      child: inset,
    );
  }
}

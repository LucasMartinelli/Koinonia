import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../mock/mock_data.dart';
import '../shared/app_icons.dart';

/// Identidade visual ministerial dos grupos. A diferenciação nasce de motivo,
/// composição e fotografia — nunca de uma cor arbitrária por departamento nem
/// de uma inicial tipográfica solta.
enum GroupVisualMotif {
  music,
  youth,
  prayer,
  teaching,
  teens,
  serving,
  community,
}

GroupVisualMotif groupVisualMotif(Group group) {
  final text = '${group.name} ${group.department}'.toLowerCase();
  bool hasAny(List<String> terms) => terms.any(text.contains);

  if (hasAny(const ['louvor', 'música', 'musica', 'coral'])) {
    return GroupVisualMotif.music;
  }
  if (hasAny(const ['intercessão', 'intercessao', 'oração', 'oracao'])) {
    return GroupVisualMotif.prayer;
  }
  if (hasAny(const [
    'escola bíblica',
    'escola biblica',
    'ensino',
    'bíblia',
    'biblia',
  ])) {
    return GroupVisualMotif.teaching;
  }
  if (hasAny(const ['adolescent'])) {
    return GroupVisualMotif.teens;
  }
  if (hasAny(const ['jovens', 'juventude'])) {
    return GroupVisualMotif.youth;
  }
  if (hasAny(const ['serviço', 'servico', 'apoio', 'diacon'])) {
    return GroupVisualMotif.serving;
  }
  return GroupVisualMotif.community;
}

IconData groupVisualIcon(Group group) => switch (groupVisualMotif(group)) {
  GroupVisualMotif.music => AppIcons.microphoneStage,
  GroupVisualMotif.youth => AppIcons.usersFour,
  GroupVisualMotif.prayer => AppIcons.handsPraying,
  GroupVisualMotif.teaching => AppIcons.bookOpen,
  GroupVisualMotif.teens => AppIcons.student,
  GroupVisualMotif.serving => AppIcons.handHeart,
  GroupVisualMotif.community => AppIcons.usersThree,
};

ImageProvider? groupCoverImage(Group group) {
  final path = group.coverImagePath;
  return path == null ? null : AssetImage(path);
}

String groupHeroTag(Group group) => 'group-cover-${group.id}';

/// Capa ministerial compartilhada entre listagem e detalhe. Com fotografia,
/// ela é a própria mídia; sem fotografia, uma composição tonal usa o motivo
/// do ministério em escala cropada, com geometria discreta derivada dos tokens.
class GroupCoverArt extends StatelessWidget {
  const GroupCoverArt({
    super.key,
    required this.group,
    this.image,
    this.variant = 0,
    this.compact = false,
    this.borderRadius,
  });

  final Group group;
  final ImageProvider? image;

  /// Variação estável de composição. Muda o arranjo, não a paleta semântica.
  final int variant;
  final bool compact;
  final BorderRadius? borderRadius;

  @override
  Widget build(BuildContext context) {
    final radius = borderRadius ?? BorderRadius.zero;
    return ClipRRect(
      borderRadius: radius,
      child: image == null
          ? _FallbackArt(group: group, variant: variant, compact: compact)
          : _PhotoArt(image: image!),
    );
  }
}

class _PhotoArt extends StatelessWidget {
  const _PhotoArt({required this.image});

  final ImageProvider image;

  @override
  Widget build(BuildContext context) {
    final inverse = Kds.of(context).surfaceInverse;
    return LayoutBuilder(
      builder: (context, constraints) {
        // Decodificação dimensionada à exibição: a miniatura de 44px na
        // listagem e a capa cheia do detalhe não devem pagar o custo do
        // asset em resolução integral.
        final dpr = MediaQuery.devicePixelRatioOf(context);
        final width = constraints.maxWidth;
        final cacheWidth = width.isFinite && width > 0
            ? (width * dpr).round()
            : null;
        return Stack(
          fit: StackFit.expand,
          children: [
            Image(
              image: ResizeImage.resizeIfNeeded(cacheWidth, null, image),
              fit: BoxFit.cover,
              filterQuality: FilterQuality.medium,
            ),
            DecoratedBox(
              decoration: BoxDecoration(color: inverse.withValues(alpha: 0.10)),
            ),
          ],
        );
      },
    );
  }
}

class _FallbackArt extends StatelessWidget {
  const _FallbackArt({
    required this.group,
    required this.variant,
    required this.compact,
  });

  final Group group;
  final int variant;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final inverse = colors.onInverseSurface;
    final icon = groupVisualIcon(group);
    final phase = (variant % 4) * 0.05;

    // O fallback é mineral/editorial, não uma variação do hero institucional:
    // o azul forte é quase todo neutralizado pelo scrim do tema e a identidade
    // passa para motivo, crop e acento quente.
    final deep = Color.lerp(kds.surfaceInverse, colors.scrim, 0.86)!;
    final middle = Color.lerp(kds.surfaceInverse, colors.scrim, 0.68 + phase)!;
    final quiet = Color.lerp(kds.surfaceInverse, colors.scrim, 0.48 - phase)!;

    return DecoratedBox(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [deep, middle, quiet],
        ),
      ),
      child: Stack(
        fit: StackFit.expand,
        children: [
          Positioned(
            right: compact ? -34 : -58 - variant * 5,
            top: compact ? -30 : -48,
            child: Transform.rotate(
              angle: -0.24,
              child: Container(
                width: compact ? 92 : 176,
                height: compact ? 112 : 210,
                decoration: BoxDecoration(
                  color: inverse.withValues(alpha: compact ? 0.075 : 0.06),
                  borderRadius: BorderRadius.circular(8),
                ),
              ),
            ),
          ),
          Positioned(
            left: compact ? -24 : -40,
            bottom: compact ? -30 : -56,
            child: Transform.rotate(
              angle: 0.18,
              child: Container(
                width: compact ? 68 : 154,
                height: compact ? 88 : 188,
                decoration: BoxDecoration(
                  color: kds.brandAccent.withValues(
                    alpha: compact ? 0.16 : 0.12,
                  ),
                  borderRadius: BorderRadius.circular(8),
                ),
              ),
            ),
          ),
          Positioned(
            right: compact ? -10 : 10,
            bottom: compact ? -18 : -12,
            child: Icon(
              icon,
              size: compact ? 58 : 104,
              color: inverse.withValues(alpha: compact ? 0.18 : 0.11),
            ),
          ),
          Align(
            alignment: compact ? Alignment.center : const Alignment(0.74, 0.12),
            child: Container(
              width: compact ? 30 : 46,
              height: compact ? 30 : 46,
              decoration: BoxDecoration(
                color: kds.brandAccent.withValues(alpha: compact ? 0.15 : 0.17),
                borderRadius: BorderRadius.circular(compact ? 9 : 12),
                border: Border.all(
                  color: kds.brandAccent.withValues(alpha: 0.30),
                ),
              ),
              alignment: Alignment.center,
              child: Icon(
                icon,
                size: compact ? 17 : 23,
                color: Color.lerp(kds.brandAccent, inverse, 0.24),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

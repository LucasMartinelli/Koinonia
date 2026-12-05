import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:heroine/heroine.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/repositories.dart';
import '../tenant/tenant_config.dart';
import 'date_format.dart';
import '../shared/app_icons.dart';
import '../shared/error_copy.dart';
import 'scale_carousel_card.dart';
import 'staggered_entrance.dart';

AgendaItem? _nextHomeEvent(List<AgendaItem> items) =>
    items.where((i) => i.kind == 'culto').firstOrNull ?? items.firstOrNull;

/// Início: uma página editorial de acompanhamento da vida da igreja — não um
/// catálogo de funções. O hero responde “o que vem agora”, a primeira seção
/// responde “o que precisa de mim” e o restante revela descoberta e avisos.
class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> {
  late final ScrollController _scrollController;
  late final ValueNotifier<double> _heroParallax;

  @override
  void initState() {
    super.initState();
    _scrollController = ScrollController()..addListener(_syncHeroParallax);
    _heroParallax = ValueNotifier(0);
  }

  void _syncHeroParallax() {
    final next = (_scrollController.offset / 240).clamp(0.0, 1.0).toDouble();
    if ((next - _heroParallax.value).abs() > 0.012) {
      _heroParallax.value = next;
    }
  }

  @override
  void dispose() {
    _scrollController
      ..removeListener(_syncHeroParallax)
      ..dispose();
    _heroParallax.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final session = ref.watch(sessionProvider);
    final tenant = ref.watch(tenantConfigProvider);
    final agenda = ref.watch(agendaProvider);
    final scales = ref.watch(myScalesProvider);
    final notices = ref.watch(noticesProvider);
    final horizontal = MediaQuery.sizeOf(context).width < 360 ? 12.0 : 16.0;
    final bottomPadding = 88 + MediaQuery.paddingOf(context).bottom;

    return RefreshIndicator(
      onRefresh: () async {
        ref.invalidate(agendaProvider);
        ref.invalidate(myScalesProvider);
        ref.invalidate(noticesProvider);
      },
      child: ListView(
        controller: _scrollController,
        padding: EdgeInsets.only(bottom: bottomPadding),
        children: [
          agenda.when(
            loading: () => const KdsHeroSkeleton(),
            error: (error, _) => Padding(
              padding: EdgeInsets.all(horizontal),
              child: KdsNotice(
                flavor: KdsNoticeFlavor.danger,
                message: errorMessageFor(l10n, error, l10n.homeAgendaError),
                actionLabel: l10n.commonRetry,
                onAction: () => ref.invalidate(agendaProvider),
              ),
            ),
            data: (items) {
              final next = _nextHomeEvent(items);
              if (next == null) return const SizedBox.shrink();
              return AnimatedBuilder(
                animation: _heroParallax,
                builder: (context, _) => KdsHero(
                  immersive: true,
                  image: tenant.heroImage,
                  parallax: _heroParallax.value,
                  greeting: l10n.homeGreeting(
                    session.displayName.split(' ').first,
                  ),
                  contextLabel: tenant.name,
                  eyebrow: l10n.homeNextService,
                  title: next.title,
                  supportLine: [
                    '${formatWeekdayDayMonth(next.start)} · ${formatTime(next.start)}',
                    next.location ?? next.unitLabel,
                  ].join('\n'),
                  actionLabel: l10n.homeViewDetails,
                  onAction: () => context.push('/evento/${next.id}?hero=home'),
                  heroTag: 'home-event-${next.id}',
                  topTrailing: _HomeNotificationButton(
                    onPressed: () => context.push('/avisos'),
                  ),
                ),
              );
            },
          ),
          // Todo o conteúdo pós-hero sobe 22px em conjunto. Transform preserva
          // hit-testing e os espaçamentos internos; como o bloco é pintado
          // depois do hero, o cartão de escala invade a zona curva do painel,
          // costurando as superfícies em camadas — em vez de blocos soltos.
          Transform.translate(
            offset: const Offset(0, -22),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Padding(
                  padding: EdgeInsets.symmetric(horizontal: horizontal),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      StaggeredEntrance(
                        index: 2,
                        child: scales.when(
                          loading: () => const KdsAgendaCardSkeleton(),
                          error: (error, _) => KdsNotice(
                            flavor: KdsNoticeFlavor.danger,
                            message: errorMessageFor(
                              l10n,
                              error,
                              l10n.scalesLoadError,
                            ),
                            actionLabel: l10n.commonRetry,
                            onAction: () => ref.invalidate(myScalesProvider),
                          ),
                          data: (items) {
                            if (items.isEmpty) {
                              return KdsEmptyState(
                                title: l10n.homeNoScalesTitle,
                                message: l10n.homeNoScales,
                                icon: AppIcons.handHeart,
                              );
                            }
                            return _HomeScaleAttention(items: items);
                          },
                        ),
                      ),
                      StaggeredEntrance(
                        index: 3,
                        child: KdsSectionHeader(
                          title: l10n.homeChurchLifeTitle,
                          actionLabel: l10n.homeSeeAll,
                          onAction: () => context.go('/agenda'),
                          padding: const EdgeInsets.only(top: 22, bottom: 8),
                        ),
                      ),
                    ],
                  ),
                ),
                StaggeredEntrance(
                  index: 4,
                  child: agenda.when(
                    loading: () => Padding(
                      padding: EdgeInsets.symmetric(horizontal: horizontal),
                      child: const KdsAgendaCardSkeleton(),
                    ),
                    error: (error, _) => Padding(
                      padding: EdgeInsets.symmetric(horizontal: horizontal),
                      child: KdsNotice(
                        flavor: KdsNoticeFlavor.danger,
                        message: errorMessageFor(
                          l10n,
                          error,
                          l10n.homeAgendaError,
                        ),
                        actionLabel: l10n.commonRetry,
                        onAction: () => ref.invalidate(agendaProvider),
                      ),
                    ),
                    data: (items) {
                      final next = _nextHomeEvent(items);
                      final discovery = items
                          .where((item) => item.id != next?.id)
                          .where((item) => !item.cancelled)
                          .toList(growable: false);
                      return Padding(
                        padding: EdgeInsets.symmetric(horizontal: horizontal),
                        child: _HomeChurchLife(items: discovery),
                      );
                    },
                  ),
                ),
                Padding(
                  padding: EdgeInsets.symmetric(horizontal: horizontal),
                  child: StaggeredEntrance(
                    index: 5,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        KdsSectionHeader(
                          title: l10n.homeLatestNotices,
                          actionLabel: l10n.homeSeeAll,
                          onAction: () => context.push('/avisos'),
                          padding: const EdgeInsets.only(top: 23, bottom: 1),
                        ),
                        notices.when(
                          loading: () => const KdsSkeleton(height: 64),
                          error: (error, _) => KdsNotice(
                            flavor: KdsNoticeFlavor.danger,
                            message: errorMessageFor(
                              l10n,
                              error,
                              l10n.homeNoticesError,
                            ),
                            actionLabel: l10n.commonRetry,
                            onAction: () => ref.invalidate(noticesProvider),
                          ),
                          data: (items) => items.isEmpty
                              ? Padding(
                                  padding: const EdgeInsets.only(top: 6),
                                  child: Text(
                                    l10n.homeNoticesEmpty,
                                    style: Theme.of(context)
                                        .textTheme
                                        .bodyMedium
                                        ?.copyWith(
                                          color: Kds.of(context).textSecondary,
                                        ),
                                  ),
                                )
                              : Column(
                                  children: [
                                    for (final notice in items.take(2))
                                      _NoticeRow(notice: notice),
                                  ],
                                ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _HomeScaleAttention extends ConsumerStatefulWidget {
  const _HomeScaleAttention({required this.items});

  final List<ScaleAssignment> items;

  @override
  ConsumerState<_HomeScaleAttention> createState() =>
      _HomeScaleAttentionState();
}

class _HomeScaleAttentionState extends ConsumerState<_HomeScaleAttention> {
  final _settledIds = <String>{};
  String? _transitioningId;
  Timer? _transitionTimer;

  @override
  void dispose() {
    _transitionTimer?.cancel();
    super.dispose();
  }

  void _handleSettled(String scaleId) {
    if (_settledIds.contains(scaleId)) return;
    _transitionTimer?.cancel();
    setState(() {
      _settledIds.add(scaleId);
      _transitioningId = scaleId;
    });
    // A confirmação precisa ser percebida antes da recomposição. Depois de um
    // instante curto, a próxima pendência assume o espaço — sem atrasar o envio
    // nem manter um cartão já resolvido como se ainda exigisse ação.
    _transitionTimer = Timer(const Duration(milliseconds: 1400), () {
      if (!mounted) return;
      setState(() => _transitioningId = null);
    });
  }

  @override
  Widget build(BuildContext context) {
    final actionable = widget.items
        .where((scale) => !scale.confirmed && !_settledIds.contains(scale.id))
        .toList(growable: false);
    final transitioning = _transitioningId == null
        ? null
        : widget.items
              .where((scale) => scale.id == _transitioningId)
              .firstOrNull;
    final highlight =
        transitioning ?? actionable.firstOrNull ?? widget.items.firstOrNull;
    if (highlight == null) return const SizedBox.shrink();

    return AnimatedSwitcher(
      duration: KdsMotion.duration(context, KdsMotion.moderate),
      switchInCurve: KdsMotion.entrance,
      switchOutCurve: KdsMotion.exit,
      transitionBuilder: (child, animation) => FadeTransition(
        opacity: animation,
        child: SlideTransition(
          position: Tween<Offset>(
            begin: const Offset(0, 0.045),
            end: Offset.zero,
          ).animate(animation),
          child: child,
        ),
      ),
      child: ScaleCarouselCard(
        key: ValueKey(highlight.id),
        scale: highlight,
        compact: true,
        eyebrow: AppLocalizations.of(context).homeAttentionTitle,
        onSettled: (_) => _handleSettled(highlight.id),
      ),
    );
  }
}

class _HomeNotificationButton extends StatelessWidget {
  const _HomeNotificationButton({required this.onPressed});

  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final inverse = Theme.of(context).colorScheme.onInverseSurface;
    final l10n = AppLocalizations.of(context);
    return KdsPressable(
      semanticLabel: l10n.noticesShort,
      scale: 0.94,
      focusBorderRadius: BorderRadius.circular(22),
      onPressed: onPressed,
      child: SizedBox(
        width: 44,
        height: 44,
        child: Center(
          child: Container(
            width: 31,
            height: 31,
            decoration: BoxDecoration(
              color: inverse.withValues(alpha: 0.13),
              shape: BoxShape.circle,
              border: Border.all(color: inverse.withValues(alpha: 0.16)),
            ),
            alignment: Alignment.center,
            child: Icon(AppIcons.bell, size: 17, color: inverse),
          ),
        ),
      ),
    );
  }
}

bool _isRoutineItem(AgendaItem item) =>
    item.kind == 'ensaio' ||
    (item.kind == 'culto' && item.recurrence != null);

String _kindLabel(AppLocalizations l10n, AgendaItem item) => switch (item.kind) {
  'culto' => l10n.kindService,
  'ensaio' => l10n.kindRehearsal,
  _ => l10n.kindEvent,
};

class _HomeChurchLife extends StatelessWidget {
  const _HomeChurchLife({required this.items});

  final List<AgendaItem> items;

  @override
  Widget build(BuildContext context) {
    if (items.isEmpty) {
      return Text(
        AppLocalizations.of(context).homeChurchLifeEmpty,
        style: Theme.of(context).textTheme.bodyMedium?.copyWith(
          color: Kds.of(context).textSecondary,
        ),
      );
    }
    final featured = items.where((item) => !_isRoutineItem(item)).firstOrNull;
    final compact = items
        .where((item) => item.id != featured?.id)
        .take(3)
        .toList(growable: false);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (featured != null) ...[
          _FeaturedEventCard(item: featured),
          const SizedBox(height: 5),
        ],
        for (var index = 0; index < compact.length; index++)
          _CompactEventRow(
            item: compact[index],
            showDivider: index < compact.length - 1,
          ),
      ],
    );
  }
}

class _FeaturedEventCard extends StatelessWidget {
  const _FeaturedEventCard({required this.item});

  final AgendaItem item;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final inverse = colors.onInverseSurface;
    final l10n = AppLocalizations.of(context);
    final dark = Theme.of(context).brightness == Brightness.dark;
    final textScale = MediaQuery.textScalerOf(context).scale(1.0);
    final scaleBoost = (textScale - 1).clamp(0.0, 0.6).toDouble();
    final foreground = dark ? inverse : colors.onSurface;
    final base = dark
        ? Color.lerp(kds.surfaceMuted, colors.scrim, 0.12)!
        : Color.lerp(colors.surface, kds.brandAccent, 0.105)!;
    final depth = dark
        ? Color.lerp(kds.surfaceMuted, colors.scrim, 0.28)!
        : Color.lerp(colors.surface, kds.brandAccent, 0.21)!;
    final glow = kds.brandAccent;

    return KdsPressable(
      semanticLabel:
          '${_kindLabel(l10n, item)}, ${item.title}, ${formatDateLong(item.start)}, ${formatTime(item.start)}, ${item.location ?? item.unitLabel}',
      focusBorderRadius: BorderRadius.circular(18),
      onPressed: () => context.push('/evento/${item.id}?hero=discovery'),
      child: Heroine(
        tag: 'discovery-event-${item.id}',
        motion: KdsMotion.springSnappy,
        child: Container(
          height: 154 + scaleBoost * 64,
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(18),
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [base, depth],
            ),
            border: Border.all(
              color: dark
                  ? inverse.withValues(alpha: 0.08)
                  : kds.brandAccent.withValues(alpha: 0.16),
            ),
          ),
          child: Stack(
            fit: StackFit.expand,
            children: [
              Positioned(
                right: -36,
                top: -54,
                child: IgnorePointer(
                  child: Container(
                    width: 168,
                    height: 168,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      gradient: RadialGradient(
                        colors: [
                          glow.withValues(alpha: dark ? 0.30 : 0.30),
                          glow.withValues(alpha: 0),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
              Positioned(
                right: -4,
                bottom: -18,
                child: IgnorePointer(
                  child: Text(
                    formatDayNumber(item.start).padLeft(2, '0'),
                    style: TextStyle(
                      fontFamily: kds.fontFamilyDisplay,
                      fontSize: 96,
                      fontWeight: FontWeight.bold,
                      height: 0.8,
                      letterSpacing: -4,
                      color: kds.brandAccent.withValues(alpha: dark ? 0.12 : 0.18),
                      fontFeatures: const [FontFeature.tabularFigures()],
                    ),
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Text(
                          _kindLabel(l10n, item),
                          style: Theme.of(context).textTheme.labelMedium
                              ?.copyWith(
                                color: kds.textSecondary,
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                              ),
                        ),
                        const Spacer(),
                        Icon(
                          AppIcons.arrowUpRight,
                          size: 16,
                          color: foreground.withValues(alpha: 0.66),
                        ),
                      ],
                    ),
                    const Spacer(),
                    ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 272),
                      child: Text(
                        item.title,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: Theme.of(context).textTheme.titleLarge?.copyWith(
                          color: foreground,
                          fontSize: 21,
                          fontWeight: FontWeight.w600,
                          height: 1.12,
                          letterSpacing: -0.45,
                        ),
                      ),
                    ),
                    const SizedBox(height: 7),
                    Text(
                      '${formatWeekdayDayMonth(item.start)} · ${formatTime(item.start)}',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: foreground.withValues(alpha: 0.82),
                        fontSize: 12.5,
                        fontWeight: FontWeight.w700,
                        height: 1.25,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      item.location ?? item.unitLabel,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: kds.textTertiary,
                        fontSize: 12.5,
                        height: 1.2,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _CompactEventRow extends StatelessWidget {
  const _CompactEventRow({required this.item, required this.showDivider});

  final AgendaItem item;
  final bool showDivider;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final l10n = AppLocalizations.of(context);
    final weekday = DateFormat.E('pt').format(item.start).replaceAll('.', '');
    final cadence = item.recurrence ?? weekday;

    return KdsPressable(
      semanticLabel:
          '${_kindLabel(l10n, item)}, ${item.title}, ${formatDateLong(item.start)}, ${formatTime(item.start)}, ${item.location ?? item.unitLabel}',
      onPressed: () => context.push('/evento/${item.id}'),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 12),
        decoration: BoxDecoration(
          border: showDivider
              ? Border(
                  bottom: BorderSide(
                    color: kds.borderSubtle.withValues(alpha: 0.48),
                  ),
                )
              : null,
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.only(top: 1),
              child: KdsDateMark(
                day: formatDayNumber(item.start),
                month: formatMonthAbbrev(item.start),
                compact: true,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    item.title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.titleSmall?.copyWith(
                      color: colors.onSurface,
                      fontSize: 15.5,
                      fontWeight: FontWeight.w600,
                      height: 1.18,
                    ),
                  ),
                  const SizedBox(height: 3),
                  Text(
                    '${_kindLabel(l10n, item)} · $cadence · ${formatTime(item.start)}',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: kds.textSecondary,
                      fontSize: 12.5,
                      fontWeight: FontWeight.w700,
                      height: 1.2,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    item.location ?? item.unitLabel,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: kds.textTertiary,
                      fontSize: 12.5,
                      height: 1.2,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Padding(
              padding: const EdgeInsets.only(top: 11),
              child: Icon(
                AppIcons.caretRight,
                size: 14,
                color: kds.textSecondary.withValues(alpha: 0.60),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _NoticeRow extends StatelessWidget {
  const _NoticeRow({required this.notice});

  final Notice notice;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    return KdsPressable(
      semanticLabel: notice.title,
      onPressed: () => context.push('/avisos'),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 12),
        decoration: BoxDecoration(
          border: Border(
            bottom: BorderSide(color: kds.borderSubtle.withValues(alpha: 0.46)),
          ),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.only(top: 1),
              child: KdsDateMark(
                day: formatDayNumber(notice.publishedAt),
                month: formatMonthAbbrev(notice.publishedAt),
                compact: true,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    notice.title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.titleSmall?.copyWith(
                      fontSize: 15,
                      fontWeight: FontWeight.w600,
                      height: 1.2,
                    ),
                  ),
                  const SizedBox(height: 3),
                  Text(
                    notice.body,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: kds.textSecondary,
                      fontSize: 12.8,
                      height: 1.32,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Padding(
              padding: const EdgeInsets.only(top: 10),
              child: Icon(
                AppIcons.caretRight,
                size: 14,
                color: kds.textSecondary.withValues(alpha: 0.58),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

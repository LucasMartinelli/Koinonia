import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/repositories.dart';
import 'date_format.dart';
import '../shared/app_icons.dart';
import 'scale_carousel_card.dart';
import 'staggered_entrance.dart';

/// Início: uma página editorial de acompanhamento da vida comunitária — não um
/// catálogo de funções. O hero responde “o que vem agora”, a primeira seção
/// responde “o que precisa de mim” e o restante revela descoberta e avisos.
class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final session = ref.watch(sessionProvider);
    final agenda = ref.watch(agendaProvider);
    final scales = ref.watch(myScalesProvider);
    final notices = ref.watch(noticesProvider);

    return RefreshIndicator(
      onRefresh: () async {
        ref.invalidate(agendaProvider);
        ref.invalidate(myScalesProvider);
        ref.invalidate(noticesProvider);
      },
      child: ListView(
        padding: const EdgeInsets.only(bottom: 112),
        children: [
          agenda.when(
            loading: () => const KdsHeroSkeleton(),
            error: (_, _) => Padding(
              padding: const EdgeInsets.all(KdsSpacingValues.s5),
              child: KdsNotice(
                flavor: KdsNoticeFlavor.danger,
                message: l10n.homeAgendaError,
              ),
            ),
            data: (items) {
              final next =
                  items.where((i) => i.kind == 'culto').firstOrNull ??
                  items.firstOrNull;
              if (next == null) return const SizedBox.shrink();
              final weekday = DateFormat.EEEE('pt').format(next.start);
              return KdsHero(
                greeting: l10n.homeGreeting(
                  session.displayName.split(' ').first,
                ),
                eyebrow: l10n.homeNextService.toUpperCase(),
                title: next.title,
                supportLine: [
                  formatTime(next.start),
                  next.unitLabel,
                  if (next.location != null) next.location!,
                ].join(' · '),
                monumentalNumber: formatDayNumber(next.start),
                monumentalLabel: '${formatMonthAbbrev(next.start)} · $weekday',
                actionLabel: l10n.homeViewDetails,
                onAction: () => context.push('/evento/${next.id}?hero=home'),
                heroTag: 'home-event-${next.id}',
              );
            },
          ),
          Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: KdsSpacingValues.s5,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                StaggeredEntrance(
                  index: 1,
                  child: KdsSectionHeader(
                    title: l10n.homeAttentionTitle,
                    subtitle: l10n.homeAttentionSubtitle,
                  ),
                ),
                StaggeredEntrance(
                  index: 2,
                  child: scales.when(
                    loading: () => const KdsAgendaCardSkeleton(),
                    error: (_, _) => KdsNotice(
                      flavor: KdsNoticeFlavor.danger,
                      message: l10n.servingConnectionError,
                    ),
                    data: (items) {
                      final pending = items
                          .where((scale) => !scale.confirmed)
                          .toList();
                      final highlight =
                          pending.firstOrNull ?? items.firstOrNull;
                      if (highlight == null) {
                        return KdsEmptyState(
                          title: l10n.homeNoScalesTitle,
                          message: l10n.homeNoScales,
                          icon: AppIcons.handHeart,
                        );
                      }
                      return ScaleCarouselCard(scale: highlight, compact: true);
                    },
                  ),
                ),
                StaggeredEntrance(
                  index: 3,
                  child: KdsSectionHeader(
                    title: l10n.homeCommunityTitle,
                    subtitle: l10n.homeCommunitySubtitle,
                    actionLabel: l10n.homeSeeAll,
                    onAction: () => context.go('/agenda'),
                  ),
                ),
              ],
            ),
          ),
          StaggeredEntrance(
            index: 4,
            child: agenda.when(
              loading: () => const Padding(
                padding: EdgeInsets.symmetric(horizontal: KdsSpacingValues.s5),
                child: KdsAgendaCardSkeleton(),
              ),
              error: (_, _) => Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: KdsSpacingValues.s5,
                ),
                child: KdsNotice(
                  flavor: KdsNoticeFlavor.danger,
                  message: l10n.homeAgendaError,
                ),
              ),
              data: (items) => SizedBox(
                height: 204,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(
                    horizontal: KdsSpacingValues.s5,
                  ),
                  itemCount: items.length,
                  separatorBuilder: (_, _) => const SizedBox(width: 14),
                  itemBuilder: (context, index) => _EventEditorialCard(
                    item: items[index],
                    accentIndex: index,
                  ),
                ),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: KdsSpacingValues.s5,
            ),
            child: StaggeredEntrance(
              index: 5,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  KdsSectionHeader(
                    title: l10n.homeLatestNotices,
                    actionLabel: l10n.homeSeeAll,
                    onAction: () => context.push('/avisos'),
                  ),
                  notices.when(
                    loading: () => const KdsSkeleton(height: 72),
                    error: (_, _) => KdsNotice(
                      flavor: KdsNoticeFlavor.danger,
                      message: l10n.homeNoticesError,
                    ),
                    data: (items) => Column(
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
    );
  }
}

class _EventEditorialCard extends StatelessWidget {
  const _EventEditorialCard({required this.item, required this.accentIndex});

  final AgendaItem item;
  final int accentIndex;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final dark = accentIndex % 3 == 0;

    final card = Container(
      width: 238,
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: dark ? colors.primary : kds.surfaceMuted,
        borderRadius: BorderRadius.circular(26),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text(
                formatDayNumber(item.start),
                style: TextStyle(
                  fontFamily: kds.fontFamilyDisplay,
                  fontSize: 42,
                  fontWeight: FontWeight.bold,
                  height: 0.9,
                  letterSpacing: -1.5,
                  color: dark ? kds.brandAccent : colors.primary,
                  fontFeatures: const [FontFeature.tabularFigures()],
                ),
              ),
              const SizedBox(width: 9),
              Expanded(
                child: Text(
                  '${formatMonthAbbrev(item.start)}\n${formatTime(item.start)}',
                  style: Theme.of(context).textTheme.labelMedium?.copyWith(
                    color: dark
                        ? colors.onPrimary.withValues(alpha: 0.78)
                        : kds.textSecondary,
                    height: 1.25,
                  ),
                ),
              ),
            ],
          ),
          const Spacer(),
          Text(
            item.title,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: Theme.of(context).textTheme.titleLarge?.copyWith(
              fontSize: 20,
              height: 1.12,
              letterSpacing: -0.3,
              color: dark ? colors.onPrimary : colors.onSurface,
            ),
          ),
          const SizedBox(height: 7),
          Text(
            item.location ?? item.kind,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
              color: dark
                  ? colors.onPrimary.withValues(alpha: 0.72)
                  : kds.textSecondary,
            ),
          ),
        ],
      ),
    );

    return KdsPressable(
      semanticLabel: item.title,
      onPressed: () => context.push('/evento/${item.id}'),
      child: card,
    );
  }
}

class _NoticeRow extends StatelessWidget {
  const _NoticeRow({required this.notice});

  final Notice notice;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 15),
      decoration: BoxDecoration(
        border: Border(
          bottom: BorderSide(color: kds.borderSubtle.withValues(alpha: 0.65)),
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 7,
            height: 7,
            margin: const EdgeInsets.only(top: 7, right: 12),
            decoration: BoxDecoration(
              color: Theme.of(context).colorScheme.primary,
              shape: BoxShape.circle,
            ),
          ),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  notice.title,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.titleSmall,
                ),
                const SizedBox(height: 3),
                Text(
                  notice.body,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.bodySmall
                      ?.copyWith(color: kds.textSecondary, height: 1.35),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

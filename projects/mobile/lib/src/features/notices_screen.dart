import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../shared/app_icons.dart';
import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/repositories.dart';
import 'date_format.dart';
import 'staggered_entrance.dart';

/// Avisos como boletim editorial da igreja: o comunicado mais recente vira
/// capa institucional; os demais formam uma sequência de leitura com data em
/// escala tipográfica. Importância vem de hierarquia, não de selos coloridos.
class NoticesScreen extends ConsumerWidget {
  const NoticesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final notices = ref.watch(noticesProvider);
    return Scaffold(
      body: SafeArea(
        child: notices.when(
          loading: () => ListView(
            padding: const EdgeInsets.all(KdsSpacingValues.s5),
            children: const [KdsSkeleton(height: 90)],
          ),
          error: (_, _) => KdsEmptyState(
            title: l10n.noticesUnavailableTitle,
            message: l10n.noticesUnavailableMessage,
            icon: AppIcons.megaphone,
          ),
          data: (items) => ListView(
            padding: const EdgeInsets.fromLTRB(
              KdsSpacingValues.s5,
              KdsSpacingValues.s4,
              KdsSpacingValues.s5,
              42,
            ),
            children: [
              Row(
                children: [
                  KdsPressable(
                    semanticLabel: l10n.commonBack,
                    onPressed: () => context.pop(),
                    child: const SizedBox(
                      width: 48,
                      height: 48,
                      child: Icon(AppIcons.arrowLeft, size: 23),
                    ),
                  ),
                  const Spacer(),
                ],
              ),
              const SizedBox(height: 10),
              KdsPageIntro(
                title: l10n.noticesTitle,
                subtitle: l10n.noticesSubtitle,
                watermark: 'AV',
              ),
              const SizedBox(height: KdsSpacingValues.s6),
              if (items.isEmpty)
                KdsEmptyState(
                  message: l10n.noticesEmpty,
                  icon: AppIcons.megaphone,
                )
              else
                for (var index = 0; index < items.length; index++)
                  StaggeredEntrance(
                    index: index,
                    child: _NoticeArticle(
                      notice: items[index],
                      featured: index == 0,
                    ),
                  ),
            ],
          ),
        ),
      ),
    );
  }
}

class _NoticeArticle extends ConsumerStatefulWidget {
  const _NoticeArticle({required this.notice, required this.featured});

  final Notice notice;
  final bool featured;

  @override
  ConsumerState<_NoticeArticle> createState() => _NoticeArticleState();
}

class _NoticeArticleState extends ConsumerState<_NoticeArticle> {
  var _sending = false;
  var _acknowledged = false;

  Future<void> _acknowledge() async {
    if (_sending) return;
    setState(() => _sending = true);
    await ref.read(noticesRepositoryProvider).acknowledge(widget.notice.id);
    if (mounted) {
      setState(() {
        _sending = false;
        _acknowledged = true;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final notice = widget.notice;
    final featured = widget.featured;
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final inverse = colors.onInverseSurface;
    final audienceLabel = switch (notice.audience) {
      InstitutionalAudience.publica => l10n.noticeAudiencePublic,
      InstitutionalAudience.grupo => l10n.noticeAudienceGroup,
      InstitutionalAudience.unidade => l10n.noticeAudienceUnit,
      InstitutionalAudience.subarvore => l10n.noticeAudienceSubtree,
      InstitutionalAudience.organizacao => l10n.noticeAudienceOrganization,
    };
    final metadata = [
      notice.unitName,
      audienceLabel,
      if (notice.validUntil != null)
        l10n.noticeValidUntil(
          DateFormat('d MMM', 'pt').format(notice.validUntil!),
        ),
    ].join(' · ');

    final acknowledgement = notice.requiresAcknowledgement
        ? Padding(
            padding: const EdgeInsets.only(top: 14),
            child: notice.acknowledged || _acknowledged
                ? Row(
                    children: [
                      Icon(
                        AppIcons.checkCircleFill,
                        size: 19,
                        color: featured ? inverse : kds.statusSuccess,
                      ),
                      const SizedBox(width: 7),
                      Flexible(
                        child: Text(
                          l10n.noticeAcknowledged,
                          style: Theme.of(context).textTheme.labelMedium
                              ?.copyWith(
                                color: featured ? inverse : kds.statusSuccess,
                              ),
                        ),
                      ),
                    ],
                  )
                : featured
                ? KdsPressable(
                    semanticLabel: l10n.noticeAcknowledge,
                    focusBorderRadius: kds.pillRadius,
                    onPressed: _sending ? null : _acknowledge,
                    child: Container(
                      constraints: const BoxConstraints(minHeight: 48),
                      decoration: BoxDecoration(
                        color: inverse,
                        borderRadius: kds.pillRadius,
                      ),
                      alignment: Alignment.center,
                      child: Text(
                        _sending ? l10n.commonLoading : l10n.noticeAcknowledge,
                        style: Theme.of(context).textTheme.labelLarge?.copyWith(
                          color: kds.surfaceInverse,
                        ),
                      ),
                    ),
                  )
                : KdsSecondaryButton(
                    label: _sending
                        ? l10n.commonLoading
                        : l10n.noticeAcknowledge,
                    onPressed: _sending ? null : _acknowledge,
                  ),
          )
        : const SizedBox.shrink();

    if (featured) {
      return Container(
        margin: const EdgeInsets.only(bottom: 20),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(32),
          child: Container(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [
                  kds.surfaceInverse,
                  Color.lerp(kds.surfaceInverse, colors.primary, 0.46)!,
                ],
              ),
            ),
            child: Stack(
              children: [
                Padding(
                  padding: const EdgeInsets.all(23),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            formatDayNumber(notice.publishedAt),
                            style: TextStyle(
                              fontFamily: kds.fontFamilyDisplay,
                              fontSize: 52,
                              fontWeight: FontWeight.bold,
                              height: 0.85,
                              letterSpacing: -2.4,
                              color: inverse,
                              fontFeatures: const [
                                FontFeature.tabularFigures(),
                              ],
                            ),
                          ),
                          const SizedBox(width: 10),
                          Padding(
                            padding: const EdgeInsets.only(top: 4),
                            child: Text(
                              formatMonthAbbrev(notice.publishedAt)
                                  .toUpperCase(),
                              style: Theme.of(context).textTheme.labelSmall
                                  ?.copyWith(
                                    color: inverse.withValues(alpha: 0.72),
                                    letterSpacing: 1.25,
                                  ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),
                      Text(
                        notice.title,
                        style: Theme.of(context).textTheme.titleLarge?.copyWith(
                          fontSize: 27,
                          height: 1.04,
                          letterSpacing: -0.75,
                          color: inverse,
                        ),
                      ),
                      const SizedBox(height: 10),
                      Text(
                        notice.body,
                        style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                          color: inverse.withValues(alpha: 0.78),
                          height: 1.48,
                        ),
                      ),
                      const SizedBox(height: 11),
                      Text(
                        metadata,
                        style: Theme.of(context).textTheme.labelSmall?.copyWith(
                          color: inverse.withValues(alpha: 0.66),
                          height: 1.35,
                        ),
                      ),
                      acknowledgement,
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      );
    }

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.all(17),
      decoration: BoxDecoration(
        color: kds.surfaceMuted,
        borderRadius: BorderRadius.circular(24),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 52,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  formatDayNumber(notice.publishedAt),
                  style: TextStyle(
                    fontFamily: kds.fontFamilyDisplay,
                    fontSize: 32,
                    fontWeight: FontWeight.bold,
                    height: 0.88,
                    color: Kds.interactiveColor(context),
                    fontFeatures: const [FontFeature.tabularFigures()],
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  formatMonthAbbrev(notice.publishedAt).toUpperCase(),
                  style: Theme.of(context).textTheme.labelSmall?.copyWith(
                    color: kds.textSecondary,
                    fontSize: 9.8,
                    letterSpacing: 1.0,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 15),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  notice.title,
                  style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    fontSize: 20,
                    height: 1.13,
                    letterSpacing: -0.35,
                  ),
                ),
                const SizedBox(height: 7),
                Text(
                  notice.body,
                  style: Theme.of(context).textTheme.bodyMedium
                      ?.copyWith(color: kds.textSecondary, height: 1.45),
                ),
                const SizedBox(height: 9),
                Text(
                  metadata,
                  style: Theme.of(context).textTheme.labelSmall
                      ?.copyWith(color: kds.textSecondary, height: 1.35),
                ),
                acknowledgement,
              ],
            ),
          ),
        ],
      ),
    );
  }
}

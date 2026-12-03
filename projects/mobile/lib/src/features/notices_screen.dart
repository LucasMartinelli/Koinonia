import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../shared/app_icons.dart';
import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/repositories.dart';
import 'staggered_entrance.dart';

/// Avisos como cartas da igreja: leitura confortável, sem cromia de alerta
/// quando o conteúdo é informativo. Importância vem de hierarquia, não de selos.
class NoticesScreen extends ConsumerWidget {
  const NoticesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final notices = ref.watch(noticesProvider);
    return Scaffold(
      body: SafeArea(
        child: notices.when(
          loading: () => ListView(padding: const EdgeInsets.all(KdsSpacingValues.s5), children: const [KdsSkeleton(height: 90)]),
          error: (_, _) => const KdsEmptyState(
            title: 'Avisos indisponíveis',
            message: 'Não foi possível carregar os comunicados agora.',
            icon: AppIcons.megaphone,
          ),
          data: (items) => ListView(
            padding: const EdgeInsets.fromLTRB(KdsSpacingValues.s5, KdsSpacingValues.s4, KdsSpacingValues.s5, 42),
            children: [
              Row(
                children: [
                  KdsPressable(
                    semanticLabel: 'Voltar',
                    onPressed: () => context.pop(),
                    child: const SizedBox(width: 48, height: 48, child: Icon(AppIcons.arrowLeft, size: 23)),
                  ),
                  const Spacer(),
                ],
              ),
              const SizedBox(height: 10),
              Text(l10n.noticesTitle, style: kdsTypeRolesOf(context).display.copyWith(fontSize: 42, height: 1, letterSpacing: -1.2)),
              const SizedBox(height: 6),
              Text('Comunicados recentes da igreja', style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: Kds.of(context).textSecondary)),
              const SizedBox(height: KdsSpacingValues.s6),
              if (items.isEmpty)
                KdsEmptyState(message: l10n.noticesEmpty, icon: AppIcons.megaphone)
              else
                for (var index = 0; index < items.length; index++)
                  StaggeredEntrance(index: index, child: _NoticeArticle(notice: items[index], featured: index == 0)),
            ],
          ),
        ),
      ),
    );
  }
}

class _NoticeArticle extends StatelessWidget {
  const _NoticeArticle({required this.notice, required this.featured});

  final Notice notice;
  final bool featured;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final date = DateFormat('d MMM', 'pt').format(notice.publishedAt);
    return Container(
      margin: const EdgeInsets.only(bottom: 18),
      padding: EdgeInsets.all(featured ? 22 : 18),
      decoration: BoxDecoration(
        color: featured ? Theme.of(context).colorScheme.primary.withValues(alpha: 0.075) : kds.surfaceMuted.withValues(alpha: 0.62),
        borderRadius: BorderRadius.circular(featured ? 28 : 22),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(date.toUpperCase(), style: Theme.of(context).textTheme.labelSmall?.copyWith(color: Theme.of(context).colorScheme.primary, letterSpacing: 1.1, fontWeight: FontWeight.bold)),
          const SizedBox(height: 8),
          Text(notice.title, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontSize: featured ? 24 : 20, height: 1.15, letterSpacing: -0.35)),
          const SizedBox(height: 8),
          Text(notice.body, style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: kds.textSecondary, height: 1.48)),
        ],
      ),
    );
  }
}

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../shared/app_icons.dart';
import '../../l10n/app_localizations.dart';
import '../mock/repositories.dart';
import 'scale_carousel_card.dart';
import 'staggered_entrance.dart';

/// Serviços: a fila objetiva das responsabilidades ministeriais. A jornada F10
/// continua local e instantânea — confirmar não recarrega a tela inteira.
class ServingScreen extends ConsumerWidget {
  const ServingScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final scales = ref.watch(myScalesProvider);

    return SafeArea(
      bottom: false,
      child: scales.when(
        loading: () => ListView(
          padding: const EdgeInsets.all(KdsSpacingValues.s5),
          children: const [
            KdsAgendaCardSkeleton(),
            SizedBox(height: 16),
            KdsAgendaCardSkeleton(),
          ],
        ),
        error: (_, _) => KdsEmptyState(
          title: l10n.servingUnavailableTitle,
          message: l10n.servingConnectionError,
          icon: AppIcons.handHeart,
        ),
        data: (items) {
          if (items.isEmpty) {
            return KdsEmptyState(
              title: l10n.servingEmptyTitle,
              message: l10n.servingEmpty,
              icon: AppIcons.handHeart,
            );
          }
          return ListView.builder(
            padding: const EdgeInsets.fromLTRB(
              KdsSpacingValues.s5,
              KdsSpacingValues.s5,
              KdsSpacingValues.s5,
              112,
            ),
            itemCount: items.length + 1,
            itemBuilder: (context, index) {
              if (index == 0) {
                return Padding(
                  padding: const EdgeInsets.only(bottom: KdsSpacingValues.s6),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        l10n.tabServing,
                        style: kdsTypeRolesOf(context).display.copyWith(
                          fontSize: KdsTypographyValues.fontSizeDisplayMd,
                          height: 1.05,
                          letterSpacing: -0.9,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        l10n.servingSubtitle,
                        style: Theme.of(context).textTheme.bodyMedium
                            ?.copyWith(color: Kds.of(context).textSecondary),
                      ),
                    ],
                  ),
                );
              }
              final scale = items[index - 1];
              return Padding(
                padding: const EdgeInsets.only(bottom: 16),
                child: StaggeredEntrance(
                  index: index,
                  child: ScaleCarouselCard(scale: scale, compact: true),
                ),
              );
            },
          );
        },
      ),
    );
  }
}

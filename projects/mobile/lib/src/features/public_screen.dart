import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../shared/app_icons.dart';
import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/repositories.dart';
import '../tenant/tenant_config.dart';
import 'agenda_item_card.dart';

/// Área pública do visitante — acolhedora, aberta e sem exigir conta para
/// descobrir horários. A ação de entrada vive no hero, na primeira zona de decisão.
class PublicScreen extends ConsumerWidget {
  const PublicScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final agenda = ref.watch(publicAgendaProvider);
    final tenant = ref.watch(tenantConfigProvider);
    final kds = Kds.of(context);

    return Scaffold(
      body: ListView(
        padding: EdgeInsets.zero,
        children: [
          KdsHero(
            greeting: tenant.name,
            eyebrow: l10n.publicEyebrow.toUpperCase(),
            title: l10n.publicHeroTitle,
            supportLine: l10n.publicWelcomeBody,
            actionLabel: l10n.publicEnter,
            onAction: () => ref
                .read(sessionProvider.notifier)
                .switchPersona(Persona.member),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(
              KdsSpacingValues.s5,
              KdsSpacingValues.s5,
              KdsSpacingValues.s5,
              42,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                KdsSectionHeader(
                  title: l10n.publicServices,
                  subtitle: l10n.publicServicesSubtitle,
                ),
                agenda.when(
                  loading: () => const KdsAgendaCardSkeleton(),
                  error: (_, _) => KdsNotice(
                    flavor: KdsNoticeFlavor.danger,
                    message: l10n.agendaUnavailableMessage,
                  ),
                  data: (items) => Column(
                    children: [
                      for (final item
                          in items.where((i) => i.kind == 'culto').take(3))
                        AgendaItemCard(item: item),
                    ],
                  ),
                ),
                const SizedBox(height: KdsSpacingValues.s5),
                KdsSectionHeader(
                  title: l10n.publicUnitsTitle,
                  subtitle: l10n.publicUnitsSubtitle,
                ),
                for (final unit
                    in mockUnits
                        .where((unit) => unit.id != 'sede')
                        .take(4))
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: kds.surfaceMuted,
                        borderRadius: BorderRadius.circular(22),
                      ),
                      child: Row(
                        children: [
                          Container(
                            width: 44,
                            height: 52,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.primary
                                  .withValues(alpha: 0.085),
                              borderRadius: BorderRadius.circular(15),
                            ),
                            alignment: Alignment.center,
                            child: Icon(
                              AppIcons.mapPin,
                              size: 20,
                              color: Kds.interactiveColor(context),
                            ),
                          ),
                          const SizedBox(width: 13),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  unit.name,
                                  style: Theme.of(context).textTheme.titleSmall
                                      ?.copyWith(letterSpacing: -0.2),
                                ),
                                const SizedBox(height: 3),
                                Text(
                                  [
                                    unit.type,
                                    if (unit.neighborhood != null)
                                      unit.neighborhood!,
                                    '${unit.city}/${unit.state}',
                                  ].join(' · '),
                                  style: Theme.of(context).textTheme.bodySmall
                                      ?.copyWith(
                                        color: kds.textSecondary,
                                        height: 1.3,
                                      ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                const SizedBox(height: KdsSpacingValues.s4),
                Container(
                  padding: const EdgeInsets.all(17),
                  decoration: BoxDecoration(
                    color: kds.surfaceMuted,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Row(
                    children: [
                      Icon(
                        AppIcons.mapPin,
                        color: Kds.interactiveColor(context),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          l10n.publicLocationLine,
                          style: Theme.of(context).textTheme.bodyMedium
                              ?.copyWith(height: 1.35),
                        ),
                      ),
                    ],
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

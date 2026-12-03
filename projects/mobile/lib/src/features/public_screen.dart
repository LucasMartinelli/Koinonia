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
/// descobrir horários.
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
            monumentalNumber: '·',
            monumentalLabel: l10n.publicHeroLabel,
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
                        .where((unit) => unit.type != 'sede ministerial')
                        .take(4))
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: kds.surfaceMuted,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            AppIcons.mapPin,
                            size: 21,
                            color: Theme.of(context).colorScheme.primary,
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  unit.name,
                                  style: Theme.of(context).textTheme.titleSmall,
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  [
                                    unit.type,
                                    if (unit.neighborhood != null)
                                      unit.neighborhood!,
                                    '${unit.city}/${unit.state}',
                                  ].join(' · '),
                                  style: Theme.of(context).textTheme.bodySmall
                                      ?.copyWith(color: kds.textSecondary),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                const SizedBox(height: KdsSpacingValues.s5),
                Container(
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: kds.surfaceMuted,
                    borderRadius: BorderRadius.circular(24),
                  ),
                  child: Row(
                    children: [
                      Icon(
                        AppIcons.mapPin,
                        color: Theme.of(context).colorScheme.primary,
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          l10n.publicLocationLine,
                          style: Theme.of(context).textTheme.bodyMedium,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: KdsSpacingValues.s5),
                KdsPrimaryButton(
                  label: l10n.publicEnter,
                  onPressed: () => ref
                      .read(sessionProvider.notifier)
                      .switchPersona(Persona.member),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

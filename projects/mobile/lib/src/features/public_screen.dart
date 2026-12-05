import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../shared/app_icons.dart';
import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/repositories.dart';
import '../tenant/tenant_config.dart';
import '../shared/error_copy.dart';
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
            immersive: true,
            image: tenant.heroImage,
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
                  error: (error, _) => KdsNotice(
                    flavor: KdsNoticeFlavor.danger,
                    message: errorMessageFor(
                      l10n,
                      error,
                      l10n.agendaUnavailableMessage,
                    ),
                    actionLabel: l10n.commonRetry,
                    onAction: () => ref.invalidate(publicAgendaProvider),
                  ),
                  data: (items) {
                    final services = items
                        .where((i) => i.kind == 'culto')
                        .take(3)
                        .toList(growable: false);
                    if (services.isEmpty) {
                      return Padding(
                        padding: const EdgeInsets.only(top: 6),
                        child: Text(
                          l10n.publicServicesEmpty,
                          style: Theme.of(context).textTheme.bodyMedium
                              ?.copyWith(color: kds.textSecondary),
                        ),
                      );
                    }
                    return Column(
                      children: [
                        for (final item in services) AgendaItemCard(item: item),
                      ],
                    );
                  },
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
                      padding: const EdgeInsets.fromLTRB(15, 14, 15, 14),
                      decoration: BoxDecoration(
                        color: Kds.surfaceRaised(context),
                        borderRadius: BorderRadius.circular(18),
                        border: Border.all(
                          color: kds.borderSubtle.withValues(alpha: 0.58),
                        ),
                        boxShadow: [
                          BoxShadow(
                            color: kds.surfaceInverse.withValues(alpha: 0.035),
                            blurRadius: 14,
                            offset: const Offset(0, 6),
                          ),
                        ],
                      ),
                      child: Row(
                        children: [
                          Container(
                            width: 42,
                            height: 42,
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                begin: Alignment.topLeft,
                                end: Alignment.bottomRight,
                                colors: [
                                  Kds.interactiveColor(context)
                                      .withValues(alpha: 0.11),
                                  Kds.interactiveColor(context)
                                      .withValues(alpha: 0.055),
                                ],
                              ),
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(
                                color: Kds.interactiveColor(context)
                                    .withValues(alpha: 0.10),
                              ),
                            ),
                            alignment: Alignment.center,
                            child: Icon(
                              AppIcons.mapPin,
                              size: 19,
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
                  padding: const EdgeInsets.fromLTRB(16, 15, 16, 15),
                  decoration: BoxDecoration(
                    color: kds.brandAccent.withValues(alpha: 0.075),
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(
                      color: kds.brandAccent.withValues(alpha: 0.16),
                    ),
                  ),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Padding(
                        padding: const EdgeInsets.only(top: 1),
                        child: Icon(
                          AppIcons.mapPin,
                          size: 19,
                          color: kds.brandActionWarm,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          l10n.publicLocationLine,
                          style: Theme.of(context).textTheme.bodyMedium
                              ?.copyWith(height: 1.38),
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

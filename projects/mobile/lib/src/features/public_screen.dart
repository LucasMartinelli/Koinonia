import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../shared/app_icons.dart';
import '../../l10n/app_localizations.dart';
import '../mock/repositories.dart';
import 'agenda_item_card.dart';

/// Área pública do visitante — acolhedora, aberta e sem exigir conta para
/// descobrir horários.
class PublicScreen extends ConsumerWidget {
  const PublicScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final agenda = ref.watch(agendaProvider);
    final kds = Kds.of(context);

    return Scaffold(
      body: ListView(
        padding: EdgeInsets.zero,
        children: [
          KdsHero(
            greeting: l10n.ministryName,
            eyebrow: 'VOCÊ É BEM-VINDO',
            title: 'Venha como você está',
            supportLine: l10n.publicWelcomeBody,
            monumentalNumber: '·',
            monumentalLabel: 'cultos abertos',
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(KdsSpacingValues.s5, KdsSpacingValues.s5, KdsSpacingValues.s5, 42),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                KdsSectionHeader(title: l10n.publicServices, subtitle: 'Horários abertos para visita'),
                agenda.when(
                  loading: () => const KdsAgendaCardSkeleton(),
                  error: (_, _) => const SizedBox.shrink(),
                  data: (items) => Column(
                    children: [
                      for (final item in items.where((i) => i.kind == 'culto').take(3)) AgendaItemCard(item: item),
                    ],
                  ),
                ),
                const SizedBox(height: KdsSpacingValues.s5),
                Container(
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(color: kds.surfaceMuted, borderRadius: BorderRadius.circular(24)),
                  child: Row(
                    children: [
                      Icon(AppIcons.mapPin, color: Theme.of(context).colorScheme.primary),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text('Templo central · endereço e orientações disponíveis na secretaria', style: Theme.of(context).textTheme.bodyMedium),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: KdsSpacingValues.s5),
                KdsPrimaryButton(label: l10n.publicEnter, onPressed: () {}),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

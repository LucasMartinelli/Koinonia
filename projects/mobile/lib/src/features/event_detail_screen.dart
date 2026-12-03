import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../mock/repositories.dart';
import 'date_format.dart';
import '../shared/app_icons.dart';

/// Detalhe editorial de evento. Mantém continuidade visual com o hero da home
/// e concentra ações contextuais sem transformar a página em um formulário.
class EventDetailScreen extends ConsumerWidget {
  const EventDetailScreen({super.key, required this.eventId});

  final String eventId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final agenda = ref.watch(agendaProvider);
    return Scaffold(
      body: agenda.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (_, _) => const Center(child: KdsNotice(flavor: KdsNoticeFlavor.danger, message: 'Não foi possível abrir este evento.')),
        data: (items) {
          final event = items.where((item) => item.id == eventId).firstOrNull;
          if (event == null) {
            return KdsEmptyState(
              title: 'Evento não encontrado',
              message: 'A programação pode ter sido atualizada. Volte para a agenda para ver os horários atuais.',
              actionLabel: 'Voltar para agenda',
              onAction: () => context.go('/agenda'),
            );
          }
          final kds = Kds.of(context);
          final colors = Theme.of(context).colorScheme;
          return CustomScrollView(
            slivers: [
              SliverToBoxAdapter(
                child: KdsHero(
                  greeting: 'Programação da igreja',
                  eyebrow: event.kind.toUpperCase(),
                  title: event.title,
                  supportLine: [formatTime(event.start), if (event.location != null) event.location!].join(' · '),
                  monumentalNumber: formatDayNumber(event.start),
                  monumentalLabel: formatMonthAbbrev(event.start),
                  heroTag: 'event-${event.id}',
                ),
              ),
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 24, 20, 110),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: KdsSecondaryButton(
                              label: 'Adicionar à agenda',
                              icon: AppIcons.calendarPlus,
                              onPressed: () {},
                            ),
                          ),
                          const SizedBox(width: 12),
                          SizedBox(
                            width: 56,
                            height: 52,
                            child: KdsPressable(
                              semanticLabel: 'Compartilhar evento',
                              onPressed: () {},
                              child: DecoratedBox(
                                decoration: BoxDecoration(
                                  color: colors.primary.withValues(alpha: 0.10),
                                  borderRadius: BorderRadius.circular(16),
                                ),
                                child: Icon(AppIcons.shareNetwork, color: colors.primary),
                              ),
                            ),
                          ),
                        ],
                      ),
                      const KdsSectionHeader(title: 'Sobre esta programação', padding: EdgeInsets.only(top: 28, bottom: 10)),
                      Text(
                        'Um encontro da vida comunitária da igreja. Chegue alguns minutos antes para encontrar sua equipe, acomodar visitantes e participar com tranquilidade.',
                        style: Theme.of(context).textTheme.bodyLarge?.copyWith(height: 1.55),
                      ),
                      const SizedBox(height: 24),
                      Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          color: kds.surfaceMuted,
                          borderRadius: BorderRadius.circular(22),
                        ),
                        child: Row(
                          children: [
                            Icon(AppIcons.mapPin, color: colors.primary),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(event.location ?? 'Local a confirmar', style: Theme.of(context).textTheme.titleSmall),
                                  const SizedBox(height: 2),
                                  Text('Endereço e orientações de chegada serão publicados pela secretaria.', style: Theme.of(context).textTheme.bodySmall?.copyWith(color: kds.textSecondary)),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

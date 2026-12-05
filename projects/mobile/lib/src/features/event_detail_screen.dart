import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../mock/repositories.dart';
import '../tenant/tenant_config.dart';
import '../shared/error_copy.dart';
import 'date_format.dart';
import '../shared/app_icons.dart';

/// Detalhe editorial de evento. Mantém continuidade visual com o hero da home,
/// abre sempre com retorno visível e concentra ações contextuais sem
/// transformar a página em um formulário.
class EventDetailScreen extends ConsumerWidget {
  const EventDetailScreen({
    super.key,
    required this.eventId,
    this.heroNamespace,
  });

  final String eventId;

  /// Origem da transição compartilhada (ex.: "home"). Como o shell mantém
  /// todas as branches montadas em IndexedStack, a tag do hero precisa ser
  /// namespaced por origem — caso contrário a mesma tag existiria em mais de
  /// uma branch simultaneamente e o HeroController aborta a navegação.
  final String? heroNamespace;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final agenda = ref.watch(agendaProvider);
    return Scaffold(
      body: agenda.when(
        loading: () => const _EventDetailSkeleton(),
        error: (error, _) => SafeArea(
          child: Column(
            children: [
              Align(
                alignment: Alignment.centerLeft,
                child: Padding(
                  padding: const EdgeInsets.only(
                    left: KdsSpacingValues.s3,
                    top: KdsSpacingValues.s2,
                  ),
                  child: KdsBackButton(
                    semanticLabel: l10n.commonBack,
                    onPressed: () => context.canPop()
                        ? context.pop()
                        : context.go('/agenda'),
                  ),
                ),
              ),
              Expanded(
                child: KdsEmptyState(
                  message: errorMessageFor(l10n, error, l10n.eventLoadError),
                  icon: AppIcons.calendarX,
                  actionLabel: l10n.commonRetry,
                  onAction: () => ref.invalidate(agendaProvider),
                ),
              ),
            ],
          ),
        ),
        data: (items) {
          final event = items.where((item) => item.id == eventId).firstOrNull;
          if (event == null) {
            return KdsEmptyState(
              title: l10n.eventNotFoundTitle,
              message: l10n.eventNotFoundMessage,
              actionLabel: l10n.eventBackToAgenda,
              onAction: () => context.go('/agenda'),
            );
          }
          return Stack(
            children: [
              CustomScrollView(
                slivers: [
                  SliverToBoxAdapter(
                    child: KdsHero(
                      immersive: true,
                      image: ref.watch(tenantConfigProvider).heroImage,
                      topClearance: KdsSpacingValues.s8,
                      eyebrow: event.kind.toUpperCase(),
                      title: event.title,
                      supportLine: [
                        [
                          formatTime(event.start),
                          if (event.end != null)
                            l10n.eventScheduleUntil(formatTime(event.end!)),
                          event.unitLabel,
                        ].join(' · '),
                        if (event.location != null) event.location!,
                      ].join('\n'),
                      heroTag: heroNamespace == null
                          ? null
                          : '$heroNamespace-event-${event.id}',
                    ),
                  ),
                  SliverToBoxAdapter(child: _EventDetailBody(event: event)),
                ],
              ),
              Positioned(
                top: 0,
                left: 0,
                child: SafeArea(
                  child: Padding(
                    padding: const EdgeInsets.only(
                      left: KdsSpacingValues.s3,
                      top: KdsSpacingValues.s2,
                    ),
                    child: KdsBackButton(
                      inverse: true,
                      semanticLabel: l10n.commonBack,
                      onPressed: () => context.canPop()
                          ? context.pop()
                          : context.go('/agenda'),
                    ),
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

class _EventDetailBody extends StatelessWidget {
  const _EventDetailBody({required this.event});

  final AgendaItem event;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);

    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 24, 20, 110),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (event.cancelled) ...[
            KdsNotice(
              flavor: KdsNoticeFlavor.warning,
              title: l10n.eventCancelled,
              message: l10n.eventCancelledMessage,
            ),
            const SizedBox(height: 14),
          ],
          Row(
            children: [
              Expanded(child: _AddToCalendarButton(event: event)),
              const SizedBox(width: 12),
              SizedBox(
                width: 52,
                height: 52,
                child: KdsPressable(
                  semanticLabel: l10n.eventShare,
                  focusBorderRadius: BorderRadius.circular(26),
                  onPressed: () {
                    final details = [
                      event.title,
                      '${formatWeekdayDayMonth(event.start)} · ${formatTime(event.start)}',
                      event.location ?? event.unitLabel,
                    ].join('\n');
                    Clipboard.setData(ClipboardData(text: details));
                    ScaffoldMessenger.of(context)
                      ..hideCurrentSnackBar()
                      ..showSnackBar(
                        SnackBar(content: Text(l10n.eventShareCopied)),
                      );
                  },
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: Kds.interactiveColor(context)
                          .withValues(alpha: 0.10),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      AppIcons.shareNetwork,
                      color: Kds.interactiveColor(context),
                    ),
                  ),
                ),
              ),
            ],
          ),
          if (event.description != null) ...[
            KdsSectionHeader(
              title: l10n.eventAbout,
              padding: const EdgeInsets.only(top: 28, bottom: 10),
            ),
            Text(
              event.description!,
              style: Theme.of(context).textTheme.bodyLarge
                  ?.copyWith(height: 1.55),
            ),
          ],
          if (event.program.isNotEmpty) ...[
            KdsSectionHeader(
              title: l10n.eventProgram,
              padding: const EdgeInsets.only(top: 24, bottom: 4),
            ),
            for (var index = 0; index < event.program.length; index++)
              _ProgramRow(
                entry: event.program[index],
                last: index == event.program.length - 1,
              ),
          ],
          const SizedBox(height: 24),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Kds.surfaceRaised(context),
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: kds.borderSubtle.withValues(alpha: 0.52)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '${l10n.eventOrganizerUnit}: ${event.organizerUnitName}',
                  style: Theme.of(context).textTheme.titleSmall,
                ),
                const SizedBox(height: 3),
                Text(
                  '${l10n.eventAudience}: ${switch (event.audience) {
                    InstitutionalAudience.publica => l10n.noticeAudiencePublic,
                    InstitutionalAudience.grupo => l10n.noticeAudienceGroup,
                    InstitutionalAudience.unidade => l10n.noticeAudienceUnit,
                    InstitutionalAudience.subarvore =>
                      l10n.noticeAudienceSubtree,
                    InstitutionalAudience.organizacao =>
                      l10n.noticeAudienceOrganization,
                  }}',
                  style: Theme.of(context).textTheme.bodySmall
                      ?.copyWith(color: kds.textSecondary),
                ),
                if (event.recurrence != null) ...[
                  const SizedBox(height: 3),
                  Text(
                    event.recurrence!,
                    style: Theme.of(context).textTheme.bodySmall
                        ?.copyWith(color: kds.textSecondary),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: Kds.surfaceRaised(context),
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: kds.borderSubtle.withValues(alpha: 0.52)),
            ),
            child: Row(
              children: [
                Icon(AppIcons.mapPin, color: Kds.interactiveColor(context)),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        event.location ?? l10n.locationToConfirm,
                        style: Theme.of(context).textTheme.titleSmall,
                      ),
                      const SizedBox(height: 2),
                      Text(
                        event.address ?? l10n.eventLocationHint,
                        style: Theme.of(context).textTheme.bodySmall
                            ?.copyWith(color: kds.textSecondary),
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

/// Linha da timeline de programação: horário em coluna fixa alinhado ao
/// marcador, ritmo vertical contínuo — clareza temporal sem virar tabela.
class _ProgramRow extends StatelessWidget {
  const _ProgramRow({required this.entry, required this.last});

  final ProgramEntry entry;
  final bool last;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          SizedBox(
            width: 52,
            child: Padding(
              padding: const EdgeInsets.only(top: 13),
              child: Text(
                entry.time,
                style: Theme.of(context).textTheme.labelSmall?.copyWith(
                  color: Kds.interactiveColor(context),
                  fontWeight: FontWeight.bold,
                  fontFeatures: const [FontFeature.tabularFigures()],
                ),
              ),
            ),
          ),
          Column(
            children: [
              Container(
                width: 9,
                height: 9,
                margin: const EdgeInsets.only(top: 15),
                decoration: BoxDecoration(
                  color: Kds.interactiveColor(context),
                  shape: BoxShape.circle,
                ),
              ),
              if (!last)
                Expanded(
                  child: Container(
                    width: 1.5,
                    color: kds.borderSubtle.withValues(alpha: 0.7),
                  ),
                ),
            ],
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(top: 10, bottom: 14),
              child: Text(
                entry.title,
                style: Theme.of(context).textTheme.bodyMedium
                    ?.copyWith(height: 1.3),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// Ação contextual com a matriz de estados completa mesmo no mock:
/// repouso → enviando → adicionado. Demonstra o feedback sem backend.
class _AddToCalendarButton extends StatefulWidget {
  const _AddToCalendarButton({required this.event});

  final AgendaItem event;

  @override
  State<_AddToCalendarButton> createState() => _AddToCalendarButtonState();
}

class _AddToCalendarButtonState extends State<_AddToCalendarButton> {
  var _state = _ActionState.idle;

  Future<void> _add() async {
    if (_state != _ActionState.idle) return;
    setState(() => _state = _ActionState.sending);
    await Future<void>.delayed(const Duration(milliseconds: 900));
    if (mounted) setState(() => _state = _ActionState.done);
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return switch (_state) {
      _ActionState.idle => KdsPrimaryButton(
        label: l10n.eventAddToCalendar,
        icon: AppIcons.calendarPlus,
        onPressed: _add,
      ),
      _ActionState.sending => KdsPrimaryButton(
        label: l10n.eventAddingToCalendar,
        icon: AppIcons.calendarPlus,
        onPressed: null,
      ),
      _ActionState.done => KdsPopIn(
        initialScale: 0.8,
        child: KdsSecondaryButton(
          label: l10n.eventAddedToCalendar,
          icon: AppIcons.checkCircleFill,
          onPressed: () {},
        ),
      ),
    };
  }
}

enum _ActionState { idle, sending, done }

/// Skeleton do detalhe com a geometria final: hero + barras de conteúdo —
/// nada de spinner em tela cheia.
class _EventDetailSkeleton extends StatelessWidget {
  const _EventDetailSkeleton();

  @override
  Widget build(BuildContext context) {
    return const SingleChildScrollView(
      physics: NeverScrollableScrollPhysics(),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          KdsHeroSkeleton(),
          Padding(
            padding: EdgeInsets.fromLTRB(20, 24, 20, 0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                KdsSkeleton(height: 52, radius: 14),
                SizedBox(height: 28),
                KdsSkeleton(width: 200, height: 20),
                SizedBox(height: 12),
                KdsSkeleton(height: 14),
                SizedBox(height: 6),
                KdsSkeleton(height: 14),
                SizedBox(height: 6),
                KdsSkeleton(width: 240, height: 14),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

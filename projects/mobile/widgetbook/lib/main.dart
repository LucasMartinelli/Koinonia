import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';
import 'package:widgetbook/widgetbook.dart';

void main() {
  runApp(const KdsWidgetbookApp());
}

/// Catálogo navegável dos componentes do KDS.
///
/// O addon de tema alterna entre a instância Belém (tokens gerados) e o
/// ministério fictício "Comunidade Videira" — o teste de adaptabilidade:
/// nenhum componente muda, apenas a configuração semântica.
class KdsWidgetbookApp extends StatelessWidget {
  const KdsWidgetbookApp({super.key});

  @override
  Widget build(BuildContext context) {
    return Widgetbook(
      addons: [
        // ThemeAddon genérico: o widgetbook ainda tipa MaterialThemeAddon com
        // o ThemeData legado do framework, enquanto o KDS usa material_ui —
        // então injetamos o tema com o builder do próprio material_ui.
        ThemeAddon<ThemeData>(
          themes: [
            WidgetbookTheme(name: 'AD Belém', data: kdsBuildTheme(kdsBelemTheme())),
            WidgetbookTheme(name: 'Comunidade Videira (fictício)', data: kdsBuildTheme(kdsVideiraTheme())),
            WidgetbookTheme(name: 'AD Belém — escuro', data: kdsBuildTheme(kdsBelemDarkTheme())),
          ],
          themeBuilder: (context, theme, child) => Theme(
            data: theme,
            child: ColoredBox(
              color: theme.scaffoldBackgroundColor,
              child: DefaultTextStyle(
                style: theme.textTheme.bodyMedium!,
                child: child,
              ),
            ),
          ),
        ),
        ViewportAddon(Viewports.all),
        TextScaleAddon(),
        AlignmentAddon(),
      ],
      directories: [
        WidgetbookCategory(
          name: 'KDS',
          children: [
            WidgetbookComponent(
              name: 'Hero',
              useCases: [
                WidgetbookUseCase(
                  name: 'Abertura da home',
                  builder: (context) => const KdsHero(
                    greeting: 'Paz, Ana',
                    eyebrow: 'PRÓXIMO CULTO',
                    title: 'Culto de celebração',
                    supportLine: 'sábado, 5 de dezembro, 18h30 · Templo central',
                    monumentalNumber: '5',
                    monumentalLabel: 'dez · sábado',
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Quick links',
              useCases: [
                WidgetbookUseCase(
                  name: 'Grade de atalhos',
                  builder: (context) => Padding(
                    padding: const EdgeInsets.all(16),
                    child: KdsQuickLinks(
                      links: [
                        KdsQuickLink(icon: Icons.calendar_month_outlined, label: 'Agenda', onTap: () {}),
                        KdsQuickLink(icon: Icons.groups_outlined, label: 'Grupos', onTap: () {}),
                        KdsQuickLink(icon: Icons.volunteer_activism_outlined, label: 'Serviços', onTap: () {}),
                        KdsQuickLink(icon: Icons.campaign_outlined, label: 'Avisos', onTap: () {}),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Carrossel',
              useCases: [
                WidgetbookUseCase(
                  name: 'Cartões com peek',
                  builder: (context) => Padding(
                    padding: const EdgeInsets.all(16),
                    child: KdsCarousel(
                      height: 140,
                      children: [
                        for (final titulo in ['Culto de celebração', 'Santa Ceia', 'Culto de ensino'])
                          Card(
                            child: Padding(
                              padding: const EdgeInsets.all(16),
                              child: Text(titulo),
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Botões',
              useCases: [
                WidgetbookUseCase(
                  name: 'Primário',
                  builder: (context) => const _ButtonsShowcase(),
                ),
                WidgetbookUseCase(
                  name: 'Enviando (F10)',
                  builder: (context) => const Padding(
                    padding: EdgeInsets.all(16),
                    child: KdsPrimaryButton(
                      label: 'Confirmar presença',
                      loadingLabel: 'Enviando…',
                      loading: true,
                      onPressed: null,
                    ),
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Marcadores de estado',
              useCases: [
                WidgetbookUseCase(name: 'Variações', builder: (context) => const _BadgesShowcase()),
              ],
            ),
            WidgetbookComponent(
              name: 'Avisos',
              useCases: [
                WidgetbookUseCase(name: 'Variações', builder: (context) => const _NoticesShowcase()),
              ],
            ),
            WidgetbookComponent(
              name: 'Cartão de agenda',
              useCases: [
                WidgetbookUseCase(
                  name: 'Confirmado',
                  builder: (context) => const Padding(
                    padding: EdgeInsets.all(16),
                    child: KdsAgendaCard(
                      title: 'Culto de celebração',
                      dateLabel: 'domingo, 22 de junho, 18h30',
                      dayNumber: '22',
                      monthAbbrev: 'jun',
                      locationLabel: 'Templo central',
                      trailing: KdsStatusBadge(label: 'Confirmada', flavor: KdsStatusFlavor.success),
                    ),
                  ),
                ),
                WidgetbookUseCase(
                  name: 'Carregando',
                  builder: (context) => const Padding(
                    padding: EdgeInsets.all(16),
                    child: Card(child: Padding(padding: EdgeInsets.all(16), child: KdsAgendaCardSkeleton())),
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Estado vazio',
              useCases: [
                WidgetbookUseCase(
                  name: 'Sem escalas no período',
                  builder: (context) => KdsEmptyState(
                    message: 'Você não tem escalas neste período.',
                    actionLabel: 'Limpar filtros',
                    onAction: () {},
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Campos',
              useCases: [
                WidgetbookUseCase(name: 'Texto', builder: (context) => const _FieldsShowcase()),
              ],
            ),
            WidgetbookComponent(
              name: 'Tipografia',
              useCases: [
                WidgetbookUseCase(name: 'Papéis', builder: (context) => const _TypeShowcase()),
              ],
            ),
            WidgetbookComponent(
              name: 'Hero — variações',
              useCases: [
                WidgetbookUseCase(
                  name: 'Com ação flutuante',
                  builder: (context) => KdsHero(
                    eyebrow: 'PRÓXIMO CULTO',
                    title: 'Culto de celebração',
                    supportLine: 'sábado, 18h30 · Templo central',
                    monumentalNumber: '5',
                    monumentalLabel: 'dez · sábado',
                    actionLabel: 'Ver detalhes',
                    onAction: () {},
                  ),
                ),
                WidgetbookUseCase(
                  name: 'Detalhe com clearance de navegação',
                  builder: (context) => const KdsHero(
                    topClearance: 32,
                    eyebrow: 'CULTO',
                    title: 'Santa Ceia',
                    supportLine: '18h30 · Templo central',
                    monumentalNumber: '9',
                    monumentalLabel: 'dez',
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Skeletons',
              useCases: [
                WidgetbookUseCase(
                  name: 'Geometrias de carregamento',
                  builder: (context) => const Padding(
                    padding: EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        KdsSkeleton(height: 52, radius: 14),
                        SizedBox(height: 16),
                        KdsSkeleton(width: 200, height: 20),
                        SizedBox(height: 10),
                        KdsSkeleton(height: 14),
                        SizedBox(height: 6),
                        KdsSkeleton(width: 240, height: 14),
                      ],
                    ),
                  ),
                ),
                WidgetbookUseCase(
                  name: 'Hero skeleton',
                  builder: (context) => const KdsHeroSkeleton(),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Botão de voltar',
              useCases: [
                WidgetbookUseCase(
                  name: 'Sobre superfície clara',
                  builder: (context) => Padding(
                    padding: const EdgeInsets.all(16),
                    child: KdsBackButton(semanticLabel: 'Voltar', onPressed: () {}),
                  ),
                ),
                WidgetbookUseCase(
                  name: 'Inverso (sobre hero)',
                  builder: (context) => Container(
                    color: Theme.of(context).colorScheme.inverseSurface,
                    padding: const EdgeInsets.all(16),
                    child: KdsBackButton(inverse: true, semanticLabel: 'Voltar', onPressed: () {}),
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Pressable',
              useCases: [
                WidgetbookUseCase(
                  name: 'Foco de teclado e toque',
                  builder: (context) => Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Navegue com Tab — o anel de foco aparece apenas no teclado.'),
                        const SizedBox(height: 12),
                        KdsPressable(
                          semanticLabel: 'Ação de demonstração',
                          onPressed: () {},
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.primary,
                              borderRadius: BorderRadius.circular(14),
                            ),
                            child: Text('Alvo interativo', style: TextStyle(color: Theme.of(context).colorScheme.onPrimary)),
                          ),
                        ),
                        const SizedBox(height: 12),
                        KdsPressable(
                          semanticLabel: 'Ação desabilitada',
                          onPressed: null,
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
                            decoration: BoxDecoration(
                              color: Theme.of(context).disabledColor.withValues(alpha: 0.2),
                              borderRadius: BorderRadius.circular(14),
                            ),
                            child: const Text('Desabilitado — fora da ordem de foco'),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ],
    );
  }
}

class _ButtonsShowcase extends StatelessWidget {
  const _ButtonsShowcase();

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          KdsPrimaryButton(label: 'Confirmar presença', onPressed: () {}),
          const SizedBox(height: 12),
          KdsWarmButton(label: 'Quero ser voluntário', onPressed: () {}),
          const SizedBox(height: 12),
          KdsSecondaryButton(label: 'Ver detalhes', onPressed: () {}),
          const SizedBox(height: 12),
          KdsTextButton(label: 'Agora não', onPressed: () {}),
          const SizedBox(height: 12),
          const KdsPrimaryButton(label: 'Confirmar presença', onPressed: null),
        ],
      ),
    );
  }
}

class _BadgesShowcase extends StatelessWidget {
  const _BadgesShowcase();

  @override
  Widget build(BuildContext context) {
    return const Padding(
      padding: EdgeInsets.all(16),
      child: Wrap(
        spacing: 8,
        runSpacing: 8,
        children: [
          KdsStatusBadge(label: 'Confirmada', flavor: KdsStatusFlavor.success, icon: Icons.check),
          KdsStatusBadge(label: 'Pendente', flavor: KdsStatusFlavor.pending),
          KdsStatusBadge(label: 'Escala alterada', flavor: KdsStatusFlavor.warning, icon: Icons.warning_amber),
          KdsStatusBadge(label: 'Recusada', flavor: KdsStatusFlavor.danger),
          KdsStatusBadge(label: 'Visitante', flavor: KdsStatusFlavor.neutral),
        ],
      ),
    );
  }
}

class _NoticesShowcase extends StatelessWidget {
  const _NoticesShowcase();

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          const KdsNotice(
            flavor: KdsNoticeFlavor.info,
            title: 'Ensaio extraordinário',
            message: 'Haverá ensaio na quinta-feira às 20h no templo central.',
          ),
          const SizedBox(height: 12),
          const KdsNotice(
            flavor: KdsNoticeFlavor.success,
            message: 'Presença confirmada para domingo, 22 de junho.',
          ),
          const SizedBox(height: 12),
          const KdsNotice(
            flavor: KdsNoticeFlavor.warning,
            message: 'Sua escala foi alterada pelo líder. Confira o novo horário.',
          ),
          const SizedBox(height: 12),
          KdsNotice(
            flavor: KdsNoticeFlavor.danger,
            title: 'Falha na conexão',
            message: 'Não foi possível confirmar sua presença. Tente novamente.',
            actionLabel: 'Tentar novamente',
            onAction: () {},
          ),
        ],
      ),
    );
  }
}

class _FieldsShowcase extends StatelessWidget {
  const _FieldsShowcase();

  @override
  Widget build(BuildContext context) {
    return const Padding(
      padding: EdgeInsets.all(16),
      child: Column(
        children: [
          TextField(
            decoration: InputDecoration(
              labelText: 'Nome completo',
              hintText: 'Como você prefere ser chamado',
            ),
          ),
          SizedBox(height: 16),
          TextField(
            decoration: InputDecoration(
              labelText: 'Telefone',
              errorText: 'Informe um telefone válido com DDD',
            ),
          ),
        ],
      ),
    );
  }
}

class _TypeShowcase extends StatelessWidget {
  const _TypeShowcase();

  @override
  Widget build(BuildContext context) {
    final roles = kdsTypeRolesOf(context);
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Celebração da família', style: roles.display),
          const SizedBox(height: 16),
          Text('Culto de celebração', style: roles.title),
          const SizedBox(height: 8),
          Text(
            'Domingo, 22 de junho, às 18h30 no templo central. '
            'A leitura continuada usa o corpo Nunito para conforto.',
            style: roles.body,
          ),
          const SizedBox(height: 8),
          Text('CONFIRMAR PRESENÇA', style: roles.label),
        ],
      ),
    );
  }
}

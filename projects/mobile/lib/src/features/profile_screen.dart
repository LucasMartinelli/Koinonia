import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import '../shared/app_icons.dart';
import '../../l10n/app_localizations.dart';
import '../mock/mock_data.dart';
import '../../main.dart';
import '../mock/scale_confirmation.dart';
import '../mock/repositories.dart';
import '../shared/error_copy.dart';

/// Perfil pessoal e controles do protótipo. A identidade visual é editorial;
/// os controles de demonstração ficam agrupados sem parecer configuração de ERP.
class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final session = ref.watch(sessionProvider);
    final simulateFailure = ref.watch(simulateFailureProvider);
    final kds = Kds.of(context);
    final personaLabel = switch (session.persona) {
      Persona.visitor => l10n.personaVisitor,
      Persona.member => l10n.personaMember,
      Persona.leader => l10n.personaLeader,
      Persona.pastor => l10n.personaPastor,
      Persona.multirole => l10n.personaMultirole,
    };

    return SafeArea(
      bottom: false,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(
          KdsSpacingValues.s5,
          KdsSpacingValues.s5,
          KdsSpacingValues.s5,
          112,
        ),
        children: [
          KdsPageIntro(title: l10n.profileTitle, watermark: 'PF'),
          const SizedBox(height: KdsSpacingValues.s6),
          _MembershipCard(session: session, personaLabel: personaLabel),
          KdsSectionHeader(title: l10n.profileSection),
          _SettingsGroup(
            children: [
              _SettingsRow(
                icon: AppIcons.arrowsLeftRight,
                title: l10n.profileSwitchPersona,
                subtitle: personaLabel,
                onTap: () => _showPersonaPicker(context, ref),
              ),
              _SettingsRow(
                icon: AppIcons.wifiSlash,
                title: l10n.profileSimulateFailureTitle,
                subtitle: l10n.profileSimulateFailureSubtitle,
                trailing: KdsSwitch(
                  value: simulateFailure,
                  onChanged: (_) =>
                      ref.read(simulateFailureProvider.notifier).toggle(),
                ),
              ),
              _SettingsRow(
                icon: AppIcons.wifiSlash,
                title: l10n.profileSimulateOfflineTitle,
                subtitle: l10n.profileSimulateOfflineSubtitle,
                trailing: KdsSwitch(
                  value: ref.watch(simulateOfflineProvider),
                  onChanged: (_) =>
                      ref.read(simulateOfflineProvider.notifier).toggle(),
                ),
              ),
            ],
          ),
          KdsSectionHeader(title: l10n.profileConcessions),
          _SettingsGroup(
            children: [
              _SettingsRow(
                icon: AppIcons.mapPin,
                title: l10n.profileMembershipUnit,
                subtitle: session.primaryUnit.name,
                onTap: () => _showUnitPicker(context, ref, session),
              ),
            ],
          ),
          const SizedBox(height: KdsSpacingValues.s3),
          _ConcessionsGroup(session: session),
          KdsSectionHeader(title: l10n.profileSecretarialRequests),
          const _SecretarialRequestsGroup(),
          KdsSectionHeader(title: l10n.profileThemeSection),
          _SettingsGroup(
            children: [
              for (final (mode, label) in [
                (ThemeMode.system, l10n.profileThemeSystem),
                (ThemeMode.light, l10n.profileThemeLight),
                (ThemeMode.dark, l10n.profileThemeDark),
              ])
                _SettingsRow(
                  icon: mode == ThemeMode.dark
                      ? AppIcons.moonStars
                      : mode == ThemeMode.light
                      ? AppIcons.sunDim
                      : AppIcons.circleHalf,
                  title: label,
                  trailing: ref.watch(themeModeProvider) == mode
                      ? Icon(
                          AppIcons.checkCircleFill,
                          size: 20,
                          color: Kds.interactiveColor(context),
                        )
                      : const SizedBox(width: 20),
                  onTap: () =>
                      ref.read(themeModeProvider.notifier).select(mode),
                ),
            ],
          ),
          KdsSectionHeader(title: l10n.profileNotifications),
          _SettingsGroup(
            children: [
              _SettingsRow(
                icon: AppIcons.megaphone,
                title: l10n.profilePushNotices,
                trailing: KdsSwitch(value: true, onChanged: (_) {}),
              ),
              _SettingsRow(
                icon: AppIcons.calendarCheck,
                title: l10n.profilePushScales,
                trailing: KdsSwitch(value: true, onChanged: (_) {}),
              ),
            ],
          ),
          const SizedBox(height: KdsSpacingValues.s5),
          Text(
            l10n.profileAboutBody,
            style: Theme.of(context).textTheme.bodySmall
                ?.copyWith(color: kds.textSecondary, height: 1.45),
          ),
        ],
      ),
    );
  }

  void _showUnitPicker(
    BuildContext context,
    WidgetRef ref,
    MockSession session,
  ) {
    final l10n = AppLocalizations.of(context);
    final unitIds = <String>{
      for (final concession in session.activeConcessions) concession.unitId,
    }.toList();
    showKdsSheet<void>(
      context: context,
      builder: (context) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(KdsSpacingValues.s5),
          child: ListView(
            shrinkWrap: true,
            children: [
              Text(
                l10n.profileMembershipUnit,
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: KdsSpacingValues.s4),
              for (final unitId in unitIds)
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  title: Text(mockUnitById(unitId).name),
                  subtitle: Text(mockUnitById(unitId).type),
                  minTileHeight: 52,
                  trailing: unitId == session.primaryUnitId
                      ? const Icon(AppIcons.checkCircleFill, size: 20)
                      : null,
                  onTap: () {
                    ref.read(sessionProvider.notifier).switchUnit(unitId);
                    Navigator.of(context).pop();
                  },
                ),
            ],
          ),
        ),
      ),
    );
  }

  void _showPersonaPicker(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    showKdsSheet<void>(
      context: context,
      builder: (context) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(KdsSpacingValues.s5),
          child: ListView(
            shrinkWrap: true,
            children: [
              Text(
                l10n.personaPickerTitle,
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 4),
              Text(
                l10n.personaPickerSubtitle,
                style: Theme.of(context).textTheme.bodySmall,
              ),
              const SizedBox(height: KdsSpacingValues.s4),
              for (final (persona, label) in [
                (Persona.visitor, l10n.personaVisitor),
                (Persona.member, l10n.personaMember),
                (Persona.leader, l10n.personaLeader),
                (Persona.pastor, l10n.personaPastor),
                (Persona.multirole, l10n.personaMultirole),
              ])
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  title: Text(label),
                  minTileHeight: 52,
                  onTap: () {
                    ref.read(sessionProvider.notifier).switchPersona(persona);
                    Navigator.of(context).pop();
                  },
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _MembershipCard extends StatelessWidget {
  const _MembershipCard({required this.session, required this.personaLabel});

  final MockSession session;
  final String personaLabel;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final colors = Theme.of(context).colorScheme;
    final inverse = colors.onInverseSurface;
    return ClipRRect(
      borderRadius: BorderRadius.circular(28),
      child: Container(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              kds.surfaceInverse,
              Color.lerp(kds.surfaceInverse, colors.primary, 0.48)!,
            ],
          ),
        ),
        child: Stack(
          children: [
            Padding(
              padding: const EdgeInsets.all(22),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 58,
                        height: 72,
                        decoration: BoxDecoration(
                          color: inverse.withValues(alpha: 0.12),
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(
                            color: inverse.withValues(alpha: 0.16),
                          ),
                        ),
                        alignment: Alignment.center,
                        child: Text(
                          session.displayName.characters.first.toUpperCase(),
                          style: kdsTypeRolesOf(context).display.copyWith(
                            color: inverse,
                            fontSize: 29,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      const SizedBox(width: 16),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Container(
                              width: 30,
                              height: 3,
                              margin: const EdgeInsets.only(bottom: 8),
                              decoration: BoxDecoration(
                                color: kds.brandAccent,
                                borderRadius: BorderRadius.circular(2),
                              ),
                            ),
                            Text(
                              personaLabel.toUpperCase(),
                              style: Theme.of(context).textTheme.labelSmall
                                  ?.copyWith(
                                    color: inverse.withValues(alpha: 0.72),
                                    letterSpacing: 1.25,
                                    fontWeight: FontWeight.bold,
                                  ),
                            ),
                            const SizedBox(height: 5),
                            Text(
                              session.displayName,
                              style: Theme.of(context).textTheme.titleLarge
                                  ?.copyWith(
                                    color: inverse,
                                    fontSize: 25,
                                    height: 1.04,
                                    letterSpacing: -0.55,
                                  ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 18),
                  Text(
                    '${l10n.profileMembershipUnit}: ${session.primaryUnit.name}',
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                      color: inverse.withValues(alpha: 0.76),
                      height: 1.35,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ConcessionsGroup extends StatelessWidget {
  const _ConcessionsGroup({required this.session});

  final MockSession session;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    final concessions = session.activeConcessions;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(17),
      decoration: BoxDecoration(
        color: Kds.surfaceRaised(context),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: kds.borderSubtle.withValues(alpha: 0.56)),
      ),
      child: concessions.isEmpty
          ? Text(
              AppLocalizations.of(context).profileConcessionsEmpty,
              style: Theme.of(context).textTheme.bodyMedium
                  ?.copyWith(color: kds.textSecondary),
            )
          : Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                for (final concession in concessions)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Icon(
                          AppIcons.userCircle,
                          size: 21,
                          color: Kds.interactiveColor(context),
                        ),
                        const SizedBox(width: 11),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                concession.role,
                                style: Theme.of(context).textTheme.titleSmall,
                              ),
                              const SizedBox(height: 2),
                              Text(
                                [
                                  mockUnitName(concession.unitId),
                                  if (concession.department != null)
                                    concession.department!,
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
              ],
            ),
    );
  }
}

class _SecretarialRequestsGroup extends ConsumerWidget {
  const _SecretarialRequestsGroup();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = AppLocalizations.of(context);
    final kds = Kds.of(context);
    final requests = ref.watch(secretarialRequestsProvider);
    return requests.when(
      loading: () => const KdsSkeleton(height: 92),
      error: (error, _) => KdsNotice(
        flavor: KdsNoticeFlavor.danger,
        message: errorMessageFor(
          l10n,
          error,
          l10n.secretarialUnavailableMessage,
        ),
        actionLabel: l10n.commonRetry,
        onAction: () => ref.invalidate(secretarialRequestsProvider),
      ),
      data: (items) => Container(
        decoration: BoxDecoration(
          color: Kds.surfaceRaised(context),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: kds.borderSubtle.withValues(alpha: 0.56)),
        ),
        clipBehavior: Clip.antiAlias,
        child: Column(
          children: [
            _SettingsRow(
              icon: AppIcons.userCircle,
              title: l10n.profileWallet,
              subtitle: l10n.profileWalletSoon,
              trailing: const SizedBox(width: 20),
            ),
            for (final request in items)
              _SettingsRow(
                icon: AppIcons.arrowsLeftRight,
                title: request.type,
                subtitle: '${request.status} · ${request.unitName}',
                trailing: const SizedBox(width: 20),
              ),
          ],
        ),
      ),
    );
  }
}

class _SettingsGroup extends StatelessWidget {
  const _SettingsGroup({required this.children});

  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    return Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        color: Kds.surfaceRaised(context),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: kds.borderSubtle.withValues(alpha: 0.56)),
        boxShadow: [
          BoxShadow(
            color: kds.surfaceInverse.withValues(alpha: 0.028),
            blurRadius: 12,
            offset: const Offset(0, 5),
          ),
        ],
      ),
      child: Column(
        children: [
          for (var index = 0; index < children.length; index++) ...[
            if (index > 0)
              Divider(
                height: 1,
                thickness: 1,
                indent: 52,
                color: kds.borderSubtle.withValues(alpha: 0.44),
              ),
            children[index],
          ],
        ],
      ),
    );
  }
}

class _SettingsRow extends StatelessWidget {
  const _SettingsRow({
    required this.icon,
    required this.title,
    this.subtitle,
    this.trailing,
    this.onTap,
  });

  final IconData icon;
  final String title;
  final String? subtitle;
  final Widget? trailing;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final kds = Kds.of(context);
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(18),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 13),
        child: Row(
          children: [
            SizedBox(
              width: 34,
              child: Icon(
                icon,
                size: 21,
                color: Kds.interactiveColor(context),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: Theme.of(context).textTheme.titleSmall?.copyWith(
                      fontSize: 15.5,
                      letterSpacing: -0.15,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  if (subtitle != null) ...[
                    const SizedBox(height: 2),
                    Text(
                      subtitle!,
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: kds.textSecondary,
                        fontSize: 12.8,
                        height: 1.28,
                      ),
                    ),
                  ],
                ],
              ),
            ),
            trailing ??
                Icon(
                  AppIcons.caretRight,
                  size: 16,
                  color: kds.textSecondary.withValues(alpha: 0.76),
                ),
          ],
        ),
      ),
    );
  }
}

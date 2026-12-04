import 'package:cupertino_ui/cupertino_ui.dart'
    show GlobalCupertinoLocalizations;
import 'package:flutter_localizations/flutter_localizations.dart'
    show GlobalWidgetsLocalizations;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

import 'l10n/app_localizations.dart';
import 'src/shell/app_shell.dart';
import 'src/tenant/tenant_config.dart';

void main() {
  runApp(const ProviderScope(child: KoinoniaApp()));
}

/// Modo de tema do protótipo. Padrão: claro — a experiência de referência.
/// A troca manual fica no perfil para validar o tema escuro institucional.
final themeModeProvider = NotifierProvider<_ThemeMode, ThemeMode>(
  _ThemeMode.new,
);

class _ThemeMode extends Notifier<ThemeMode> {
  @override
  ThemeMode build() => ThemeMode.light;
  void select(ThemeMode mode) => state = mode;
}

class KoinoniaApp extends ConsumerWidget {
  const KoinoniaApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(routerProvider);
    final tenant = ref.watch(tenantConfigProvider);
    final themeMode = ref.watch(themeModeProvider);
    return MaterialApp.router(
      debugShowCheckedModeBanner: false,
      title: tenant.name,
      theme: kdsBuildTheme(tenant.lightTheme),
      darkTheme: kdsBuildTheme(tenant.darkTheme),
      themeMode: themeMode,
      routerConfig: router,
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: AppLocalizations.supportedLocales,
    );
  }
}

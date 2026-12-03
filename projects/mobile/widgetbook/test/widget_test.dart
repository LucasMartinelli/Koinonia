import 'package:flutter_test/flutter_test.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

Widget _wrap(ThemeData theme, Widget child) {
  return MaterialApp(theme: theme, home: Scaffold(body: child));
}

void main() {
  testWidgets('o catálogo abre sem exceção', (tester) async {
    await tester.pumpWidget(_wrap(
      kdsBuildTheme(kdsBelemTheme()),
      const KdsStatusBadge(label: 'Confirmada', flavor: KdsStatusFlavor.success),
    ));
    expect(find.text('Confirmada'), findsOneWidget);
  });

  testWidgets('prova de adaptabilidade: mesmo componente, temas diferentes', (tester) async {
    for (final config in [kdsBelemTheme(), kdsVideiraTheme()]) {
      await tester.pumpWidget(_wrap(
        kdsBuildTheme(config),
        Builder(
          builder: (context) {
            // O componente lê apenas aliases semânticos do tema ativo.
            final kds = Kds.of(context);
            return Container(color: kds.brandActionWarm);
          },
        ),
      ));
      await tester.pumpAndSettle();
      final container = tester.widget<Container>(find.byType(Container));
      expect(container.color, config.brandActionWarm);
    }
  });

  testWidgets('tema Belém usa famílias Montserrat/Nunito dos tokens', (tester) async {
    await tester.pumpWidget(_wrap(kdsBuildTheme(kdsBelemTheme()), const SizedBox()));
    final context = tester.element(find.byType(SizedBox));
    final roles = kdsTypeRolesOf(context);
    expect(roles.display.fontFamily, 'Montserrat');
    expect(roles.body.fontFamily, 'Nunito');
    expect(roles.display.fontSize, KdsTypographyValues.fontSizeDisplayLg);
  });
}

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kds/kds.dart';
import 'package:koinonia_mobile/main.dart';

void main() {
  testWidgets('o app abre na Início com o selo de dados fictícios', (
    tester,
  ) async {
    await tester.pumpWidget(const ProviderScope(child: KoinoniaApp()));
    await tester.pumpAndSettle();
    expect(find.text('Dados fictícios'), findsOneWidget);
    expect(find.text('Início'), findsOneWidget);
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
  });

  testWidgets('as cinco áreas fixas estão presentes na navegação', (
    tester,
  ) async {
    await tester.pumpWidget(const ProviderScope(child: KoinoniaApp()));
    await tester.pumpAndSettle();
    expect(
      find.byWidgetPredicate(
        (widget) =>
            widget is KdsFloatingNavigation || widget is KdsNavigationRail,
      ),
      findsOneWidget,
    );
    for (final tab in [
      'Início',
      'Agenda',
      'Meus grupos',
      'Serviços',
      'Perfil',
    ]) {
      expect(find.text(tab), findsWidgets, reason: 'aba $tab ausente');
    }
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
  });
}

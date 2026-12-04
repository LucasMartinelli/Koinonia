import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kds/kds.dart';
import 'package:koinonia_mobile/main.dart';
import 'package:material_ui/material_ui.dart';

double _branchOpacity(WidgetTester tester, int index) {
  final container = find.byKey(
    ValueKey('kds-branch-opacity-$index'),
    skipOffstage: false,
  );
  final transition = tester.widget<FadeTransition>(
    find
        .descendant(
          of: container,
          matching: find.byType(FadeTransition, skipOffstage: false),
          skipOffstage: false,
        )
        .first,
  );
  return transition.opacity.value;
}

Future<void> _openApp(WidgetTester tester, {bool reduceMotion = false}) async {
  tester.view.physicalSize = const Size(430, 932);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    MediaQuery(
      data: MediaQueryData(disableAnimations: reduceMotion),
      child: const ProviderScope(child: KoinoniaApp()),
    ),
  );
  await tester.pumpAndSettle();
  await tester.pump(const Duration(seconds: 2));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('a troca de aba anima saída e entrada em cross-fade', (
    tester,
  ) async {
    await _openApp(tester);

    expect(find.byType(KdsAnimatedBranchContainer), findsOneWidget);
    expect(_branchOpacity(tester, 0), 1);
    expect(_branchOpacity(tester, 1), 0);

    await tester.tap(find.text('Agenda'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 80));

    final homeOpacity = _branchOpacity(tester, 0);
    final agendaOpacity = _branchOpacity(tester, 1);
    expect(homeOpacity, lessThan(1));
    expect(homeOpacity, greaterThan(0));
    expect(agendaOpacity, greaterThan(0));
    expect(agendaOpacity, lessThan(1));

    await tester.pump(const Duration(milliseconds: 260));
    await tester.pumpAndSettle();
    expect(_branchOpacity(tester, 0), 0);
    expect(_branchOpacity(tester, 1), 1);

    // Ao final, a branch inativa continua preservada, mas volta ao equivalente
    // estrutural do IndexedStack: fora de hit-test, semântica e finders padrão.
    expect(find.text('Vida da igreja'), findsNothing);
    expect(find.text('Vida da igreja', skipOffstage: false), findsOneWidget);
  });

  testWidgets('redução de movimento troca a aba sem etapa intermediária', (
    tester,
  ) async {
    await _openApp(tester, reduceMotion: true);

    await tester.tap(find.text('Agenda'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 80));

    expect(_branchOpacity(tester, 0), 0);
    expect(_branchOpacity(tester, 1), 1);
    expect(find.text('Vida da igreja'), findsNothing);
  });
}

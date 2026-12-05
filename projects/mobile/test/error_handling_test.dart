import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:koinonia_mobile/main.dart';
import 'package:koinonia_mobile/src/mock/mock_data.dart';
import 'package:koinonia_mobile/src/mock/repositories.dart';
import 'package:koinonia_mobile/src/mock/scale_confirmation.dart';
import 'package:koinonia_mobile/src/shell/app_shell.dart';

ProviderContainer _containerOf(WidgetTester tester) {
  final element = tester.element(find.byType(KoinoniaApp));
  return ProviderScope.containerOf(element);
}

Future<void> _openServing(WidgetTester tester) async {
  await tester.pumpWidget(const ProviderScope(child: KoinoniaApp()));
  await tester.pumpAndSettle();
  await tester.tap(find.text('Serviços').first);
  await tester.pumpAndSettle();
  await tester.pump(const Duration(milliseconds: 700));
  await tester.pumpAndSettle();
}

void _resetNoticeFixture() {
  final index = mockNotices.indexWhere((notice) => notice.id == 'nt-001');
  if (index >= 0) {
    mockNotices[index] = mockNotices[index].copyWith(acknowledged: false);
  }
}

void main() {
  setUp(() {
    resetMockScaleFixtures();
    _resetNoticeFixture();
  });

  testWidgets('retry após falha repete a intenção original (recusa)', (
    tester,
  ) async {
    await _openServing(tester);
    final container = _containerOf(tester);

    // A próxima resposta falha uma única vez; o retry segue o caminho real.
    container.read(simulateFailureProvider.notifier).toggle();
    await tester.pump();
    await tester.tap(find.text('Não poderei ir').first);
    await tester.pump();
    await tester.pumpAndSettle();

    expect(find.text('Falha na conexão'), findsOneWidget);

    await tester.tap(find.text('Tentar novamente').first);
    await tester.pump();
    await tester.pumpAndSettle();

    // Regressão do bug crítico: o retry de uma recusa jamais pode virar
    // confirmação. A fixture é a prova objetiva da intenção preservada.
    final scale = mockScales.firstWhere((item) => item.id == 'sc-001');
    expect(scale.response, ScaleResponse.recusada);
    expect(find.text('Ausência informada'), findsWidgets);
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
  });

  testWidgets(
    'modo offline torna o erro alcançável e o retry recupera os dados',
    (tester) async {
      await _openServing(tester);
      final container = _containerOf(tester);
      expect(find.text('Confirmar presença'), findsWidgets);

      // Perda de conexão antes de uma atualização: a leitura falha com a
      // copy específica de offline e ação de recuperação.
      container.read(simulateOfflineProvider.notifier).toggle();
      container.invalidate(myScalesProvider);
      await tester.pumpAndSettle();

      expect(
        find.text(
          'Sem conexão com a internet. Verifique sua rede e tente novamente.',
        ),
        findsOneWidget,
      );
      expect(find.text('Tentar novamente'), findsOneWidget);

      // Com a conexão de volta, o retry recarrega as escalas.
      container.read(simulateOfflineProvider.notifier).toggle();
      await tester.tap(find.text('Tentar novamente').first);
      await tester.pump();
      await tester.pump(const Duration(seconds: 2));
      await tester.pumpAndSettle();

      expect(find.text('Confirmar presença'), findsWidgets);
      await tester.pump(const Duration(seconds: 2));
      await tester.pumpAndSettle();
    },
  );

  testWidgets(
    'falha ao confirmar ciência não trava o botão e permite nova tentativa',
    (tester) async {
      await tester.pumpWidget(const ProviderScope(child: KoinoniaApp()));
      await tester.pumpAndSettle();
      final container = _containerOf(tester);

      unawaited(container.read(routerProvider).push('/avisos'));
      await tester.pumpAndSettle();
      expect(find.text('Confirmar ciência'), findsWidgets);

      // A tela já carregada não é apagada quando a conexão cai — apenas a
      // escrita falha, com motivo visível e recuperação em um toque.
      container.read(simulateOfflineProvider.notifier).toggle();
      await tester.pumpAndSettle();
      expect(find.text('Confirmar ciência'), findsWidgets);

      await tester.tap(find.text('Confirmar ciência').first);
      await tester.pump();
      await tester.pumpAndSettle();

      expect(
        find.text('Não foi possível registrar sua ciência. Tente novamente.'),
        findsOneWidget,
      );

      container.read(simulateOfflineProvider.notifier).toggle();
      await tester.tap(find.text('Tentar novamente').first);
      await tester.pump();
      await tester.pump(const Duration(seconds: 2));
      await tester.pumpAndSettle();

      expect(find.text('Ciência confirmada'), findsWidgets);
      await tester.pump(const Duration(seconds: 2));
      await tester.pumpAndSettle();
    },
  );
}

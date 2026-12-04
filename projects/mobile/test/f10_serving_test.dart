import 'dart:ui' show Size;

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kds/kds.dart';
import 'package:koinonia_mobile/main.dart';
import 'package:koinonia_mobile/src/mock/mock_data.dart';
import 'package:koinonia_mobile/src/mock/scale_confirmation.dart';

Future<void> _openServing(WidgetTester tester) async {
  await tester.pumpWidget(const ProviderScope(child: KoinoniaApp()));
  await tester.pumpAndSettle();
  await tester.tap(find.text('Serviços').first);
  await tester.pumpAndSettle();
  await tester.pump(const Duration(milliseconds: 700));
  await tester.pumpAndSettle();
}

void main() {
  setUp(resetMockScaleFixtures);
  testWidgets('F10: membro confirma presença — enviando → confirmada', (
    tester,
  ) async {
    await _openServing(tester);

    // Estado inicial: escala publicada aguardando resposta, com o aviso de alteração do líder.
    expect(find.text('Confirmar presença'), findsWidgets);
    expect(find.textContaining('escala foi alterada'), findsOneWidget);

    await tester.tap(find.text('Confirmar presença').first);
    await tester.pump();

    // Durante o envio o rótulo muda e o botão não aceita novos toques.
    expect(find.text('Enviando…'), findsOneWidget);

    await tester.pumpAndSettle();

    // Presença confirmada permanece legível em texto — não só cor ou ícone.
    expect(find.textContaining('Presença confirmada'), findsWidgets);
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
  });

  testWidgets('F10: conexão interrompida exibe motivo e ação de recuperação', (
    tester,
  ) async {
    await tester.pumpWidget(const ProviderScope(child: KoinoniaApp()));
    await tester.pumpAndSettle();
    final element = tester.element(find.byType(KoinoniaApp));
    final container = ProviderScope.containerOf(element);
    container.read(simulateFailureProvider.notifier).toggle();

    await tester.tap(find.text('Serviços').first);
    await tester.pumpAndSettle();
    await tester.pump(const Duration(milliseconds: 700));
    await tester.pumpAndSettle();

    await tester.tap(find.text('Confirmar presença').first);
    await tester.pump();
    await tester.pumpAndSettle();

    expect(find.text('Falha na conexão'), findsOneWidget);
    expect(find.text('Tentar novamente'), findsOneWidget);
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
  });

  testWidgets(
    'visitante descobre conteúdo público sem virar membro automaticamente',
    (tester) async {
      await tester.pumpWidget(const ProviderScope(child: KoinoniaApp()));
      await tester.pumpAndSettle();
      final element = tester.element(find.byType(KoinoniaApp));
      ProviderScope.containerOf(element)
          .read(sessionProvider.notifier)
          .switchPersona(Persona.visitor);
      await tester.pumpAndSettle();

      // O visitante não vê a navegação de membro — as abas não levariam a
      // lugar algum. A área pública se sustenta sozinha, com entrada pelo hero.
      expect(find.byType(KdsFloatingNavigation), findsNothing);
      expect(find.textContaining('Apenas membros'), findsNothing);
      expect(find.text('Onde nos encontrar'), findsOneWidget);
      expect(find.text('Entrar'), findsOneWidget);
      await tester.pump(const Duration(seconds: 2));
      await tester.pumpAndSettle();
    },
  );
  testWidgets('F10: membro recusa participação e vê ausência informada', (
    tester,
  ) async {
    await _openServing(tester);

    await tester.tap(find.text('Não poderei ir').first);
    await tester.pump();
    expect(find.text('Enviando…'), findsOneWidget);
    await tester.pumpAndSettle();

    expect(find.text('Ausência informada'), findsWidgets);
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
  });

  testWidgets('F10: alteração da escala exige atualização antes de responder', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(430, 932);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);
    await _openServing(tester);

    // sc-002 já nasce alterada pelo líder no mock. A resposta com versão
    // desatualizada não é aceita: aparece o caminho explícito de atualização.
    final confirmButtons = find.text('Confirmar presença');
    expect(confirmButtons, findsWidgets);
    await tester.tap(confirmButtons.at(1));
    await tester.pump();
    await tester.pumpAndSettle();

    expect(
      find.text('A escala mudou. Confira os detalhes antes de responder.'),
      findsWidgets,
    );
    expect(find.text('Atualizar escala'), findsOneWidget);

    await tester.ensureVisible(find.text('Atualizar escala'));
    await tester.pumpAndSettle();
    await tester.tap(find.widgetWithText(KdsPrimaryButton, 'Atualizar escala'));
    await tester.pumpAndSettle();
    expect(find.text('Atualizar escala'), findsNothing);
    expect(find.text('Confirmar presença'), findsWidgets);
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
  });
}

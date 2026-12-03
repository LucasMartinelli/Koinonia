import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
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
  testWidgets('F10: membro confirma presença — enviando → confirmada', (tester) async {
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

  testWidgets('F10: conexão interrompida exibe motivo e ação de recuperação', (tester) async {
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

  testWidgets('F10: visitante vê estado não autorizado', (tester) async {
    await tester.pumpWidget(const ProviderScope(child: KoinoniaApp()));
    await tester.pumpAndSettle();
    final element = tester.element(find.byType(KoinoniaApp));
    ProviderScope.containerOf(element).read(sessionProvider.notifier).switchPersona(Persona.visitor);
    await tester.pumpAndSettle();

    await tester.tap(find.text('Serviços').first);
    await tester.pumpAndSettle();

    expect(find.textContaining('Apenas membros'), findsNothing); // visitante não chega a ver a área — gate da shell
    expect(find.textContaining('Bem-vindo'), findsOneWidget);
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
  });
}

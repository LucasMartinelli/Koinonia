import 'dart:ui' show Size;

import 'package:material_ui/material_ui.dart' show ValueKey;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:koinonia_mobile/main.dart';

void main() {
  Future<void> openAgenda(WidgetTester tester) async {
    tester.view.physicalSize = const Size(430, 932);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(const ProviderScope(child: KoinoniaApp()));
    await tester.pumpAndSettle();
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Agenda'));
    await tester.pumpAndSettle();
  }

  testWidgets('destaque contextual abre detalhe com hero sem exceção', (
    tester,
  ) async {
    await openAgenda(tester);

    expect(find.text('Responder escala'), findsOneWidget);
    await tester.tap(find.text('Culto de celebração').first);
    await tester.pumpAndSettle();

    expect(find.text('Adicionar à agenda'), findsOneWidget);
  });

  testWidgets('escopo fica separado das categorias combináveis', (
    tester,
  ) async {
    await openAgenda(tester);

    expect(find.text('Para você'), findsOneWidget);
    expect(find.text('Tudo'), findsOneWidget);
    expect(find.text('Perto de mim'), findsNothing);

    await tester.tap(find.byKey(const ValueKey('agenda-scope-selector')));
    await tester.pumpAndSettle();

    expect(find.text('O que você quer ver?'), findsOneWidget);
    expect(find.text('Perto de mim'), findsOneWidget);
    await tester.tap(find.text('Perto de mim'));
    await tester.pumpAndSettle();

    expect(find.text('Perto de mim'), findsOneWidget);
    expect(find.text('Cultos'), findsOneWidget);
  });

  testWidgets('folha de filtros mantém descoberta e categorias nomeadas', (
    tester,
  ) async {
    await openAgenda(tester);

    await tester.tap(find.byKey(const ValueKey('agenda-filter-button')));
    await tester.pumpAndSettle();

    expect(find.text('Filtrar agenda'), findsOneWidget);
    expect(find.text('Descoberta'), findsOneWidget);
    expect(find.text('Categorias'), findsOneWidget);
    expect(find.text('Confirmar'), findsOneWidget);
  });

  testWidgets('calendário expande mês e retorna para semana', (tester) async {
    await openAgenda(tester);

    expect(find.text('Ver mês'), findsOneWidget);
    await tester.tap(find.text('Ver mês'));
    await tester.pumpAndSettle();

    expect(find.text('Ver semana'), findsOneWidget);
    await tester.tap(find.text('Ver semana'));
    await tester.pumpAndSettle();
    expect(find.text('Ver mês'), findsOneWidget);
  });

  testWidgets('casos especiais mantêm cancelamento, escala e virada de dia', (
    tester,
  ) async {
    await openAgenda(tester);

    expect(find.text('Vigília do setor'), findsOneWidget);
    expect(find.text('Cancelado'), findsOneWidget);
    expect(find.textContaining('escala alterada'), findsOneWidget);
    expect(find.textContaining('– 02:00'), findsOneWidget);
  });

  testWidgets('combinação sem resultados mostra vazio com recuperação', (
    tester,
  ) async {
    await openAgenda(tester);

    await tester.tap(find.byKey(const ValueKey('agenda-filter-button')));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Cultos').last);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Sede do Ministério'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Confirmar'));
    await tester.pumpAndSettle();

    expect(
      find.text('Nenhum compromisso encontrado com os filtros atuais.'),
      findsOneWidget,
    );
    expect(find.text('Limpar filtros'), findsOneWidget);
  });
}

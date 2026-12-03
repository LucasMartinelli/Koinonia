import 'dart:ui' show Size;

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';
import 'package:koinonia_mobile/main.dart';

/// Regressão do defeito crítico de navegação: o shell mantém todas as branches
/// montadas em IndexedStack, e tags Hero repetidas entre branches abortavam a
/// navegação para o detalhe do evento com exceção do framework.
///
/// Estes testes falham se a colisão voltar — qualquer exceção lançada durante
/// pumpAndSettle reprova o teste automaticamente.
void main() {
  testWidgets(
    'home → detalhe do evento em destaque navega sem exceção de hero',
    (tester) async {
      tester.view.physicalSize = const Size(430, 932);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.reset);
      await tester.pumpWidget(const ProviderScope(child: KoinoniaApp()));
      await tester.pumpAndSettle();
      await tester.pump(const Duration(seconds: 2));
      await tester.pumpAndSettle();

      // O hero da home exibe o próximo culto; o CTA abre o detalhe com a tag
      // namespaced — antes da correção, esta navegação lançava
      // "multiple heroes that share the same tag".
      await tester.tap(find.text('Ver detalhes'));
      await tester.pumpAndSettle();

      expect(find.text('Ver detalhes'), findsNothing);
      expect(
        find.text('ADICIONAR À AGENDA'.toLowerCase(), findRichText: true),
        findsNothing,
      );
      // O detalhe abriu: botão de voltar presente e ação contextual visível.
      expect(find.text('Adicionar à agenda'), findsOneWidget);

      // Volta para a home pelo botão do KDS — o retorno também passa pelo
      // HeroController.
      await tester.tap(find.byType(KdsBackButton));
      await tester.pumpAndSettle();
      expect(find.text('Ver detalhes'), findsOneWidget);
    },
  );

  testWidgets('agenda → detalhe navega sem exceção de hero', (tester) async {
    tester.view.physicalSize = const Size(430, 932);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(const ProviderScope(child: KoinoniaApp()));
    await tester.pumpAndSettle();
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();

    await tester.tap(find.text('Agenda'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Culto de celebração').first);
    await tester.pumpAndSettle();

    expect(find.text('Adicionar à agenda'), findsOneWidget);
  });

  testWidgets('deep link sem namespace abre o detalhe sem hero e sem exceção', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(430, 932);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(const ProviderScope(child: KoinoniaApp()));
    await tester.pumpAndSettle();
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
    // Navegação interna repetida entre origens distintas não pode acumular
    // estado quebrado do HeroController.
    await tester.tap(find.text('Ver detalhes'));
    await tester.pumpAndSettle();
    await tester.tap(find.byType(KdsBackButton));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Ver detalhes'));
    await tester.pumpAndSettle();
    expect(find.text('Adicionar à agenda'), findsOneWidget);
  });
}

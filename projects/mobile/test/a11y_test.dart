import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kds/kds.dart';
import 'package:koinonia_mobile/main.dart';
import 'package:material_ui/material_ui.dart';

/// Verificações de acessibilidade estrutural: alvos de toque, foco de teclado
/// e semantics da primitiva interativa do KDS.
void main() {
  testWidgets(
    'KdsPressable é focalizável e ativável por teclado quando habilitado',
    (tester) async {
      var activations = 0;
      await tester.pumpWidget(
        MaterialApp(
          theme: kdsBuildTheme(kdsBelemTheme()),
          home: Scaffold(
            body: Center(
              child: KdsPressable(
                semanticLabel: 'Ação de teste',
                onPressed: () => activations++,
                child: const SizedBox(
                  width: 120,
                  height: 48,
                  child: Text('Ação'),
                ),
              ),
            ),
          ),
        ),
      );

      await tester.sendKeyEvent(LogicalKeyboardKey.tab);
      await tester.pump();
      expect(
        tester.binding.focusManager.primaryFocus,
        isNotNull,
        reason: 'KdsPressable deve ser alcançável por Tab',
      );

      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pump();
      expect(activations, 1, reason: 'Enter deve ativar o KdsPressable focado');
    },
  );

  testWidgets('KdsPressable desabilitado é pulado na ordem de foco', (
    tester,
  ) async {
    var activations = 0;
    await tester.pumpWidget(
      MaterialApp(
        theme: kdsBuildTheme(kdsBelemTheme()),
        home: Scaffold(
          body: Column(
            children: [
              const KdsPressable(
                semanticLabel: 'Ação desabilitada',
                onPressed: null,
                child: SizedBox(width: 120, height: 48),
              ),
              KdsPressable(
                semanticLabel: 'Ação habilitada',
                onPressed: () => activations++,
                child: const SizedBox(width: 120, height: 48),
              ),
            ],
          ),
        ),
      ),
    );
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pump();
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pump();
    expect(
      activations,
      1,
      reason: 'o primeiro Tab deve chegar ao controle habilitado, pulando o desabilitado',
    );
  });

  testWidgets('alvos de toque principais do app têm altura generosa', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(430, 932);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(const ProviderScope(child: KoinoniaApp()));
    await tester.pumpAndSettle();
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();

    final nav = find.byType(KdsFloatingNavigation);
    expect(nav, findsOneWidget);
    expect(
      tester.getSize(nav).height,
      greaterThanOrEqualTo(56),
      reason: 'navegação flutuante deve ter altura generosa',
    );
  });

  testWidgets(
    'home permanece íntegra com texto ampliado em viewport compacto',
    (tester) async {
      tester.view.physicalSize = const Size(360, 640);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.reset);
      await tester.pumpWidget(
        const MediaQuery(
          data: MediaQueryData(textScaler: TextScaler.linear(1.3)),
          child: ProviderScope(child: KoinoniaApp()),
        ),
      );
      await tester.pump();
      await tester.pump(const Duration(seconds: 2));
      await tester.pumpAndSettle();
      expect(find.text('Sua próxima escala'), findsOneWidget);
      expect(find.text('Vida da igreja'), findsOneWidget);
    },
  );

  testWidgets('redução de movimento monta o conteúdo final sem exceção', (
    tester,
  ) async {
    await tester.pumpWidget(
      const MediaQuery(
        data: MediaQueryData(disableAnimations: true),
        child: ProviderScope(child: KoinoniaApp()),
      ),
    );
    await tester.pump();
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
    expect(find.text('Início'), findsWidgets);
  });
}

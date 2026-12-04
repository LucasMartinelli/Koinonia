import 'dart:ui' show Size;

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:kds/kds.dart';
import 'package:koinonia_mobile/main.dart';
import 'package:koinonia_mobile/src/mock/mock_data.dart';
import 'package:koinonia_mobile/src/mock/repositories.dart';
import 'package:material_ui/material_ui.dart';

Future<void> _openApp(
  WidgetTester tester, {
  Size size = const Size(430, 740),
  double textScale = 1,
  bool reduceMotion = false,
  List<Override> overrides = const [],
}) async {
  tester.view.physicalSize = size;
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    MediaQuery(
      data: MediaQueryData(
        textScaler: TextScaler.linear(textScale),
        disableAnimations: reduceMotion,
      ),
      child: ProviderScope(overrides: overrides, child: const KoinoniaApp()),
    ),
  );
  await tester.pumpAndSettle();
  await tester.pump(const Duration(seconds: 2));
  await tester.pumpAndSettle();
}

Future<void> _openGroups(WidgetTester tester) async {
  await tester.tap(find.text('Grupos'));
  await tester.pump();
  // Os repositórios mockados simulam latência; sem avançar esse relógio o
  // teste mediria o skeleton em vez da superfície final.
  await tester.pump(const Duration(seconds: 1));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets(
    'grupo da listagem abre detalhe com hero e retorna preservando o scroll',
    (tester) async {
      await _openApp(tester);
      await _openGroups(tester);
      expect(find.text('Meus grupos'), findsOneWidget);

      final list = find.byKey(const PageStorageKey('groups-screen-list'));
      expect(list, findsOneWidget);
      await tester.drag(list, const Offset(0, -280));
      await tester.pumpAndSettle();

      final row = find.text('Louvor regional');
      expect(row, findsOneWidget);
      final before = tester.getTopLeft(row).dy;
      await tester.tap(row);
      await tester.pumpAndSettle();

      expect(find.text('Regente setorial fictício'), findsOneWidget);
      expect(find.text('Louvor regional'), findsWidgets);

      final back = find.byWidgetPredicate(
        (widget) => widget is KdsPressable && widget.semanticLabel == 'Voltar',
      );
      expect(back, findsOneWidget);
      // debug temporary
      print('back rect: ${tester.getRect(back)}');
      await tester.tap(back);
      await tester.pumpAndSettle();

      expect(find.text('Meus grupos'), findsOneWidget);
      final after = tester.getTopLeft(find.text('Louvor regional')).dy;
      expect(
        after,
        closeTo(before, 2),
        reason: 'voltar do detalhe não pode jogar a lista para o topo',
      );
    },
  );

  testWidgets(
    'grupos e detalhe permanecem íntegros em 360×640 com texto ampliado',
    (tester) async {
      await _openApp(
        tester,
        size: const Size(360, 640),
        textScale: 1.3,
        reduceMotion: true,
      );
      await _openGroups(tester);
      expect(find.text('Meus grupos'), findsOneWidget);
      expect(find.text('Nos próximos dias'), findsOneWidget);

      await tester.tap(find.text('Louvor').first);
      await tester.pumpAndSettle();
      expect(find.text('Marcos Silva'), findsOneWidget);
      expect(find.text('Próxima atividade'), findsOneWidget);
    },
  );

  testWidgets('estado vazio de grupos é editorial e não monta índice', (
    tester,
  ) async {
    await _openApp(
      tester,
      overrides: [
        myGroupsProvider.overrideWith((ref) async => const <Group>[]),
      ],
    );
    await _openGroups(tester);

    expect(find.text('Você ainda não participa de grupos'), findsOneWidget);
    expect(find.text('Nos próximos dias'), findsNothing);
  });

  testWidgets('capa contextual suporta nomes, papéis e liderança longos', (
    tester,
  ) async {
    const longGroup = Group(
      id: 'gr-longo',
      name: 'Ministério de louvor e adoração intergeneracional',
      memberCount: 1234,
      role: 'Tecladista principal e arranjador convidado',
      department: 'Louvor, música e adoração congregacional',
      unitId: 'cong-esperanca',
      leaderName: 'Marcos Aureliano da Silva Santos',
      leaderRole: 'Líder do louvor e coordenador de música',
    );
    await _openApp(
      tester,
      size: const Size(360, 640),
      textScale: 1.3,
      overrides: [
        myGroupsProvider.overrideWith((ref) async => const [longGroup]),
      ],
    );
    await _openGroups(tester);

    expect(find.text('Meus grupos'), findsOneWidget);
    expect(find.textContaining('Ministério de louvor'), findsOneWidget);
  });
}

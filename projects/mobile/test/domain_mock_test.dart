import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:koinonia_mobile/src/mock/mock_data.dart';
import 'package:koinonia_mobile/src/mock/repositories.dart';

void main() {
  setUp(resetMockScaleFixtures);
  test('estrutura fictícia representa Sede do Ministério, Sede Setorial, igrejas e ponto de pregação', () {
    expect(
      mockUnits.map((u) => u.type),
      containsAll([
        'Sede do Ministério',
        'Sede Setorial',
        'Igreja',
        'Ponto de Pregação',
      ]),
    );
    expect(mockUnitById('cong-esperanca').parentId, 'setor-norte');
    expect(mockUnitById('setor-norte').parentId, 'sede');
  });

  test(
    'personas são presets com concessões por papel, unidade e departamento',
    () {
      final container = ProviderContainer();
      addTearDown(container.dispose);
      container.read(sessionProvider.notifier).switchPersona(Persona.multirole);
      final session = container.read(sessionProvider);
      expect(session.activeConcessions.length, greaterThanOrEqualTo(3));
      expect(
        session.activeConcessions.any(
          (c) =>
              c.role == 'Regente' &&
              c.unitId == 'setor-norte' &&
              c.department == 'Louvor',
        ),
        isTrue,
      );
    },
  );

  test('agenda pública contém apenas itens de audiência pública', () async {
    final container = ProviderContainer();
    addTearDown(container.dispose);
    final items = await container.read(publicAgendaProvider.future);
    expect(items, isNotEmpty);
    expect(
      items.every((item) => item.audience == InstitutionalAudience.publica),
      isTrue,
    );
    expect(
      items.any((item) => item.id == 'ag-003'),
      isFalse,
      reason: 'ensaio restrito ao grupo não pode vazar',
    );
    expect(
      items.any((item) => item.id == 'ag-007'),
      isFalse,
      reason: 'mutirão da unidade não é público',
    );
  });

  test('agenda do membro aplica recorte de grupo e unidade', () async {
    final container = ProviderContainer();
    addTearDown(container.dispose);
    final items = await container.read(agendaProvider.future);
    expect(
      items.any((item) => item.id == 'ag-003'),
      isTrue,
      reason: 'Ana participa do louvor local',
    );
    expect(
      items.any((item) => item.id == 'ag-004'),
      isFalse,
      reason: 'ensaio regional exige participação/concessão no escopo setorial',
    );
    expect(
      items.any((item) => item.id == 'ag-009'),
      isTrue,
      reason: 'evento da Sede Setorial alcança a subárvore mesmo cancelado',
    );
  });

  test('resposta de escala é idempotente e versionada; alteração do líder produz conflito', () async {
    final repository = MockScalesRepository();
    final first = mockScales.firstWhere((item) => item.id == 'sc-001');
    final accepted = await repository.respond(
      assignmentId: first.id,
      response: ScaleResponse.confirmada,
      expectedVersion: first.version,
    );
    expect(accepted, ScaleResponseResult.accepted);
    final stored = mockScales.firstWhere((item) => item.id == 'sc-001');
    expect(stored.response, ScaleResponse.confirmada);
    expect(stored.version, first.version + 1);

    final repeated = await repository.respond(
      assignmentId: first.id,
      response: ScaleResponse.confirmada,
      expectedVersion: stored.version,
    );
    expect(repeated, ScaleResponseResult.accepted);

    final changedResponse = await repository.respond(
      assignmentId: first.id,
      response: ScaleResponse.recusada,
      expectedVersion: stored.version,
    );
    expect(changedResponse, ScaleResponseResult.conflict);

    final changed = mockScales.firstWhere((item) => item.id == 'sc-002');
    final conflict = await repository.respond(
      assignmentId: changed.id,
      response: ScaleResponse.confirmada,
      expectedVersion: changed.version,
    );
    expect(conflict, ScaleResponseResult.conflict);
  });

  test('escala cancelada é terminal e não aceita resposta', () async {
    final index = mockScales.indexWhere((item) => item.id == 'sc-003');
    mockScales[index] = mockScales[index].copyWith(
      scaleStatus: ScaleStatus.cancelada,
    );
    final assignment = mockScales[index];
    final result = await MockScalesRepository().respond(
      assignmentId: assignment.id,
      response: ScaleResponse.confirmada,
      expectedVersion: assignment.version,
    );
    expect(result, ScaleResponseResult.cancelled);
  });
}

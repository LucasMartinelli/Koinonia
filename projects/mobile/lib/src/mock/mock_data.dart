import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Perfis exploráveis no protótipo. O perfil é a combinação papel+escopo —
/// no mock, basta trocar a persona para percorrer cada jornada.
enum Persona { visitor, member, leader, pastor }

/// Sessão mockada — nunca autentica de verdade.
final class MockSession {
  const MockSession({required this.persona, required this.displayName});

  final Persona persona;
  final String displayName;

  bool get isMember => persona != Persona.visitor;
}

class SessionNotifier extends Notifier<MockSession> {
  @override
  MockSession build() => const MockSession(persona: Persona.member, displayName: 'Ana Ribeiro');

  void switchPersona(Persona persona) {
    state = MockSession(
      persona: persona,
      displayName: switch (persona) {
        Persona.visitor => 'Visitante',
        Persona.member => 'Ana Ribeiro',
        Persona.leader => 'Marcos Silva',
        Persona.pastor => 'Pr. Elias Campos',
      },
    );
  }
}

final sessionProvider = NotifierProvider<SessionNotifier, MockSession>(SessionNotifier.new);

/// Evento de agenda — culto, evento ou ensaio.
final class AgendaItem {
  const AgendaItem({
    required this.id,
    required this.title,
    required this.start,
    required this.kind,
    this.location,
  });

  final String id;
  final String title;
  final DateTime start;
  final String kind; // 'culto' | 'evento' | 'ensaio'
  final String? location;
}

/// Escala de serviço do membro — o coração do fluxo F10.
final class ScaleAssignment {
  const ScaleAssignment({
    required this.id,
    required this.serviceTitle,
    required this.start,
    required this.callTime,
    required this.role,
    required this.ministry,
    this.confirmed = false,
    this.changedByLeader = false,
  });

  final String id;
  final String serviceTitle;
  final DateTime start;
  final DateTime callTime;
  final String role;
  final String ministry;
  final bool confirmed;

  /// Quando o líder alterou a escala depois da publicação — exige reconfirmação.
  final bool changedByLeader;

  ScaleAssignment copyWith({bool? confirmed, bool? changedByLeader}) => ScaleAssignment(
        id: id,
        serviceTitle: serviceTitle,
        start: start,
        callTime: callTime,
        role: role,
        ministry: ministry,
        confirmed: confirmed ?? this.confirmed,
        changedByLeader: changedByLeader ?? this.changedByLeader,
      );
}

final class Group {
  const Group({required this.id, required this.name, required this.memberCount, this.role});
  final String id;
  final String name;
  final int memberCount;
  final String? role;
}

final class Notice {
  const Notice({required this.id, required this.title, required this.body, required this.publishedAt});
  final String id;
  final String title;
  final String body;
  final DateTime publishedAt;
}

DateTime _at(int day, int hour, [int minute = 0]) {
  final now = DateTime.now();
  return DateTime(now.year, now.month, now.day + day, hour, minute);
}

/// Fixtures com IDs estáveis — dados fictícios do protótipo.
final mockAgenda = <AgendaItem>[
  AgendaItem(id: 'ag-001', title: 'Culto de celebração', start: _at(2, 18, 30), kind: 'culto', location: 'Templo central'),
  AgendaItem(id: 'ag-002', title: 'Culto de ensino', start: _at(4, 19, 30), kind: 'culto', location: 'Templo central'),
  AgendaItem(id: 'ag-003', title: 'Ensaio do louvor', start: _at(1, 20), kind: 'ensaio', location: 'Salão de música'),
  AgendaItem(id: 'ag-004', title: 'Ensaio do louvor', start: _at(8, 20), kind: 'ensaio', location: 'Salão de música'),
  AgendaItem(id: 'ag-005', title: 'Santa Ceia', start: _at(9, 18, 30), kind: 'culto', location: 'Templo central'),
  AgendaItem(id: 'ag-006', title: 'Café com pastores — novos membros', start: _at(5, 9), kind: 'evento', location: 'Salão de convenções'),
  AgendaItem(id: 'ag-007', title: 'Mutirão de limpeza', start: _at(6, 8), kind: 'evento', location: 'Templo central'),
  AgendaItem(id: 'ag-008', title: 'Culto de celebração', start: _at(9, 18, 30), kind: 'culto', location: 'Templo central'),
];

final mockScales = <ScaleAssignment>[
  ScaleAssignment(
    id: 'sc-001',
    serviceTitle: 'Culto de celebração',
    start: _at(2, 18, 30),
    callTime: _at(2, 17, 30),
    role: 'Teclado',
    ministry: 'Louvor',
  ),
  ScaleAssignment(
    id: 'sc-002',
    serviceTitle: 'Santa Ceia',
    start: _at(9, 18, 30),
    callTime: _at(9, 17, 30),
    role: 'Teclado',
    ministry: 'Louvor',
    changedByLeader: true,
  ),
  ScaleAssignment(
    id: 'sc-003',
    serviceTitle: 'Culto de ensino',
    start: _at(11, 19, 30),
    callTime: _at(11, 19),
    role: 'Apoio de palco',
    ministry: 'Louvor',
    confirmed: true,
  ),
];

final mockGroups = <Group>[
  const Group(id: 'gr-001', name: 'Louvor', memberCount: 24, role: 'Tecladista'),
  const Group(id: 'gr-002', name: 'Jovens', memberCount: 58),
  const Group(id: 'gr-003', name: 'Intercessão', memberCount: 12),
];

final mockNotices = <Notice>[
  Notice(
    id: 'nt-001',
    title: 'Ensaio extraordinário',
    body: 'Haverá ensaio na quinta-feira às 20h no templo central, em preparação para a Santa Ceia.',
    publishedAt: _at(-1, 10),
  ),
  Notice(
    id: 'nt-002',
    title: 'Inscrições do retiro de jovens',
    body: 'As inscrições para o retiro de julho abrem no domingo. Vagas limitadas.',
    publishedAt: _at(-2, 15),
  ),
  Notice(
    id: 'nt-003',
    title: 'Mutirão de limpeza',
    body: 'Sábado às 8h, mutirão de limpeza do templo. Traga sua disposição!',
    publishedAt: _at(-3, 9),
  ),
];

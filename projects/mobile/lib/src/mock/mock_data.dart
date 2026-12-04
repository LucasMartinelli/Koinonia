import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Perfis exploráveis no protótipo. Eles são apenas presets de demonstração:
/// a autoridade real vem das concessões abaixo — papel + unidade + departamento
/// + vigência — nunca do rótulo da persona isoladamente.
enum Persona { visitor, member, leader, pastor, multirole }

/// Resposta do membro a uma atribuição, alinhada ao contrato `/me/escalas`.
enum ScaleResponse { pendente, confirmada, recusada }

/// Situação da escala publicada, alinhada ao backend.
enum ScaleStatus { rascunho, publicada, cancelada }

/// Audiência institucional de publicações. O nome já evita a ilusão de que
/// “público” e “visível para a igreja local” sejam a mesma coisa.
enum InstitutionalAudience { publica, grupo, unidade, subarvore, organizacao }

/// Unidade eclesiástica fictícia. O tipo é texto configurável de propósito:
/// setor, Sede Setorial, Igreja e ponto de pregação variam por ministério.
final class ChurchUnit {
  const ChurchUnit({
    required this.id,
    required this.name,
    required this.type,
    required this.city,
    required this.state,
    this.parentId,
    this.neighborhood,
    this.responsible,
  });

  final String id;
  final String name;
  final String type;
  final String? parentId;
  final String? neighborhood;
  final String city;
  final String state;
  final String? responsible;
}

const mockUnits = <ChurchUnit>[
  ChurchUnit(
    id: 'sede',
    name: 'Sede do Ministério',
    type: 'Sede do Ministério',
    city: 'São Paulo',
    state: 'SP',
    responsible: 'Pr. presidente fictício',
  ),
  ChurchUnit(
    id: 'setor-norte',
    name: 'Sede Setorial Norte',
    type: 'Sede Setorial',
    parentId: 'sede',
    neighborhood: 'Santana',
    city: 'São Paulo',
    state: 'SP',
    responsible: 'Pr. setorial fictício',
  ),
  ChurchUnit(
    id: 'cong-esperanca',
    name: 'Igreja Esperança',
    type: 'Igreja',
    parentId: 'setor-norte',
    neighborhood: 'Vila Maria',
    city: 'São Paulo',
    state: 'SP',
    responsible: 'Pb. dirigente fictício',
  ),
  ChurchUnit(
    id: 'cong-horebe',
    name: 'Igreja Monte Horebe',
    type: 'Igreja',
    parentId: 'setor-norte',
    neighborhood: 'Tucuruvi',
    city: 'São Paulo',
    state: 'SP',
    responsible: 'Pb. local fictício',
  ),
  ChurchUnit(
    id: 'ponto-alvorada',
    name: 'Ponto de Pregação Alvorada',
    type: 'Ponto de Pregação',
    parentId: 'cong-esperanca',
    neighborhood: 'Jardim Alvorada',
    city: 'São Paulo',
    state: 'SP',
  ),
];

ChurchUnit mockUnitById(String id) => mockUnits.firstWhere(
  (unit) => unit.id == id,
  orElse: () => mockUnits.first,
);

String mockUnitName(String id) => mockUnitById(id).name;

/// Concessão de trabalho/acesso. No produto real isto vem de `/me/capabilities`;
/// no mock ela já deixa explícito o que a persona pode representar.
final class Concession {
  const Concession({
    required this.role,
    required this.unitId,
    this.department,
    this.validFrom,
    this.validUntil,
  });

  final String role;
  final String unitId;
  final String? department;
  final DateTime? validFrom;
  final DateTime? validUntil;

  bool get active {
    final now = DateTime.now();
    final afterStart = validFrom == null || !now.isBefore(validFrom!);
    final beforeEnd = validUntil == null || !now.isAfter(validUntil!);
    return afterStart && beforeEnd;
  }
}

/// Sessão mockada — nunca autentica de verdade.
final class MockSession {
  const MockSession({
    required this.persona,
    required this.displayName,
    required this.primaryUnitId,
    this.concessions = const [],
  });

  final Persona persona;
  final String displayName;
  final String primaryUnitId;
  final List<Concession> concessions;

  bool get isMember => persona != Persona.visitor;
  ChurchUnit get primaryUnit => mockUnitById(primaryUnitId);
  List<Concession> get activeConcessions =>
      concessions.where((item) => item.active).toList(growable: false);

  MockSession copyWith({String? primaryUnitId}) => MockSession(
    persona: persona,
    displayName: displayName,
    primaryUnitId: primaryUnitId ?? this.primaryUnitId,
    concessions: concessions,
  );
}

class SessionNotifier extends Notifier<MockSession> {
  @override
  MockSession build() => _sessionFor(Persona.member);

  void switchPersona(Persona persona) {
    state = _sessionFor(persona);
  }

  void switchUnit(String unitId) {
    final allowed = state.activeConcessions.any(
      (item) => item.unitId == unitId,
    );
    if (allowed) {
      state = state.copyWith(primaryUnitId: unitId);
    }
  }
}

MockSession _sessionFor(Persona persona) {
  return switch (persona) {
    Persona.visitor => const MockSession(
      persona: Persona.visitor,
      displayName: 'Visitante',
      primaryUnitId: 'sede',
    ),
    Persona.member => MockSession(
      persona: persona,
      displayName: 'Ana Ribeiro',
      primaryUnitId: 'cong-esperanca',
      concessions: const [
        Concession(role: 'Membro', unitId: 'cong-esperanca'),
        Concession(
          role: 'Participante',
          unitId: 'cong-esperanca',
          department: 'Louvor',
        ),
      ],
    ),
    Persona.leader => MockSession(
      persona: persona,
      displayName: 'Marcos Silva',
      primaryUnitId: 'cong-esperanca',
      concessions: const [
        Concession(role: 'Membro', unitId: 'cong-esperanca'),
        Concession(
          role: 'Líder',
          unitId: 'cong-esperanca',
          department: 'Louvor',
        ),
      ],
    ),
    Persona.pastor => MockSession(
      persona: persona,
      displayName: 'Pr. Elias Campos',
      primaryUnitId: 'cong-esperanca',
      concessions: const [
        Concession(role: 'Pastor dirigente', unitId: 'cong-esperanca'),
        Concession(
          role: 'Coordenador setorial de ensino',
          unitId: 'setor-norte',
          department: 'Ensino',
        ),
      ],
    ),
    Persona.multirole => MockSession(
      persona: persona,
      displayName: 'Rute Nogueira',
      primaryUnitId: 'cong-horebe',
      concessions: const [
        Concession(role: 'Membro', unitId: 'cong-horebe'),
        Concession(role: 'Secretaria local', unitId: 'cong-horebe'),
        Concession(
          role: 'Regente',
          unitId: 'setor-norte',
          department: 'Louvor',
        ),
      ],
    ),
  };
}

final sessionProvider = NotifierProvider<SessionNotifier, MockSession>(
  SessionNotifier.new,
);

/// Evento de agenda — culto, evento ou ensaio — já com origem, destino e
/// audiência. A UI pode continuar simples, mas a costura de dados não esconde
/// mais a estrutura institucional.
final class AgendaItem {
  const AgendaItem({
    required this.id,
    required this.title,
    required this.start,
    required this.kind,
    this.end,
    this.location,
    this.locationUnitId,
    this.organizerUnitId = 'sede',
    this.audience = InstitutionalAudience.publica,
    this.groupId,
    this.cancelled = false,
    this.recurrence,
    this.address,
    this.description,
    this.program = const [],
  });

  final String id;
  final String title;
  final DateTime start;
  final DateTime? end;
  final String kind; // 'culto' | 'evento' | 'ensaio'
  final String? location;
  final String? locationUnitId;
  final String organizerUnitId;
  final InstitutionalAudience audience;
  final String? groupId;
  final bool cancelled;
  final String? recurrence;
  final String? address;

  /// Apresentação editorial do evento — o que é, para quem é, como participar.
  final String? description;

  /// Sequência de momentos com horário — alimenta a timeline do detalhe.
  final List<ProgramEntry> program;

  bool get isPublic => audience == InstitutionalAudience.publica;
  String get organizerUnitName => mockUnitName(organizerUnitId);
  String get unitLabel => mockUnitName(locationUnitId ?? organizerUnitId);
}

/// Momento de uma programação — horário e o que acontece.
final class ProgramEntry {
  const ProgramEntry({required this.time, required this.title});
  final String time;
  final String title;
}

/// Atribuição individual dentro de uma escala — o coração do fluxo F10.
/// Os nomes acompanham o contrato para que a troca mock→API não reinvente o
/// modelo: atribuição e escala são coisas diferentes; resposta e versão vêm do servidor.
final class ScaleAssignment {
  const ScaleAssignment({
    required this.id,
    required this.scaleId,
    required this.serviceTitle,
    required this.start,
    required this.end,
    required this.callTime,
    required this.role,
    required this.groupId,
    required this.groupName,
    required this.unitId,
    this.response = ScaleResponse.pendente,
    this.version = 1,
    this.scaleStatus = ScaleStatus.publicada,
    this.changedByLeader = false,
  });

  final String id;
  final String scaleId;
  final String serviceTitle;
  final DateTime start;
  final DateTime end;
  final DateTime callTime;
  final String role;
  final String groupId;
  final String groupName;
  final String unitId;
  final ScaleResponse response;
  final int version;
  final ScaleStatus scaleStatus;

  /// Quando o líder alterou a escala depois da publicação — exige reconfirmação.
  final bool changedByLeader;

  /// Compatibilidade com a primeira versão visual do protótipo.
  String get ministry => groupName;
  bool get confirmed => response == ScaleResponse.confirmada;
  String get unitName => mockUnitName(unitId);

  ScaleAssignment copyWith({
    ScaleResponse? response,
    int? version,
    ScaleStatus? scaleStatus,
    bool? changedByLeader,
    DateTime? start,
    DateTime? end,
    DateTime? callTime,
  }) => ScaleAssignment(
    id: id,
    scaleId: scaleId,
    serviceTitle: serviceTitle,
    start: start ?? this.start,
    end: end ?? this.end,
    callTime: callTime ?? this.callTime,
    role: role,
    groupId: groupId,
    groupName: groupName,
    unitId: unitId,
    response: response ?? this.response,
    version: version ?? this.version,
    scaleStatus: scaleStatus ?? this.scaleStatus,
    changedByLeader: changedByLeader ?? this.changedByLeader,
  );
}

final class Group {
  const Group({
    required this.id,
    required this.name,
    required this.memberCount,
    this.role,
    this.department = 'Departamento não informado',
    this.unitId = 'sede',
    this.leaderName,
    this.coordinationScope = 'local',
    this.nextActivity,
    this.leaderRole,
    this.coverImagePath,
  });

  final String id;
  final String name;
  final int memberCount;
  final String? role;
  final String department;
  final String unitId;
  final String? leaderName;
  final String coordinationScope;
  final String? nextActivity;

  /// Papel público autorizado da liderança, quando disponível. No protótipo
  /// ele contextualiza o nome exibido; no produto real passa pelas mesmas
  /// regras de privacidade da identificação de pessoas.
  final String? leaderRole;

  /// Fotografia/capa autorizada do grupo. Nula, a interface usa a composição
  /// gráfica ministerial — nunca uma letra inicial como identidade principal.
  final String? coverImagePath;

  String get unitName => mockUnitName(unitId);
}

final class Notice {
  const Notice({
    required this.id,
    required this.title,
    required this.body,
    required this.publishedAt,
    this.unitId = 'sede',
    this.audience = InstitutionalAudience.unidade,
    this.validUntil,
    this.requiresAcknowledgement = false,
    this.revoked = false,
    this.acknowledged = false,
  });

  final String id;
  final String title;
  final String body;
  final DateTime publishedAt;
  final String unitId;
  final InstitutionalAudience audience;
  final DateTime? validUntil;
  final bool requiresAcknowledgement;
  final bool revoked;
  final bool acknowledged;

  String get unitName => mockUnitName(unitId);

  Notice copyWith({bool? acknowledged, bool? revoked}) => Notice(
    id: id,
    title: title,
    body: body,
    publishedAt: publishedAt,
    unitId: unitId,
    audience: audience,
    validUntil: validUntil,
    requiresAcknowledgement: requiresAcknowledgement,
    revoked: revoked ?? this.revoked,
    acknowledged: acknowledged ?? this.acknowledged,
  );
}

/// Solicitação de secretaria visível ao membro. Ainda não é um fluxo completo;
/// serve para a superfície mobile reconhecer a coexistência com o ADBELEMSP.
final class SecretarialRequest {
  const SecretarialRequest({
    required this.id,
    required this.type,
    required this.status,
    required this.openedAt,
    required this.unitId,
  });

  final String id;
  final String type;
  final String status;
  final DateTime openedAt;
  final String unitId;

  String get unitName => mockUnitName(unitId);
}

DateTime _at(int day, int hour, [int minute = 0]) {
  final now = DateTime.now();
  return DateTime(now.year, now.month, now.day + day, hour, minute);
}

/// Fixtures com IDs estáveis — dados fictícios do protótipo.
final mockAgenda = <AgendaItem>[
  AgendaItem(
    id: 'ag-001',
    title: 'Culto de celebração',
    start: _at(2, 18, 30),
    end: _at(2, 20, 30),
    kind: 'culto',
    location: 'Igreja Esperança',
    locationUnitId: 'cong-esperanca',
    organizerUnitId: 'cong-esperanca',
    recurrence: 'domingo',
    address: 'Rua fictícia, 100 — Vila Maria',
    description: 'O encontro principal da semana: louvor, palavra e comunhão com toda a igreja. Chegue alguns minutos antes para encontrar seu lugar com tranquilidade — as portas abrem às 18h.',
    program: const [
      ProgramEntry(time: '18h00', title: 'Portas abertas e recepção'),
      ProgramEntry(time: '18h30', title: 'Louvor e adoração'),
      ProgramEntry(time: '19h15', title: 'Palavra'),
      ProgramEntry(time: '20h10', title: 'Oração e encerramento'),
    ],
  ),
  AgendaItem(
    id: 'ag-002',
    title: 'Culto de ensino',
    start: _at(4, 19, 30),
    end: _at(4, 21),
    kind: 'culto',
    location: 'Igreja Esperança',
    locationUnitId: 'cong-esperanca',
    organizerUnitId: 'cong-esperanca',
    recurrence: 'terça-feira',
    description: 'Estudo bíblico sistemático com tempo para perguntas. Traga sua Bíblia e um caderno — o encontro é pensado para quem quer aprofundar a fé no cotidiano.',
    program: const [
      ProgramEntry(time: '19h30', title: 'Abertura e louvor'),
      ProgramEntry(time: '19h50', title: 'Estudo bíblico'),
      ProgramEntry(time: '20h40', title: 'Perguntas e oração final'),
    ],
  ),
  AgendaItem(
    id: 'ag-003',
    title: 'Ensaio do louvor',
    start: _at(1, 20),
    end: _at(1, 21, 30),
    kind: 'ensaio',
    location: 'Salão de música',
    locationUnitId: 'cong-esperanca',
    organizerUnitId: 'cong-esperanca',
    audience: InstitutionalAudience.grupo,
    groupId: 'gr-001',
  ),
  AgendaItem(
    id: 'ag-004',
    title: 'Ensaio regional de louvor',
    start: _at(8, 16),
    end: _at(8, 18),
    kind: 'ensaio',
    location: 'Sede Setorial Norte',
    locationUnitId: 'setor-norte',
    organizerUnitId: 'setor-norte',
    audience: InstitutionalAudience.grupo,
    groupId: 'gr-004',
  ),
  AgendaItem(
    id: 'ag-005',
    title: 'Santa Ceia',
    start: _at(9, 18, 30),
    end: _at(9, 20, 30),
    kind: 'culto',
    location: 'Igreja Esperança',
    locationUnitId: 'cong-esperanca',
    organizerUnitId: 'cong-esperanca',
    description: 'Celebração da ceia do Senhor em comunhão. Um momento de memória, gratidão e renovação — participe com reverência e examine seu coração.',
    program: const [
      ProgramEntry(time: '18h30', title: 'Louvor da igreja'),
      ProgramEntry(time: '19h10', title: 'Meditação e consagração'),
      ProgramEntry(time: '19h40', title: 'Distribuição dos elementos'),
      ProgramEntry(time: '20h20', title: 'Oração de gratidão'),
    ],
  ),
  AgendaItem(
    id: 'ag-006',
    title: 'Café com pastores — novos membros',
    start: _at(5, 9),
    end: _at(5, 11),
    kind: 'evento',
    location: 'Salão de convenções',
    locationUnitId: 'sede',
    organizerUnitId: 'sede',
    audience: InstitutionalAudience.organizacao,
    description: 'Um café da manhã descontraído para quem chegou recentemente: conheça os pastores, ouça a história da igreja e descubra como se envolver.',
  ),
  AgendaItem(
    id: 'ag-007',
    title: 'Mutirão de limpeza',
    start: _at(6, 8),
    end: _at(6, 11),
    kind: 'evento',
    location: 'Igreja Esperança',
    locationUnitId: 'cong-esperanca',
    organizerUnitId: 'cong-esperanca',
    audience: InstitutionalAudience.unidade,
  ),
  AgendaItem(
    id: 'ag-008',
    title: 'Culto da família',
    start: _at(9, 18),
    end: _at(9, 20),
    kind: 'culto',
    location: 'Igreja Monte Horebe',
    locationUnitId: 'cong-horebe',
    organizerUnitId: 'cong-horebe',
  ),
  AgendaItem(
    id: 'ag-009',
    title: 'Vigília do setor',
    start: _at(12, 22),
    end: _at(13, 2),
    kind: 'evento',
    location: 'Sede Setorial Norte',
    locationUnitId: 'setor-norte',
    organizerUnitId: 'setor-norte',
    audience: InstitutionalAudience.subarvore,
    cancelled: true,
  ),
];

final mockScales = <ScaleAssignment>[
  ScaleAssignment(
    id: 'sc-001',
    scaleId: 'es-101',
    serviceTitle: 'Culto de celebração',
    start: _at(2, 18, 30),
    end: _at(2, 20, 30),
    callTime: _at(2, 17, 30),
    role: 'Teclado',
    groupId: 'gr-001',
    groupName: 'Louvor',
    unitId: 'cong-esperanca',
  ),
  ScaleAssignment(
    id: 'sc-002',
    scaleId: 'es-102',
    serviceTitle: 'Santa Ceia',
    start: _at(9, 18, 30),
    end: _at(9, 20, 30),
    callTime: _at(9, 17, 30),
    role: 'Teclado',
    groupId: 'gr-001',
    groupName: 'Louvor',
    unitId: 'cong-esperanca',
    version: 2,
    changedByLeader: true,
  ),
  ScaleAssignment(
    id: 'sc-003',
    scaleId: 'es-103',
    serviceTitle: 'Culto de ensino',
    start: _at(11, 19, 30),
    end: _at(11, 21),
    callTime: _at(11, 19),
    role: 'Apoio de palco',
    groupId: 'gr-001',
    groupName: 'Louvor',
    unitId: 'cong-esperanca',
    response: ScaleResponse.confirmada,
    version: 1,
  ),
];

/// Objetos imutáveis da carga inicial. Testes e resets de demonstração usam
/// este snapshot porque o repositório mock substitui itens da lista ao simular respostas.
final initialMockScales = List<ScaleAssignment>.unmodifiable(mockScales);

void resetMockScaleFixtures() {
  for (var index = 0; index < mockScales.length; index++) {
    final item = mockScales[index];
    mockScales[index] = switch (item.id) {
      'sc-001' => item.copyWith(
        response: ScaleResponse.pendente,
        version: 1,
        changedByLeader: false,
      ),
      'sc-002' => item.copyWith(
        response: ScaleResponse.pendente,
        version: 2,
        changedByLeader: true,
      ),
      'sc-003' => item.copyWith(
        response: ScaleResponse.confirmada,
        version: 1,
        changedByLeader: false,
      ),
      _ => item,
    };
  }
}

final mockGroups = <Group>[
  const Group(
    id: 'gr-001',
    name: 'Louvor',
    memberCount: 24,
    role: 'Tecladista',
    department: 'Louvor e música',
    unitId: 'cong-esperanca',
    leaderName: 'Marcos Silva',
    leaderRole: 'Líder do louvor',
    coverImagePath: 'assets/images/church-hero.jpg',
    nextActivity: 'Ensaio quinta às 20h',
  ),
  const Group(
    id: 'gr-002',
    name: 'Jovens',
    memberCount: 58,
    department: 'Juventude',
    unitId: 'cong-esperanca',
    leaderName: 'Líder fictício',
    leaderRole: 'Líder de jovens',
    nextActivity: 'Culto jovem no sábado',
  ),
  const Group(
    id: 'gr-003',
    name: 'Intercessão',
    memberCount: 12,
    department: 'Intercessão',
    unitId: 'cong-esperanca',
    leaderName: 'Coordenadora fictícia',
    leaderRole: 'Coordenadora de intercessão',
    nextActivity: 'Reunião de oração terça',
  ),
  const Group(
    id: 'gr-004',
    name: 'Louvor regional',
    memberCount: 31,
    role: 'Apoio',
    department: 'Louvor e música',
    unitId: 'setor-norte',
    leaderName: 'Regente setorial fictício',
    leaderRole: 'Regente setorial',
    coordinationScope: 'setorial',
    nextActivity: 'Ensaio regional sábado às 16h',
  ),
];

final mockNotices = <Notice>[
  Notice(
    id: 'nt-001',
    title: 'Ensaio extraordinário',
    body: 'Haverá ensaio na quinta-feira às 20h na Igreja Esperança, em preparação para a Santa Ceia.',
    publishedAt: _at(-1, 10),
    unitId: 'cong-esperanca',
    audience: InstitutionalAudience.grupo,
    validUntil: _at(3, 23),
    requiresAcknowledgement: true,
  ),
  Notice(
    id: 'nt-002',
    title: 'Inscrições do retiro de jovens',
    body: 'As inscrições para o retiro de julho abrem no domingo. Vagas limitadas.',
    publishedAt: _at(-2, 15),
    unitId: 'setor-norte',
    audience: InstitutionalAudience.subarvore,
    validUntil: _at(12, 23),
  ),
  Notice(
    id: 'nt-003',
    title: 'Mutirão de limpeza',
    body: 'Sábado às 8h, mutirão de limpeza da Igreja Esperança. Traga sua disposição!',
    publishedAt: _at(-3, 9),
    unitId: 'cong-esperanca',
    audience: InstitutionalAudience.unidade,
    validUntil: _at(6, 12),
  ),
];

final mockSecretarialRequests = <SecretarialRequest>[
  SecretarialRequest(
    id: 'sol-001',
    type: 'Carta de recomendação',
    status: 'Em análise na secretaria',
    openedAt: _at(-4, 11),
    unitId: 'cong-esperanca',
  ),
  SecretarialRequest(
    id: 'sol-002',
    type: 'Atualização cadastral',
    status: 'Aguardando conferência',
    openedAt: _at(-8, 16),
    unitId: 'cong-esperanca',
  ),
];

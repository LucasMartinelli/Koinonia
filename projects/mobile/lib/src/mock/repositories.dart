import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'mock_data.dart';

/// Falhas tipadas do contrato de dados. A UI usa o tipo para diferenciar a
/// copy e a recuperação — nunca descarta o erro original sem classificá-lo.
sealed class AppFailure implements Exception {
  const AppFailure();
}

/// O dispositivo não alcançou o servidor: orientar o usuário a checar a rede.
final class OfflineFailure extends AppFailure {
  const OfflineFailure();
}

/// O servidor respondeu com erro ou a requisição não completou por outra causa.
final class ServerFailure extends AppFailure {
  const ServerFailure();
}

/// Interruptor de demonstração: simula o dispositivo sem conexão. As
/// leituras e escritas mockadas passam a lançar [OfflineFailure], tornando
/// todos os estados de erro alcançáveis e testáveis no protótipo.
final simulateOfflineProvider = NotifierProvider<_SimulateOffline, bool>(
  _SimulateOffline.new,
);

class _SimulateOffline extends Notifier<bool> {
  @override
  bool build() => false;
  void toggle() => state = !state;
}

/// Contratos de leitura/escrita do protótipo. Quando houver backend real, estas
/// interfaces viram a fronteira — a UI nunca fala com fixtures diretamente.
abstract interface class AgendaRepository {
  Future<List<AgendaItem>> upcoming({bool publicOnly = false});
}

enum ScaleResponseResult { accepted, conflict, accessDenied, cancelled }

abstract interface class ScalesRepository {
  Future<List<ScaleAssignment>> mine();
  Future<ScaleResponseResult> respond({
    required String assignmentId,
    required ScaleResponse response,
    required int expectedVersion,
  });
  Future<void> refreshAssignment(String assignmentId);
}

abstract interface class GroupsRepository {
  Future<List<Group>> mine();
}

abstract interface class NoticesRepository {
  Future<List<Notice>> latest();
  Future<void> acknowledge(String noticeId);
}

abstract interface class SecretarialRepository {
  Future<List<SecretarialRequest>> mine();
}

/// Implementações mockadas com latência artificial para exercitar skeletons.
class MockAgendaRepository implements AgendaRepository {
  MockAgendaRepository([this._ref]);

  final Ref? _ref;
  bool get _offline => _ref?.read(simulateOfflineProvider) ?? false;

  @override
  Future<List<AgendaItem>> upcoming({bool publicOnly = false}) async {
    if (_offline) throw const OfflineFailure();
    await Future<void>.delayed(const Duration(milliseconds: 500));
    final items = publicOnly
        ? mockAgenda.where((item) => item.isPublic).toList()
        : List.of(mockAgenda);
    return items..sort((a, b) => a.start.compareTo(b.start));
  }
}

class MockScalesRepository implements ScalesRepository {
  MockScalesRepository([this._ref]);

  final Ref? _ref;
  bool get _offline => _ref?.read(simulateOfflineProvider) ?? false;

  @override
  Future<List<ScaleAssignment>> mine() async {
    if (_offline) throw const OfflineFailure();
    await Future<void>.delayed(const Duration(milliseconds: 600));
    return List.of(mockScales)..sort((a, b) => a.start.compareTo(b.start));
  }

  @override
  Future<ScaleResponseResult> respond({
    required String assignmentId,
    required ScaleResponse response,
    required int expectedVersion,
  }) async {
    if (_offline) throw const OfflineFailure();
    await Future<void>.delayed(const Duration(milliseconds: 1200));
    final index = mockScales.indexWhere((item) => item.id == assignmentId);
    if (index < 0) return ScaleResponseResult.accessDenied;
    final current = mockScales[index];
    if (current.scaleStatus == ScaleStatus.cancelada) {
      return ScaleResponseResult.cancelled;
    }
    if (current.version != expectedVersion || current.changedByLeader) {
      return ScaleResponseResult.conflict;
    }
    if (current.response == response) {
      return ScaleResponseResult.accepted; // idempotente
    }
    if (current.response != ScaleResponse.pendente) {
      return ScaleResponseResult.conflict;
    }
    mockScales[index] = current.copyWith(
      response: response,
      version: current.version + 1,
      changedByLeader: false,
    );
    return ScaleResponseResult.accepted;
  }

  @override
  Future<void> refreshAssignment(String assignmentId) async {
    if (_offline) throw const OfflineFailure();
    await Future<void>.delayed(const Duration(milliseconds: 350));
    final index = mockScales.indexWhere((item) => item.id == assignmentId);
    if (index < 0) return;
    final current = mockScales[index];
    mockScales[index] = current.copyWith(changedByLeader: false);
  }
}

class MockGroupsRepository implements GroupsRepository {
  MockGroupsRepository([this._ref]);

  final Ref? _ref;
  bool get _offline => _ref?.read(simulateOfflineProvider) ?? false;

  @override
  Future<List<Group>> mine() async {
    if (_offline) throw const OfflineFailure();
    await Future<void>.delayed(const Duration(milliseconds: 400));
    return List.of(mockGroups);
  }
}

class MockNoticesRepository implements NoticesRepository {
  MockNoticesRepository([this._ref]);

  final Ref? _ref;
  bool get _offline => _ref?.read(simulateOfflineProvider) ?? false;

  @override
  Future<List<Notice>> latest() async {
    if (_offline) throw const OfflineFailure();
    await Future<void>.delayed(const Duration(milliseconds: 450));
    final now = DateTime.now();
    final visible = mockNotices.where((item) {
      final notRevoked = !item.revoked;
      final valid = item.validUntil == null || item.validUntil!.isAfter(now);
      return notRevoked && valid;
    });
    return List.of(visible)
      ..sort((a, b) => b.publishedAt.compareTo(a.publishedAt));
  }

  @override
  Future<void> acknowledge(String noticeId) async {
    if (_offline) throw const OfflineFailure();
    await Future<void>.delayed(const Duration(milliseconds: 500));
    final index = mockNotices.indexWhere((item) => item.id == noticeId);
    if (index >= 0) {
      mockNotices[index] = mockNotices[index].copyWith(acknowledged: true);
    }
  }
}

class MockSecretarialRepository implements SecretarialRepository {
  MockSecretarialRepository([this._ref]);

  final Ref? _ref;
  bool get _offline => _ref?.read(simulateOfflineProvider) ?? false;

  @override
  Future<List<SecretarialRequest>> mine() async {
    if (_offline) throw const OfflineFailure();
    await Future<void>.delayed(const Duration(milliseconds: 350));
    return List.of(mockSecretarialRequests);
  }
}

/// Sem retentativa automática silenciosa: o padrão do Riverpod 3 esconderia
/// o erro por até ~25s de loading. O erro surge na hora e cada superfície
/// decide a recuperação — sempre com ação manual explícita neste protótipo.
Duration? noAutoRetry(int retryCount, Object error) => null;

final agendaRepositoryProvider = Provider<AgendaRepository>(
  (ref) => MockAgendaRepository(ref),
);
final scalesRepositoryProvider = Provider<ScalesRepository>(
  (ref) => MockScalesRepository(ref),
);
final groupsRepositoryProvider = Provider<GroupsRepository>(
  (ref) => MockGroupsRepository(ref),
);
final noticesRepositoryProvider = Provider<NoticesRepository>(
  (ref) => MockNoticesRepository(ref),
);
final secretarialRepositoryProvider = Provider<SecretarialRepository>(
  (ref) => MockSecretarialRepository(ref),
);

final agendaProvider = FutureProvider.autoDispose<List<AgendaItem>>((
  ref,
) async {
  final session = ref.watch(sessionProvider);
  final items = await ref.watch(agendaRepositoryProvider).upcoming();
  bool inUnitScope(String eventUnitId) {
    if (eventUnitId == session.primaryUnitId) return true;
    var cursor = mockUnitById(session.primaryUnitId).parentId;
    while (cursor != null) {
      if (cursor == eventUnitId) return true;
      cursor = mockUnitById(cursor).parentId;
    }
    return false;
  }

  return items
      .where((item) {
        if (item.audience == InstitutionalAudience.publica) {
          return true;
        }
        if (item.audience == InstitutionalAudience.organizacao) {
          return session.isMember;
        }
        if (item.audience == InstitutionalAudience.unidade ||
            item.audience == InstitutionalAudience.subarvore) {
          return session.isMember && inUnitScope(item.organizerUnitId);
        }
        if (item.audience == InstitutionalAudience.grupo) {
          final group = mockGroups
              .where((g) => g.id == item.groupId)
              .firstOrNull;
          if (group == null) return false;
          return session.activeConcessions.any((c) {
            final sameUnit = c.unitId == group.unitId;
            final sameDepartment =
                c.department == group.department ||
                (c.department == 'Louvor' &&
                    group.department.startsWith('Louvor'));
            return sameUnit && sameDepartment;
          });
        }
        return false;
      })
      .toList(growable: false);
  },
  retry: noAutoRetry,
);
final publicAgendaProvider = FutureProvider.autoDispose<List<AgendaItem>>(
  (ref) => ref.watch(agendaRepositoryProvider).upcoming(publicOnly: true),
  retry: noAutoRetry,
);
final myScalesProvider = FutureProvider.autoDispose<List<ScaleAssignment>>(
  (ref) => ref.watch(scalesRepositoryProvider).mine(),
  retry: noAutoRetry,
);
final myGroupsProvider = FutureProvider.autoDispose<List<Group>>(
  (ref) => ref.watch(groupsRepositoryProvider).mine(),
  retry: noAutoRetry,
);
final noticesProvider = FutureProvider.autoDispose<List<Notice>>(
  (ref) => ref.watch(noticesRepositoryProvider).latest(),
  retry: noAutoRetry,
);
final secretarialRequestsProvider =
    FutureProvider.autoDispose<List<SecretarialRequest>>(
      (ref) => ref.watch(secretarialRepositoryProvider).mine(),
      retry: noAutoRetry,
    );

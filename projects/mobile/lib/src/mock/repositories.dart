import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'mock_data.dart';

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
  @override
  Future<List<AgendaItem>> upcoming({bool publicOnly = false}) async {
    await Future<void>.delayed(const Duration(milliseconds: 500));
    final items = publicOnly
        ? mockAgenda.where((item) => item.isPublic).toList()
        : List.of(mockAgenda);
    return items..sort((a, b) => a.start.compareTo(b.start));
  }
}

class MockScalesRepository implements ScalesRepository {
  @override
  Future<List<ScaleAssignment>> mine() async {
    await Future<void>.delayed(const Duration(milliseconds: 600));
    return List.of(mockScales)..sort((a, b) => a.start.compareTo(b.start));
  }

  @override
  Future<ScaleResponseResult> respond({
    required String assignmentId,
    required ScaleResponse response,
    required int expectedVersion,
  }) async {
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
    await Future<void>.delayed(const Duration(milliseconds: 350));
    final index = mockScales.indexWhere((item) => item.id == assignmentId);
    if (index < 0) return;
    final current = mockScales[index];
    mockScales[index] = current.copyWith(changedByLeader: false);
  }
}

class MockGroupsRepository implements GroupsRepository {
  @override
  Future<List<Group>> mine() async {
    await Future<void>.delayed(const Duration(milliseconds: 400));
    return List.of(mockGroups);
  }
}

class MockNoticesRepository implements NoticesRepository {
  @override
  Future<List<Notice>> latest() async {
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
    await Future<void>.delayed(const Duration(milliseconds: 500));
    final index = mockNotices.indexWhere((item) => item.id == noticeId);
    if (index >= 0) {
      mockNotices[index] = mockNotices[index].copyWith(acknowledged: true);
    }
  }
}

class MockSecretarialRepository implements SecretarialRepository {
  @override
  Future<List<SecretarialRequest>> mine() async {
    await Future<void>.delayed(const Duration(milliseconds: 350));
    return List.of(mockSecretarialRequests);
  }
}

final agendaRepositoryProvider = Provider<AgendaRepository>(
  (ref) => MockAgendaRepository(),
);
final scalesRepositoryProvider = Provider<ScalesRepository>(
  (ref) => MockScalesRepository(),
);
final groupsRepositoryProvider = Provider<GroupsRepository>(
  (ref) => MockGroupsRepository(),
);
final noticesRepositoryProvider = Provider<NoticesRepository>(
  (ref) => MockNoticesRepository(),
);
final secretarialRepositoryProvider = Provider<SecretarialRepository>(
  (ref) => MockSecretarialRepository(),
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
});
final publicAgendaProvider = FutureProvider.autoDispose<List<AgendaItem>>(
  (ref) => ref.watch(agendaRepositoryProvider).upcoming(publicOnly: true),
);
final myScalesProvider = FutureProvider.autoDispose<List<ScaleAssignment>>(
  (ref) => ref.watch(scalesRepositoryProvider).mine(),
);
final myGroupsProvider = FutureProvider.autoDispose<List<Group>>(
  (ref) => ref.watch(groupsRepositoryProvider).mine(),
);
final noticesProvider = FutureProvider.autoDispose<List<Notice>>(
  (ref) => ref.watch(noticesRepositoryProvider).latest(),
);
final secretarialRequestsProvider =
    FutureProvider.autoDispose<List<SecretarialRequest>>(
      (ref) => ref.watch(secretarialRepositoryProvider).mine(),
    );

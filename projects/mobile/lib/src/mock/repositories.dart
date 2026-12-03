import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'mock_data.dart';

/// Contratos de leitura do protótipo. Quando houver backend real, estas
/// interfaces viram a fronteira — a UI nunca fala com fixtures diretamente.
abstract interface class AgendaRepository {
  Future<List<AgendaItem>> upcoming();
}

abstract interface class ScalesRepository {
  Future<List<ScaleAssignment>> mine();
}

abstract interface class GroupsRepository {
  Future<List<Group>> mine();
}

abstract interface class NoticesRepository {
  Future<List<Notice>> latest();
}

/// Implementações mockadas com latência artificial para exercitar skeletons.
class MockAgendaRepository implements AgendaRepository {
  @override
  Future<List<AgendaItem>> upcoming() async {
    await Future<void>.delayed(const Duration(milliseconds: 500));
    return List.of(mockAgenda)..sort((a, b) => a.start.compareTo(b.start));
  }
}

class MockScalesRepository implements ScalesRepository {
  @override
  Future<List<ScaleAssignment>> mine() async {
    await Future<void>.delayed(const Duration(milliseconds: 600));
    return List.of(mockScales)..sort((a, b) => a.start.compareTo(b.start));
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
    return List.of(mockNotices)..sort((a, b) => b.publishedAt.compareTo(a.publishedAt));
  }
}

final agendaRepositoryProvider = Provider<AgendaRepository>((ref) => MockAgendaRepository());
final scalesRepositoryProvider = Provider<ScalesRepository>((ref) => MockScalesRepository());
final groupsRepositoryProvider = Provider<GroupsRepository>((ref) => MockGroupsRepository());
final noticesRepositoryProvider = Provider<NoticesRepository>((ref) => MockNoticesRepository());

final agendaProvider = FutureProvider.autoDispose<List<AgendaItem>>(
  (ref) => ref.watch(agendaRepositoryProvider).upcoming(),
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

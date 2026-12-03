import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'mock_data.dart';
import 'repositories.dart';

/// Matriz de estados da confirmação de presença (fluxo F10 do DESIGN.md).
/// Ela separa falha antes do envio de resultado desconhecido depois do envio,
/// conflito de versão, escala alterada e indisponibilidade de acesso.
sealed class ScaleConfirmationState {
  const ScaleConfirmationState();
}

final class ScaleIdle extends ScaleConfirmationState {
  const ScaleIdle();
}

final class ScaleSending extends ScaleConfirmationState {
  const ScaleSending({required this.response});
  final ScaleResponse response;
}

final class ScaleConfirmed extends ScaleConfirmationState {
  const ScaleConfirmed();
}

final class ScaleDeclined extends ScaleConfirmationState {
  const ScaleDeclined();
}

final class ScaleConnectionError extends ScaleConfirmationState {
  const ScaleConnectionError({this.afterSend = false});
  final bool afterSend;
}

final class ScaleOutdated extends ScaleConfirmationState {
  const ScaleOutdated();
}

final class ScaleRefreshing extends ScaleConfirmationState {
  const ScaleRefreshing();
}

final class ScaleAccessDenied extends ScaleConfirmationState {
  const ScaleAccessDenied();
}

final class ScaleCancelled extends ScaleConfirmationState {
  const ScaleCancelled();
}

/// Simula a resposta remota usando o repositório, preservando versão e
/// conflito otimista como no contrato real.
class ScaleConfirmationNotifier extends Notifier<ScaleConfirmationState> {
  ScaleConfirmationNotifier(this.scaleId);

  final String scaleId;

  @override
  ScaleConfirmationState build() {
    final scale = mockScales.where((s) => s.id == scaleId).firstOrNull;
    if (scale == null) {
      return const ScaleAccessDenied();
    }
    if (scale.scaleStatus == ScaleStatus.cancelada) {
      return const ScaleCancelled();
    }
    return switch (scale.response) {
      ScaleResponse.confirmada => const ScaleConfirmed(),
      ScaleResponse.recusada => const ScaleDeclined(),
      ScaleResponse.pendente => const ScaleIdle(),
    };
  }

  Future<void> confirm({bool shouldFail = false}) =>
      _respond(ScaleResponse.confirmada, shouldFail: shouldFail);
  Future<void> decline({bool shouldFail = false}) =>
      _respond(ScaleResponse.recusada, shouldFail: shouldFail);

  Future<void> _respond(
    ScaleResponse response, {
    bool shouldFail = false,
  }) async {
    if (state is ScaleSending ||
        state is ScaleConfirmed ||
        state is ScaleDeclined) {
      return;
    }
    final scale = mockScales.firstWhere((s) => s.id == scaleId);
    state = ScaleSending(response: response);
    if (shouldFail) {
      await Future<void>.delayed(const Duration(milliseconds: 1200));
      state = const ScaleConnectionError(afterSend: true);
      return;
    }
    final result = await ref
        .read(scalesRepositoryProvider)
        .respond(
          assignmentId: scaleId,
          response: response,
          expectedVersion: scale.version,
        );
    state = switch (result) {
      ScaleResponseResult.accepted =>
        response == ScaleResponse.confirmada
            ? const ScaleConfirmed()
            : const ScaleDeclined(),
      ScaleResponseResult.conflict => const ScaleOutdated(),
      ScaleResponseResult.accessDenied => const ScaleAccessDenied(),
      ScaleResponseResult.cancelled => const ScaleCancelled(),
    };
  }

  Future<void> refreshScale() async {
    if (state is ScaleRefreshing) {
      return;
    }
    state = const ScaleRefreshing();
    await ref.read(scalesRepositoryProvider).refreshAssignment(scaleId);
    state = const ScaleIdle();
  }

  void reset() => state = const ScaleIdle();
}

final scaleConfirmationProvider =
    NotifierProvider.family<
      ScaleConfirmationNotifier,
      ScaleConfirmationState,
      String
    >(ScaleConfirmationNotifier.new);

/// Interruptor de demonstração: simular falha de conexão no próximo envio.
final simulateFailureProvider = NotifierProvider<_SimulateFailure, bool>(
  _SimulateFailure.new,
);

class _SimulateFailure extends Notifier<bool> {
  @override
  bool build() => false;
  void toggle() => state = !state;
}

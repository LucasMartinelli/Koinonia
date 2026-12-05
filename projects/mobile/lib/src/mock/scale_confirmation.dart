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
  const ScaleConnectionError({required this.response, this.afterSend = false});

  /// Intenção original do usuário. A recuperação repete exatamente esta
  /// resposta — nunca a ação oposta — e o envio é idempotente no servidor.
  final ScaleResponse response;
  final bool afterSend;
}

/// A atualização da escala em conflito falhou: o usuário pode tentar de novo
/// sem perder o contexto do conflito.
final class ScaleRefreshError extends ScaleConfirmationState {
  const ScaleRefreshError();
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
      // A simulação é de uso único: a próxima tentativa (manual ou via
      // retry) segue o caminho real — como a copy do interruptor promete.
      ref.read(simulateFailureProvider.notifier).consume();
      await Future<void>.delayed(const Duration(milliseconds: 1200));
      state = ScaleConnectionError(response: response, afterSend: true);
      return;
    }
    try {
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
    } catch (_) {
      // Exceção de rede/servidor: não sabemos se a resposta chegou — por
      // isso o estado é afterSend e a retomada exibe a copy de verificação.
      state = ScaleConnectionError(response: response, afterSend: true);
    }
  }

  Future<void> refreshScale() async {
    if (state is ScaleRefreshing) {
      return;
    }
    state = const ScaleRefreshing();
    try {
      await ref.read(scalesRepositoryProvider).refreshAssignment(scaleId);
      // A lista de escalas recarrega para o cartão exibir os horários
      // atualizados pelo líder — não basta limpar o sinalizador local.
      ref.invalidate(myScalesProvider);
      state = const ScaleIdle();
    } catch (_) {
      state = const ScaleRefreshError();
    }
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
  void consume() => state = false;
}

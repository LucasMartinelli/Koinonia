import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'mock_data.dart';

/// Matriz de estados da confirmação de presença (fluxo F10 do DESIGN.md).
///
/// - [ScaleIdle]: escala publicada, aguardando resposta do membro
/// - [ScaleSending]: envio em curso — botão exibe "Enviando…" e ignora toques
/// - [ScaleConfirmed]: presença confirmada, legível em texto primário
/// - [ScaleConnectionError]: envio falhou — motivo por escrito + ação de recuperação
sealed class ScaleConfirmationState {
  const ScaleConfirmationState();
}

final class ScaleIdle extends ScaleConfirmationState {
  const ScaleIdle();
}

final class ScaleSending extends ScaleConfirmationState {
  const ScaleSending();
}

final class ScaleConfirmed extends ScaleConfirmationState {
  const ScaleConfirmed();
}

final class ScaleConnectionError extends ScaleConfirmationState {
  const ScaleConnectionError();
}

/// Simula a confirmação remota com latência artificial.
///
/// [shouldFail] permite explorar o estado de conexão interrompida no
/// protótipo — o perfil de demonstração o expõe na tela de perfil.
class ScaleConfirmationNotifier extends Notifier<ScaleConfirmationState> {
  ScaleConfirmationNotifier(this.scaleId);

  final String scaleId;

  @override
  ScaleConfirmationState build() {
    final scale = mockScales.firstWhere((s) => s.id == scaleId);
    return scale.confirmed ? const ScaleConfirmed() : const ScaleIdle();
  }

  Future<void> confirm({bool shouldFail = false}) async {
    if (state is ScaleSending || state is ScaleConfirmed) return;
    state = const ScaleSending();
    await Future<void>.delayed(const Duration(milliseconds: 1200));
    state = shouldFail ? const ScaleConnectionError() : const ScaleConfirmed();
  }

  void reset() => state = const ScaleIdle();
}

final scaleConfirmationProvider = NotifierProvider.family<ScaleConfirmationNotifier, ScaleConfirmationState, String>(
  ScaleConfirmationNotifier.new,
);

/// Interruptor de demonstração: simular falha de conexão no próximo envio.
final simulateFailureProvider = NotifierProvider<_SimulateFailure, bool>(_SimulateFailure.new);

class _SimulateFailure extends Notifier<bool> {
  @override
  bool build() => false;
  void toggle() => state = !state;
}

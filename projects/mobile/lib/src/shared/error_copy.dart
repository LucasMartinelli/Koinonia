import '../../l10n/app_localizations.dart';
import '../mock/repositories.dart';

/// Copy de erro orientada pela causa: falha de conexão orienta o usuário a
/// checar a rede; demais falhas usam a mensagem específica da superfície.
/// Centralizar aqui garante que nenhuma tela descarte o erro original sem
/// classificá-lo.
String errorMessageFor(AppLocalizations l10n, Object? error, String fallback) {
  if (error is OfflineFailure) return l10n.errorOfflineMessage;
  return fallback;
}

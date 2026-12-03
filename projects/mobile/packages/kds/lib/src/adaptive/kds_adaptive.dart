import 'dart:io' show Platform;

import 'package:cupertino_ui/cupertino_ui.dart' show CupertinoActionSheet, CupertinoActionSheetAction, CupertinoAlertDialog, CupertinoDialogAction, CupertinoSwitch, showCupertinoDialog, showCupertinoModalPopup;
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:material_ui/material_ui.dart';

/// Se a plataforma corrente é iOS/macOS — onde o dispatch adaptativo
/// usa convenções Cupertino para diálogos, folhas de ação e seletores.
bool get kdsIsApplePlatform {
  if (kIsWeb) return false;
  return Platform.isIOS || Platform.isMacOS;
}

/// Diálogo de confirmação adaptativo: Material no Android/web,
/// Cupertino no iOS/macOS.
Future<bool> kdsConfirmDialog(
  BuildContext context, {
  required String title,
  required String message,
  required String confirmLabel,
  required String cancelLabel,
  bool destructive = false,
}) async {
  if (kdsIsApplePlatform) {
    final result = await showCupertinoDialog<bool>(
      context: context,
      builder: (context) => CupertinoAlertDialog(
        title: Text(title),
        content: Text(message),
        actions: [
          CupertinoDialogAction(
            onPressed: () => Navigator.of(context).pop(false),
            child: Text(cancelLabel),
          ),
          CupertinoDialogAction(
            isDestructiveAction: destructive,
            onPressed: () => Navigator.of(context).pop(true),
            child: Text(confirmLabel),
          ),
        ],
      ),
    );
    return result ?? false;
  }
  final result = await showDialog<bool>(
    context: context,
    builder: (context) => AlertDialog(
      title: Text(title),
      content: Text(message),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(false),
          child: Text(cancelLabel),
        ),
        FilledButton(
          style: destructive
              ? FilledButton.styleFrom(
                  backgroundColor: Theme.of(context).colorScheme.error,
                  foregroundColor: Theme.of(context).colorScheme.onError,
                )
              : null,
          onPressed: () => Navigator.of(context).pop(true),
          child: Text(confirmLabel),
        ),
      ],
    ),
  );
  return result ?? false;
}

/// Opção de uma folha de ação adaptativa.
final class KdsSheetAction {
  const KdsSheetAction({required this.label, this.destructive = false});
  final String label;
  final bool destructive;
}

/// Folha de ação adaptativa: action sheet no iOS, bottom sheet no Android.
/// Retorna o índice escolhido ou null se cancelado.
Future<int?> kdsActionSheet(
  BuildContext context, {
  required List<KdsSheetAction> actions,
  String? cancelLabel,
}) {
  if (kdsIsApplePlatform) {
    return showCupertinoModalPopup<int>(
      context: context,
      builder: (context) => CupertinoActionSheet(
        actions: [
          for (var i = 0; i < actions.length; i++)
            CupertinoActionSheetAction(
              isDestructiveAction: actions[i].destructive,
              onPressed: () => Navigator.of(context).pop(i),
              child: Text(actions[i].label),
            ),
        ],
        cancelButton: cancelLabel == null
            ? null
            : CupertinoActionSheetAction(
                onPressed: () => Navigator.of(context).pop(),
                child: Text(cancelLabel),
              ),
      ),
    );
  }
  return showModalBottomSheet<int>(
    context: context,
    showDragHandle: true,
    builder: (context) => SafeArea(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          for (var i = 0; i < actions.length; i++)
            ListTile(
              title: Text(
                actions[i].label,
                style: actions[i].destructive
                    ? TextStyle(color: Theme.of(context).colorScheme.error)
                    : null,
              ),
              onTap: () => Navigator.of(context).pop(i),
            ),
          if (cancelLabel != null)
            ListTile(
              title: Text(cancelLabel),
              onTap: () => Navigator.of(context).pop(),
            ),
        ],
      ),
    ),
  );
}

/// Interruptor adaptativo — CupertinoSwitch no iOS, Switch no resto.
class KdsSwitch extends StatelessWidget {
  const KdsSwitch({
    super.key,
    required this.value,
    required this.onChanged,
  });

  final bool value;
  final ValueChanged<bool>? onChanged;

  @override
  Widget build(BuildContext context) {
    if (kdsIsApplePlatform) {
      return CupertinoSwitch(value: value, onChanged: onChanged);
    }
    return Switch(value: value, onChanged: onChanged);
  }
}

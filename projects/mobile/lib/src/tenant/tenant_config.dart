import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kds/kds.dart';

/// Identidade institucional da organização que opera esta instância do app.
///
/// O white-label do produto é orientado por configuração — não por forks nem
/// por strings espalhadas no código das funcionalidades. Hoje a configuração é
/// estática em build; a fronteira já existe para virar remota/herdável por
/// organização, ministério ou estrutura eclesiástica sem tocar nas telas.
final class TenantConfig {
  const TenantConfig({
    required this.name,
    required this.unitName,
    required this.lightTheme,
    required this.darkTheme,
  });

  /// Nome institucional exibido aos membros — nunca o nome interno do produto.
  final String name;

  /// Congregação/unidade principal, quando aplicável.
  final String unitName;

  final KdsThemeConfig lightTheme;
  final KdsThemeConfig darkTheme;

  /// Instância de referência: AD Belém/SP.
  factory TenantConfig.belem() => TenantConfig(
    name: 'AD Belém',
    unitName: 'Templo Central — Sé',
    lightTheme: kdsBelemTheme(),
    darkTheme: kdsBelemDarkTheme(),
  );
}

/// Configuração institucional ativa. Um único provider é a porta de entrada
/// da parametrização: trocar de organização passa a ser troca de estado,
/// não de código.
final tenantConfigProvider = Provider<TenantConfig>(
  (ref) => TenantConfig.belem(),
);

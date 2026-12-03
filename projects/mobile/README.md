# Koinonia — app de membros (protótipo mockado)

Protótipo navegável do aplicativo de membros do Koinonia, 100% mockado:
nenhum dado sai do dispositivo, nenhum servidor é chamado. O selo
**"Dados fictícios"** permanece visível no topo para ninguém confundir
o protótipo com produção.

## Rodando

```sh
flutter pub get          # na raiz de projects/mobile (pub workspace)
flutter run              # dispositivo/emulador conectado
flutter run -d chrome    # web
flutter test             # testes de widget, incluindo a jornada F10
```

O catálogo do design system fica em `widgetbook/`:

```sh
cd widgetbook && flutter run -d chrome
```

## Estrutura

```
lib/
  main.dart                # raiz — MaterialApp.router material_ui + tema Belém
  l10n/app_pt.arb          # TODAS as strings de UI (vocabulário é parte do
                           # pacote de adaptação do ministério)
  src/
    shell/app_shell.dart   # go_router, scaffold das 5 áreas fixas, gate de visitante
    mock/                  # sessão/personas, fixtures estáveis, repositórios,
                           # máquina de estados da confirmação F10
    features/              # início, agenda, grupos, serviços (F10), avisos, perfil, público
packages/kds/              # Koinonia Design System — tema, componentes, dispatch adaptativo
widgetbook/                # catálogo navegável com troca de tema Belém ↔ Videira (fictício)
```

## Decisões registradas neste protótipo

- **material_ui/cupertino_ui** (pacotes oficiais extraídos do framework no
  Flutter 3.50) em vez dos imports legados `package:flutter/material.dart` —
  o ecossistema (widgetbook etc.) ainda usa os tipos legados; onde há
  incompatibilidade, usamos os pontos de extensão genéricos
  (`ThemeAddon<T>` no widgetbook).
- **Riverpod 3** com providers escritos à mão — sem codegen. Famílias levam
  o argumento no construtor do Notifier (`NotifierProvider.family` + `T.new`).
- Nenhuma biblioteca de UI de terceiros: a identidade visual é o próprio
  design system; componentes leem somente aliases semânticos do tema.
- Tokens de design vêm do pipeline `design-system/scripts/tokens.mjs`
  (`npm run tokens:generate`), nunca digitados à mão.
- Fontes Montserrat/Nunito embutidas no app (OFL) — instâncias podem trocar
  as famílias sem editar o núcleo.

## Demonstrando a jornada F10

1. Aba **Serviços** → "Confirmar presença": observar "Enviando…" e depois
   "Presença confirmada" legível em texto.
2. Perfil → ligar **"Simular falha de conexão"** → tentar confirmar:
   motivo por escrito + "Tentar novamente".
3. A escala da Santa Ceia mostra o estado **"escala alterada pelo líder"**.
4. Perfil → "Trocar de perfil" para percorrer as jornadas de visitante,
   membro, líder e pastor dirigente.

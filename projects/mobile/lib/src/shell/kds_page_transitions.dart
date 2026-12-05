import 'package:go_router/go_router.dart';
import 'package:kds/kds.dart';
import 'package:material_ui/material_ui.dart';

/// Transição lateral física entre telas empilhadas do app.
///
/// A tela que chega desliza da direita com mola — o overshoot de alguns
/// pontos além da posição final é o que diferencia um painel físico de um
/// corte seco — enquanto a tela coberta recua em paralaxe para a esquerda
/// com leve esmaecimento, como um palco que se aprofunda. O retorno percorre
/// o caminho inverso, mais rápido, porque desfazer nunca deve esperar.
///
/// Compromisso deliberado: a transição personalizada substitui o gesto de
/// voltar pela borda do iOS (incompatível com curvas de mola nas rotas do
/// framework). O botão de retorno está sempre visível nas telas empilhadas
/// e o público do app é majoritariamente Android — se um dia o gesto for
/// prioritário, o caminho é um PageRoute próprio com
/// CupertinoRouteTransitionMixin e detector copiado do framework.
///
/// Opacidade não participa da mola: canal alfa não tem overshoot — o
/// esmaecimento da tela coberta usa curva suave em janela curta.
CustomTransitionPage<T> kdsLateralPage<T>({
  required BuildContext context,
  required LocalKey key,
  required Widget child,
}) {
  final reduceMotion = KdsMotion.reduceMotion(context);
  return CustomTransitionPage<T>(
    key: key,
    child: child,
    transitionDuration: reduceMotion
        ? Duration.zero
        : const Duration(milliseconds: 440),
    reverseTransitionDuration: reduceMotion
        ? Duration.zero
        : const Duration(milliseconds: 340),
    transitionsBuilder: (context, animation, secondaryAnimation, child) {
      if (KdsMotion.reduceMotion(context)) return child;

      // Entrada principal: deslize lateral com mola. O pico de overshoot
      // medido da curva (~4%) avança alguns pixels além da borda final e
      // assenta — o "aterrissar" da tela nova.
      final entrada = CurvedAnimation(
        parent: animation,
        curve: KdsMotion.bouncyCurve,
      );

      // Paralaxe da tela coberta: recua ~27% da largura para a esquerda e
      // esmaece, em mola sem overshoot — painéis inteiros quicando para fora
      // da geometria final expõem bordas e cansam a leitura.
      final recuo = CurvedAnimation(
        parent: secondaryAnimation,
        curve: KdsMotion.gentleCurve,
      );

      return SlideTransition(
        position: Tween<Offset>(
          begin: Offset.zero,
          end: const Offset(-0.27, 0),
        ).animate(recuo),
        child: FadeTransition(
          opacity: Tween<double>(begin: 1, end: 0.72).animate(
            CurvedAnimation(parent: secondaryAnimation, curve: KdsMotion.exit),
          ),
          child: SlideTransition(
            position: Tween<Offset>(
              begin: const Offset(1, 0),
              end: Offset.zero,
            ).animate(entrada),
            child: child,
          ),
        ),
      );
    },
  );
}

/// Atalho de `pageBuilder` para rotas de topo: mantém a assinatura do
/// go_router e centraliza a chave de página — sem ela o framework não
/// reconhece a troca de conteúdo como mesma rota.
Page<T> Function(BuildContext, GoRouterState) kdsLateralPageBuilder<T>(
  Widget Function(BuildContext, GoRouterState) build,
) {
  return (context, state) => kdsLateralPage<T>(
    context: context,
    key: state.pageKey,
    child: build(context, state),
  );
}

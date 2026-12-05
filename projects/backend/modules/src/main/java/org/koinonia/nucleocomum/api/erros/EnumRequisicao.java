package org.koinonia.nucleocomum.api.erros;

/**
 * Conversão segura de enums vindos da requisição: valor inválido é erro de
 * validação (422) com o campo identificado — nunca IllegalArgumentException
 * virando 500 nem erro de tipo genérico.
 */
public final class EnumRequisicao {

    private EnumRequisicao() {
    }

    public static <E extends Enum<E>> E parse(Class<E> tipo, String valor, String campo) {
        if (valor != null) {
            try {
                return Enum.valueOf(tipo, valor);
            } catch (IllegalArgumentException ignorado) {
                // cai no erro de validação abaixo
            }
        }
        throw ErroDominio.validacao(campo, "valor inválido — verifique as opções permitidas");
    }
}

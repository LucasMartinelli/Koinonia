package org.koinonia.nucleocomum.api.erros;

import java.util.Map;

/**
 * Exceção de regra de negócio ou de acesso. Carrega código estável para o contrato
 * e, quando aplicável, erros de validação por campo.
 */
public class ErroDominio extends RuntimeException {

    private final String codigo;
    private final int statusHttp;
    private final Map<String, String> campos;

    private ErroDominio(String codigo, int statusHttp, String mensagem, Map<String, String> campos) {
        super(mensagem);
        this.codigo = codigo;
        this.statusHttp = statusHttp;
        this.campos = campos == null ? Map.of() : Map.copyOf(campos);
    }

    public static ErroDominio de(String codigo, int statusHttp, String mensagem) {
        return new ErroDominio(codigo, statusHttp, mensagem, null);
    }

    public static ErroDominio naoEncontrado(String mensagem) {
        return new ErroDominio("NAO_ENCONTRADO", 404, mensagem, null);
    }

    public static ErroDominio naoAutorizado(String mensagem) {
        return new ErroDominio("NAO_AUTORIZADO", 403, mensagem, null);
    }

    public static ErroDominio conflito(String mensagem) {
        return new ErroDominio("CONFLITO", 409, mensagem, null);
    }

    public static ErroDominio validacao(String mensagem) {
        return new ErroDominio("VALIDACAO", 422, mensagem, null);
    }

    public static ErroDominio validacao(Map<String, String> campos) {
        return new ErroDominio("VALIDACAO", 422, "Erro de validação nos campos informados", campos);
    }

    public String codigo() {
        return codigo;
    }

    public int statusHttp() {
        return statusHttp;
    }

    public Map<String, String> campos() {
        return campos;
    }
}

package org.koinonia.nucleocomum.api.erros;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Exceção de regra de negócio, acesso ou validação — centrada no {@link CodigoErro}.
 *
 * Contrato do motor de erros:
 * - {@link #getMessage()} é detalhe TÉCNICO para logs — nunca é serializado ao cliente;
 * - a mensagem ao cliente é sempre {@code codigo().mensagem()} do catálogo;
 * - {@link #campos()} carrega erros campo-a-campo PT-BR (copy amigável escrita no
 *   call site, exibida inline pelo frontend);
 * - {@link #detalhes()} carrega DADOS estruturados de contexto (ids, status atual),
 *   nunca copy nem internals — o frontend decide como renderizar.
 */
public class ErroDominio extends RuntimeException {

    private final CodigoErro codigo;
    private final String detalheTecnico;
    private final Map<String, String> campos;
    private final Map<String, String> detalhes;

    private ErroDominio(CodigoErro codigo, String detalheTecnico,
                        Map<String, String> campos, Map<String, String> detalhes) {
        super(detalheTecnico == null ? codigo.name() : codigo.name() + ": " + detalheTecnico);
        this.codigo = codigo;
        this.detalheTecnico = detalheTecnico;
        this.campos = campos == null ? Map.of() : Map.copyOf(campos);
        this.detalhes = detalhes == null ? Map.of() : Map.copyOf(detalhes);
    }

    /** Erro catalogado sem contexto adicional. */
    public static ErroDominio de(CodigoErro codigo) {
        return new ErroDominio(codigo, null, null, null);
    }

    /** Erro catalogado com detalhe técnico apenas para logs. */
    public static ErroDominio de(CodigoErro codigo, String detalheTecnico) {
        return new ErroDominio(codigo, detalheTecnico, null, null);
    }

    /** Erro catalogado com dados estruturados de contexto para o cliente. */
    public static ErroDominio de(CodigoErro codigo, String detalheTecnico, Map<String, String> detalhes) {
        return new ErroDominio(codigo, detalheTecnico, null, detalhes);
    }

    /** Validação de um campo — mensagem PT-BR amigável exibida inline pelo frontend. */
    public static ErroDominio validacao(String campo, String mensagem) {
        return new ErroDominio(CodigoErro.VALIDACAO, mensagem, Map.of(campo, mensagem), null);
    }

    /** Validação campo-a-campo — chaves são os nomes dos campos do contrato (camelCase do JSON). */
    public static ErroDominio validacao(Map<String, String> campos) {
        return new ErroDominio(CodigoErro.VALIDACAO, campos.toString(), campos, null);
    }

    /** Builder fluente para acrescentar dados de contexto ao erro. */
    public ErroDominio comDetalhe(String chave, Object valor) {
        if (valor == null) {
            return this;
        }
        Map<String, String> novos = new LinkedHashMap<>(detalhes);
        novos.put(chave, String.valueOf(valor));
        return new ErroDominio(codigo, detalheTecnico, campos, novos);
    }

    public CodigoErro codigo() {
        return codigo;
    }

    public int statusHttp() {
        return codigo.statusHttp();
    }

    public Map<String, String> campos() {
        return campos;
    }

    public Map<String, String> detalhes() {
        return detalhes;
    }
}

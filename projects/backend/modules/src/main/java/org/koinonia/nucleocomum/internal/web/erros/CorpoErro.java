package org.koinonia.nucleocomum.internal.web.erros;

import java.time.Instant;
import java.util.Map;

/**
 * Envelope único de erro da API — forma estável do contrato:
 * erro.codigo (estável, reação programática), erro.mensagem (amigável PT-BR do
 * catálogo), erro.campos (validação inline), erro.detalhes (dados de contexto),
 * erro.idRequisicao (correlação com logs) e erro.instante.
 */
public record CorpoErro(Erro erro) {

    public record Erro(String codigo, String mensagem, Map<String, String> campos,
                       Map<String, String> detalhes, String idRequisicao, Instant instante) {
    }

    public static CorpoErro de(org.koinonia.nucleocomum.api.erros.CodigoErro codigo,
                               Map<String, String> campos, Map<String, String> detalhes, String idRequisicao) {
        return new CorpoErro(new Erro(codigo.name(), codigo.mensagem(),
                campos == null || campos.isEmpty() ? null : campos,
                detalhes == null || detalhes.isEmpty() ? null : detalhes,
                idRequisicao, Instant.now()));
    }
}

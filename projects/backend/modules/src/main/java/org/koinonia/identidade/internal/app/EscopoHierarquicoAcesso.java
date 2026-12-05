package org.koinonia.identidade.internal.app;

import java.util.UUID;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.Papel;
import org.koinonia.identidade.api.PessoasCadastroPort;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.stereotype.Component;

/**
 * Escopo operador-sobre-titular compartilhado pelas gestões de acesso: o operador
 * precisa de concessão hierárquica de SECRETARIA, DIRIGENTE ou ADMINISTRACAO sobre
 * ao menos uma unidade vinculada à pessoa titular da conta gerenciada.
 */
@Component
class EscopoHierarquicoAcesso {

    private final Autorizacao autorizacao;
    private final PessoasCadastroPort pessoas;

    EscopoHierarquicoAcesso(Autorizacao autorizacao, PessoasCadastroPort pessoas) {
        this.autorizacao = autorizacao;
        this.pessoas = pessoas;
    }

    /** Unidade do titular sobre a qual o operador tem autoridade — ou 403. */
    UUID unidadeAutorizadaOuFalha(UUID pessoaId) {
        return pessoas.unidadesVinculadas(pessoaId).stream()
                .filter(unidade -> autorizacao.temPapelHierarquico(unidade,
                        Papel.SECRETARIA, Papel.DIRIGENTE, Papel.ADMINISTRACAO))
                .findFirst()
                .orElseThrow(() -> ErroDominio.de(CodigoErro.NAO_AUTORIZADO,
                        "A conta não possui concessão vigente para gerir acessos neste escopo"));
    }
}

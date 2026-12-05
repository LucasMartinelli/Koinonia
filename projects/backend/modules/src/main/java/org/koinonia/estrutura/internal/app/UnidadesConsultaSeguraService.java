package org.koinonia.estrutura.internal.app;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.estrutura.internal.domain.UnidadeRepository;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Camada de leitura da estrutura institucional com controle de acesso.
 * EstruturaOperacoes é API crua entre módulos; aqui vive a regra de visibilidade
 * para consumo humano: a conta precisa ter concessão vigente em alguma unidade
 * da organização consultada. Sem essa pertença, a topologia institucional de
 * outra organização jamais é revelada — nem por enumeração de ids.
 */
@Service
@Transactional(readOnly = true)
public class UnidadesConsultaSeguraService {

    private final EstruturaOperacoes estrutura;
    private final UnidadeRepository unidadeRepository;
    private final Autorizacao autorizacao;

    public UnidadesConsultaSeguraService(EstruturaOperacoes estrutura, UnidadeRepository unidadeRepository,
                                         Autorizacao autorizacao) {
        this.estrutura = estrutura;
        this.unidadeRepository = unidadeRepository;
        this.autorizacao = autorizacao;
    }

    public List<EstruturaOperacoes.UnidadeInfo> listarVisiveis(UUID organizacaoId) {
        exigirPertencaAOrganizacao(organizacaoId);
        return estrutura.unidadesDaOrganizacao(organizacaoId);
    }

    public EstruturaOperacoes.UnidadeInfo consultarVisivel(UUID unidadeId) {
        EstruturaOperacoes.UnidadeInfo unidade = estrutura.consultarUnidade(unidadeId);
        exigirPertencaAOrganizacao(unidade.organizacaoId());
        return unidade;
    }

    /**
     * Pertença organizacional: ao menos uma concessão vigente da conta precisa
     * apontar para unidade da organização. Conta sem nenhuma concessão na
     * organização não tem necessidade operacional de ler sua estrutura.
     */
    private void exigirPertencaAOrganizacao(UUID organizacaoId) {
        ContaAutenticada conta = autorizacao.contaAtual();
        Set<UUID> unidadesConcedidas = conta.concessoes().stream()
                .map(c -> c.unidadeId())
                .collect(Collectors.toSet());
        if (unidadesConcedidas.isEmpty()) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO,
                    "Conta sem concessões vigentes não consulta estrutura institucional");
        }
        boolean pertence = unidadeRepository.findAllById(unidadesConcedidas).stream()
                .anyMatch(u -> u.getOrganizacaoId().equals(organizacaoId));
        if (!pertence) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO,
                    "Conta não possui concessão vigente em unidade desta organização");
        }
    }
}

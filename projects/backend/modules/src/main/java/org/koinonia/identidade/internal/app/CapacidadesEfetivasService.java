package org.koinonia.identidade.internal.app;

import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.koinonia.identidade.api.Capability;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.ConcessaoInfo;
import org.koinonia.identidade.api.EstruturaInstitucionalPort;
import org.koinonia.identidade.api.NomeacaoConsultaPort;
import org.koinonia.identidade.api.Papel;
import org.springframework.stereotype.Service;

/**
 * Deriva as capabilities efetivas da conta — a fonte única que o backoffice
 * consome para menus e ações. A matriz considera papel, nível da unidade,
 * departamento da concessão, abrangência e nomeações organizacionais vigentes.
 *
 * Princípios da matriz:
 * - capabilities descrevem o que a pessoa PODE fazer em cada unidade — nunca
 *   apenas o que seu papel se chama;
 * - supervisão não concede alçada de escrita: DIRIGENTE lê tesouraria sem lançar;
 *   ADMINISTRACAO lê tudo sem operar tesouraria nem instituir funções pastorais;
 * - abrangência UNIDADE_E_SUBORDINADAS concede leitura consolidada — ações de
 *   escrita continuam exigindo concessão na unidade exata ou validação própria
 *   do caso de uso (visibilidade consolidada não concede alçada);
 * - superintendência de EBD emerge da nomeação organizacional combinada à
 *   concessão de líder — papel de software sozinho não confere autoridade de
 *   departamento.
 */
@Service
public class CapacidadesEfetivasService {

    private final EstruturaInstitucionalPort estrutura;
    private final NomeacaoConsultaPort nomeacoes;

    public CapacidadesEfetivasService(EstruturaInstitucionalPort estrutura, NomeacaoConsultaPort nomeacoes) {
        this.estrutura = estrutura;
        this.nomeacoes = nomeacoes;
    }

    /** Capabilities efetivas de uma concessão da conta, na unidade da própria concessão. */
    public Set<Capability> capabilitiesDaConcessao(ContaAutenticada conta, ConcessaoInfo concessao) {
        var caps = EnumSet.noneOf(Capability.class);
        caps.add(Capability.INICIO);
        var unidade = estrutura.consultarUnidade(concessao.unidadeId());
        boolean subordinadas = "UNIDADE_E_SUBORDINADAS".equals(concessao.abrangencia().name());

        switch (concessao.papel()) {
            case ADMINISTRACAO -> {
                caps.addAll(List.of(Capability.PESSOAS, Capability.SOLICITACOES, Capability.DOCUMENTOS,
                        Capability.AGENDA, Capability.GRUPOS, Capability.ESCALAS, Capability.AVISOS,
                        Capability.EBD, Capability.BATISMO, Capability.TESOURARIA, Capability.RELATORIOS,
                        Capability.RELATORIOS_REVISAR, Capability.ESTRUTURA, Capability.ESTRUTURA_GERENCIAR,
                        Capability.ACESSOS, Capability.ACESSOS_CONCEDER, Capability.ACESSOS_REVOGAR,
                        Capability.ACOLHIMENTO));
                if (subordinadas) {
                    caps.add(Capability.RELATORIOS_DRILLDOWN);
                }
                // administração supervisiona tesouraria mas nunca lança/homologa/estorna —
                // supervisão é leitura; escrita financeira é dos tesoureiros.
            }
            case DIRIGENTE -> {
                caps.addAll(List.of(Capability.PESSOAS, Capability.PESSOAS_GERENCIAR,
                        Capability.SOLICITACOES, Capability.SOLICITACOES_APROVAR,
                        Capability.DOCUMENTOS, Capability.DOCUMENTOS_EMITIR,
                        Capability.AGENDA, Capability.AGENDA_GERIR,
                        Capability.GRUPOS, Capability.GRUPOS_GERENCIAR, Capability.GRUPOS_NOMEAR,
                        Capability.ESCALAS, Capability.AVISOS, Capability.AVISOS_PUBLICAR,
                        Capability.EBD, Capability.EBD_GERIR,
                        Capability.BATISMO, Capability.BATISMO_VALIDAR, Capability.BATISMO_ORGANIZAR,
                        Capability.TESOURARIA, Capability.RELATORIOS, Capability.ACOLHIMENTO,
                        Capability.ACOLHIMENTO_GERENCIAR, Capability.ACESSOS,
                        Capability.ACESSOS_CONCEDER, Capability.ACESSOS_REVOGAR));
                // tesouraria do dirigente é supervisão somente leitura — sem ações de escrita.
            }
            case SECRETARIA -> {
                caps.addAll(List.of(Capability.PESSOAS, Capability.PESSOAS_GERENCIAR,
                        Capability.SOLICITACOES, Capability.DOCUMENTOS, Capability.DOCUMENTOS_EMITIR,
                        Capability.AGENDA, Capability.AGENDA_GERIR,
                        Capability.GRUPOS, Capability.GRUPOS_GERENCIAR,
                        Capability.AVISOS, Capability.AVISOS_PUBLICAR,
                        Capability.EBD, Capability.BATISMO, Capability.BATISMO_ORGANIZAR,
                        Capability.RELATORIOS, Capability.ACOLHIMENTO, Capability.ACOLHIMENTO_GERENCIAR,
                        Capability.ACESSOS));
                if (!"IGREJA".equals(unidade.nivelOperacional()) || subordinadas) {
                    // secretaria de nível superior revisa peças das subordinadas
                    caps.add(Capability.RELATORIOS_REVISAR);
                    caps.add(Capability.RELATORIOS_DRILLDOWN);
                    caps.add(Capability.SOLICITACOES_APROVAR);
                }
            }
            case TESOUREIRO -> {
                caps.addAll(List.of(Capability.TESOURARIA, Capability.TESOURARIA_LANCAR,
                        Capability.TESOURARIA_CONFIRMAR, Capability.TESOURARIA_ESTORNAR,
                        Capability.RELATORIOS, Capability.AGENDA, Capability.AVISOS));
                if (!"IGREJA".equals(unidade.nivelOperacional()) || subordinadas) {
                    // tesouraria de nível revisor homologa prestações das subordinadas
                    caps.add(Capability.TESOURARIA_HOMOLOGAR);
                    caps.add(Capability.RELATORIOS_REVISAR);
                    caps.add(Capability.RELATORIOS_DRILLDOWN);
                }
            }
            case LIDER -> {
                caps.addAll(List.of(Capability.AGENDA, Capability.GRUPOS, Capability.ESCALAS,
                        Capability.AVISOS));
                // superintendência: concessão de líder + nomeação organizacional vigente
                if (conta.pessoaId() != null && unidade != null) {
                    boolean superintendente = nomeacoes.temNomeacaoVigente(conta.pessoaId(), unidade.id(),
                            "SUPERINTENDENTE_EBD", null);
                    boolean coordenadorEnsino = nomeacoes.temNomeacaoVigente(conta.pessoaId(), unidade.id(),
                            "COORDENADOR_DEPARTAMENTO", "ENSINO");
                    if (superintendente || coordenadorEnsino) {
                        caps.add(Capability.EBD);
                        caps.add(Capability.EBD_GERIR);
                    } else {
                        caps.add(Capability.EBD);
                    }
                    boolean coordenadorAcolhimento = nomeacoes.temNomeacaoVigente(conta.pessoaId(), unidade.id(),
                            "COORDENADOR_DEPARTAMENTO", "ACOLHIMENTO")
                            || nomeacoes.temNomeacaoVigente(conta.pessoaId(), unidade.id(),
                            "LIDER_COLETIVO", null);
                    if (coordenadorAcolhimento) {
                        caps.add(Capability.ACOLHIMENTO);
                    }
                }
            }
            case MEMBRO, SUPORTE -> {
                caps.add(Capability.AGENDA);
                caps.add(Capability.AVISOS);
            }
            default -> {
            }
        }
        return caps;
    }

    /** Visão consolidada: todas as capabilities da conta em cada unidade concedida. */
    public List<CapabilitiesPorUnidade> resolver(ContaAutenticada conta) {
        var resultado = new ArrayList<CapabilitiesPorUnidade>();
        for (ConcessaoInfo concessao : conta.concessoes()) {
            var unidade = estrutura.consultarUnidade(concessao.unidadeId());
            var subordinadas = concessao.abrangencia() == org.koinonia.identidade.api.Abrangencia.UNIDADE_E_SUBORDINADAS
                    ? estrutura.unidadesSubordinadas(unidade.id())
                    : List.<UUID>of();
            resultado.add(new CapabilitiesPorUnidade(concessao, unidade, capabilitiesDaConcessao(conta, concessao),
                    subordinadas));
        }
        return resultado;
    }

    public record CapabilitiesPorUnidade(ConcessaoInfo concessao, EstruturaInstitucionalPort.UnidadeBasica unidade,
                                         Set<Capability> capabilities, List<UUID> escopoSubordinadas) {
    }
}

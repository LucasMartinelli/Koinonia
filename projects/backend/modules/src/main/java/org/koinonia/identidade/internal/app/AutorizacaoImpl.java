package org.koinonia.identidade.internal.app;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import org.koinonia.identidade.api.Abrangencia;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.ContextoAutenticacao;
import org.koinonia.identidade.api.EstruturaInstitucionalPort;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.stereotype.Service;

/**
 * Fonte única das regras de autorização: concessão exata, concessão hierárquica
 * por abrangência explícita e exigência de segundo fator para papéis privilegiados.
 * Depende apenas de portas da própria API de identidade — sem dependência direta
 * de estrutura/pessoas, o que mantém o grafo de módulos acíclico.
 */
@Service
public class AutorizacaoImpl implements Autorizacao {

    private final EstruturaInstitucionalPort estrutura;

    public AutorizacaoImpl(EstruturaInstitucionalPort estrutura) {
        this.estrutura = estrutura;
    }

    @Override
    public ContaAutenticada contaAtual() {
        return ContextoAutenticacao.exigir();
    }

    @Override
    public void exigirPapel(UUID unidadeId, Papel... papeis) {
        ContaAutenticada conta = contaAtual();
        Papel concedido = null;
        for (Papel papel : papeis) {
            boolean concedidoBrutamente = conta.concessoes().stream()
                    .anyMatch(c -> c.papel() == papel && c.unidadeId().equals(unidadeId));
            if (concedidoBrutamente) {
                concedido = papel;
                break;
            }
        }
        if (concedido == null) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO, "A conta não possui concessão vigente para esta ação nesta unidade");
        }
        exigirSegundoFatorSePapelPrivilegiado(conta, concedido);
    }

    @Override
    public void exigirPapelHierarquico(UUID unidadeId, Papel... papeis) {
        ContaAutenticada conta = contaAtual();
        Papel concedido = papelHierarquicoConcedido(conta, unidadeId, papeis);
        if (concedido == null) {
            throw ErroDominio.de(CodigoErro.NAO_AUTORIZADO, "A conta não possui concessão vigente para esta ação nesta unidade");
        }
        exigirSegundoFatorSePapelPrivilegiado(conta, concedido);
    }

    @Override
    public boolean temPapelHierarquico(UUID unidadeId, Papel... papeis) {
        return temPapelHierarquico(contaAtual(), unidadeId, papeis);
    }

    @Override
    public boolean temPapelHierarquico(ContaAutenticada conta, UUID unidadeId, Papel... papeis) {
        return papelHierarquicoConcedido(conta, unidadeId, papeis) != null;
    }

    @Override
    public boolean temAbrangenciaAmplaSobre(ContaAutenticada conta, UUID unidadeId, Papel papel) {
        Set<UUID> superiores = new HashSet<>(estrutura.unidadesSuperiores(unidadeId));
        return conta.concessoes().stream().anyMatch(c -> c.papel() == papel
                && c.abrangencia() == Abrangencia.UNIDADE_E_SUBORDINADAS
                && (c.unidadeId().equals(unidadeId) || superiores.contains(c.unidadeId())));
    }

    private Papel papelHierarquicoConcedido(ContaAutenticada conta, UUID unidadeId, Papel... papeis) {
        Set<UUID> superiores = new HashSet<>(estrutura.unidadesSuperiores(unidadeId));
        for (Papel papel : papeis) {
            boolean coberto = conta.concessoes().stream().anyMatch(c -> c.papel() == papel
                    && (c.unidadeId().equals(unidadeId)
                    || (c.abrangencia() == Abrangencia.UNIDADE_E_SUBORDINADAS && superiores.contains(c.unidadeId()))));
            if (coberto) {
                return papel;
            }
        }
        return null;
    }

    /**
     * SECRETARIA, DIRIGENTE, TESOUREIRO, ADMINISTRACAO e SUPORTE são papéis
     * privilegiados. Com Firebase/Identity Platform, custom token é apenas a
     * ponte de primeiro acesso: ele não participa do fluxo nativo de MFA, então
     * uma sessão privilegiada real precisa vir de um provedor Firebase suportado
     * com segundo fator verificado. MEMBRO e LIDER seguem com MFA por sensibilidade
     * de ação, não de forma global.
     */
    private void exigirSegundoFatorSePapelPrivilegiado(ContaAutenticada conta, Papel papel) {
        if (papel.privilegiado() && !conta.segundoFator()) {
            throw ErroDominio.de(CodigoErro.SEGUNDO_FATOR_EXIGIDO);
        }
    }

    @Override
    public void exigirSegundoFator() {
        if (!contaAtual().segundoFator()) {
            throw ErroDominio.de(CodigoErro.SEGUNDO_FATOR_EXIGIDO);
        }
    }
}

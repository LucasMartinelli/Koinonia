package org.koinonia.identidade.internal.app;

import java.util.UUID;
import org.koinonia.identidade.api.Autorizacao;
import org.koinonia.identidade.api.ContaAutenticada;
import org.koinonia.identidade.api.Papel;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class AutorizacaoImpl implements Autorizacao {

    @Override
    public ContaAutenticada contaAtual() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof ContaAutenticada conta) {
            return conta;
        }
        throw ErroDominio.de("NAO_AUTENTICADO", 401, "Autenticação exigida para esta operação");
    }

    @Override
    public void exigirPapel(UUID unidadeId, Papel... papeis) {
        ContaAutenticada conta = contaAtual();
        if (!conta.temQualquerConcessaoEm(unidadeId, papeis)) {
            throw ErroDominio.naoAutorizado("A conta não possui concessão vigente para esta ação nesta unidade");
        }
    }

    @Override
    public void exigirSegundoFator() {
        if (!contaAtual().segundoFator()) {
            throw ErroDominio.naoAutorizado("Esta ação exige segundo fator de autenticação na sessão");
        }
    }
}

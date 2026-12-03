package org.koinonia.identidade.api;

import java.util.List;
import java.util.UUID;

/**
 * Consultas de roteamento de acesso para composição por outros módulos.
 * Escopadas explicitamente pelos parâmetros — uso interno entre módulos,
 * nunca expostas diretamente em HTTP.
 */
public interface AcessoConsultas {

    /** E-mails das contas com o papel vigente na unidade — roteamento de notificações. */
    List<String> emailsComPapelVigente(UUID unidadeId, Papel papel);
}

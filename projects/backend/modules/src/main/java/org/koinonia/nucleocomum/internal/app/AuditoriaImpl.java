package org.koinonia.nucleocomum.internal.app;

import java.util.UUID;
import org.koinonia.nucleocomum.api.Auditoria;
import org.koinonia.nucleocomum.api.ContextoInstitucional;
import org.koinonia.nucleocomum.internal.domain.AuditoriaEvento;
import org.koinonia.nucleocomum.internal.domain.AuditoriaEventoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditoriaImpl implements Auditoria {

    private final AuditoriaEventoRepository repository;

    public AuditoriaImpl(AuditoriaEventoRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED)
    public void registrar(UUID atorContaId, ContextoInstitucional contexto, String acao,
                          String referenciaTipo, UUID referenciaId, ResultadoAuditoria resultado) {
        persistir(atorContaId, contexto, acao, referenciaTipo, referenciaId, resultado);
    }

    /**
     * REQUIRES_NEW deliberado: negações de segurança e tentativas inválidas precisam
     * existir mesmo quando o negócio termina em erro e rollback. A tabela de auditoria
     * não compartilha linhas com o negócio, então a transação suspensa não trava.
     */
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void registrarEventoIndependente(UUID atorContaId, ContextoInstitucional contexto, String acao,
                                            String referenciaTipo, UUID referenciaId,
                                            ResultadoAuditoria resultado) {
        persistir(atorContaId, contexto, acao, referenciaTipo, referenciaId, resultado);
    }

    private void persistir(UUID atorContaId, ContextoInstitucional contexto, String acao,
                           String referenciaTipo, UUID referenciaId, ResultadoAuditoria resultado) {
        repository.save(new AuditoriaEvento(
                contexto == null ? null : contexto.organizacaoId(),
                atorContaId,
                contexto == null ? null : contexto.unidadeId(),
                acao,
                referenciaTipo,
                referenciaId.toString(),
                resultado.name()));
    }
}

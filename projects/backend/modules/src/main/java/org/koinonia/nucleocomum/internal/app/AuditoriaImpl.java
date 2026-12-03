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

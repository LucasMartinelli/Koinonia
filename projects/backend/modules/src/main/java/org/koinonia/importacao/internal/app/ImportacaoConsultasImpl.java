package org.koinonia.importacao.internal.app;

import java.util.UUID;
import org.koinonia.importacao.api.ImportacaoConsultas;
import org.koinonia.importacao.internal.domain.ImportacaoLoteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ImportacaoConsultasImpl implements ImportacaoConsultas {

    private final ImportacaoLoteRepository lotes;

    public ImportacaoConsultasImpl(ImportacaoLoteRepository lotes) {
        this.lotes = lotes;
    }

    @Override
    public long lotesAguardandoAprovacao(UUID unidadeId) {
        return lotes.findByUnidadeIdOrderByCriadoEmDesc(unidadeId).stream()
                .filter(l -> "ANALISADO".equals(l.getStatus()))
                .count();
    }
}

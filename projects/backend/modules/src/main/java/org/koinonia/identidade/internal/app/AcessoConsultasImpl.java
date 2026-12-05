package org.koinonia.identidade.internal.app;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.identidade.api.AcessoConsultas;
import org.koinonia.identidade.api.Papel;
import org.koinonia.identidade.internal.domain.ContaAcessoRepository;
import org.koinonia.identidade.internal.domain.ConcessaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AcessoConsultasImpl implements AcessoConsultas {

    private final ConcessaoRepository concessaoRepository;
    private final ContaAcessoRepository contaRepository;

    public AcessoConsultasImpl(ConcessaoRepository concessaoRepository, ContaAcessoRepository contaRepository) {
        this.concessaoRepository = concessaoRepository;
        this.contaRepository = contaRepository;
    }

    @Override
    public List<String> emailsComPapelVigente(UUID unidadeId, Papel papel) {
        LocalDate hoje = LocalDate.now();
        var contaIds = concessaoRepository.findByUnidadeId(unidadeId).stream()
                .filter(c -> c.getPapel() == papel && c.vigenteEm(hoje))
                .map(c -> c.getContaId())
                .distinct()
                .toList();
        if (contaIds.isEmpty()) {
            return List.of();
        }
        // consulta única em lote — nunca uma busca de conta por concessão
        return contaRepository.findAllById(contaIds).stream()
                .map(conta -> conta.getEmail())
                .filter(email -> email != null && !email.isBlank())
                .distinct()
                .toList();
    }
}

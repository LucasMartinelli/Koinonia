package org.koinonia.estrutura.internal.app;

import java.time.LocalDate;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.estrutura.internal.domain.RelacaoUnidade;
import org.koinonia.estrutura.internal.domain.RelacaoUnidadeRepository;
import org.koinonia.estrutura.internal.domain.Unidade;
import org.koinonia.estrutura.internal.domain.UnidadeRepository;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class EstruturaOperacoesImpl implements EstruturaOperacoes {

    private static final String TIPO_SUBORDINACAO = "SUBORDINACAO";

    private final UnidadeRepository unidadeRepository;
    private final RelacaoUnidadeRepository relacaoRepository;

    public EstruturaOperacoesImpl(UnidadeRepository unidadeRepository, RelacaoUnidadeRepository relacaoRepository) {
        this.unidadeRepository = unidadeRepository;
        this.relacaoRepository = relacaoRepository;
    }

    @Override
    public UnidadeInfo consultarUnidade(UUID unidadeId) {
        return unidadeRepository.findById(unidadeId)
                .map(this::paraInfo)
                .orElseThrow(() -> ErroDominio.naoEncontrado("Unidade não encontrada"));
    }

    @Override
    public List<UnidadeInfo> unidadesDaOrganizacao(UUID organizacaoId) {
        return unidadeRepository.findByOrganizacaoIdOrderByNome(organizacaoId).stream()
                .map(this::paraInfo)
                .toList();
    }

    @Override
    public List<UUID> unidadesSubordinadas(UUID unidadeId) {
        LocalDate hoje = LocalDate.now();
        List<RelacaoUnidade> relacoes = relacaoRepository.findAllByTipo(TIPO_SUBORDINACAO).stream()
                .filter(r -> r.vigenteEm(hoje))
                .toList();

        Set<UUID> encontradas = new LinkedHashSet<>();
        Deque<UUID> fila = new ArrayDeque<>(List.of(unidadeId));
        while (!fila.isEmpty()) {
            UUID atual = fila.poll();
            for (RelacaoUnidade relacao : relacoes) {
                if (relacao.getUnidadeOrigemId().equals(atual) && encontradas.add(relacao.getUnidadeDestinoId())) {
                    fila.add(relacao.getUnidadeDestinoId());
                }
            }
        }
        return new ArrayList<>(encontradas);
    }

    @Override
    public List<UUID> unidadesSuperiores(UUID unidadeId) {
        LocalDate hoje = LocalDate.now();
        List<RelacaoUnidade> relacoes = relacaoRepository.findAllByTipo(TIPO_SUBORDINACAO).stream()
                .filter(r -> r.vigenteEm(hoje))
                .toList();

        Set<UUID> encontradas = new LinkedHashSet<>();
        Deque<UUID> fila = new ArrayDeque<>(List.of(unidadeId));
        while (!fila.isEmpty()) {
            UUID atual = fila.poll();
            for (RelacaoUnidade relacao : relacoes) {
                if (relacao.getUnidadeDestinoId().equals(atual) && encontradas.add(relacao.getUnidadeOrigemId())) {
                    fila.add(relacao.getUnidadeOrigemId());
                }
            }
        }
        return new ArrayList<>(encontradas);
    }

    private UnidadeInfo paraInfo(Unidade u) {
        return new UnidadeInfo(u.getId(), u.getOrganizacaoId(), u.getTipo(), u.getNome(), u.getBairro(),
                u.getCidade(), u.getUf(), u.getSituacao());
    }
}

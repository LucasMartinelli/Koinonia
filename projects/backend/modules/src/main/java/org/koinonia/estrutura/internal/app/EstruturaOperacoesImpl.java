package org.koinonia.estrutura.internal.app;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.estrutura.api.EstruturaOperacoes;
import org.koinonia.estrutura.internal.domain.RelacaoUnidadeRepository;
import org.koinonia.estrutura.internal.domain.Unidade;
import org.koinonia.estrutura.internal.domain.UnidadeFuncao;
import org.koinonia.estrutura.internal.domain.UnidadeFuncaoRepository;
import org.koinonia.estrutura.internal.domain.UnidadeRepository;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class EstruturaOperacoesImpl implements EstruturaOperacoes {

    private final UnidadeRepository unidadeRepository;
    private final RelacaoUnidadeRepository relacaoRepository;
    private final UnidadeFuncaoRepository funcaoRepository;

    public EstruturaOperacoesImpl(UnidadeRepository unidadeRepository, RelacaoUnidadeRepository relacaoRepository,
                                  UnidadeFuncaoRepository funcaoRepository) {
        this.unidadeRepository = unidadeRepository;
        this.relacaoRepository = relacaoRepository;
        this.funcaoRepository = funcaoRepository;
    }

    @Override
    public UnidadeInfo consultarUnidade(UUID unidadeId) {
        return unidadeRepository.findById(unidadeId)
                .map(this::paraInfo)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.UNIDADE_NAO_ENCONTRADA));
    }

    @Override
    public List<UnidadeInfo> unidadesDaOrganizacao(UUID organizacaoId) {
        return unidadeRepository.findByOrganizacaoIdOrderByNome(organizacaoId).stream()
                .map(this::paraInfo)
                .toList();
    }

    @Override
    public List<UUID> unidadesSubordinadas(UUID unidadeId) {
        Unidade unidade = unidadeRepository.findById(unidadeId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.UNIDADE_NAO_ENCONTRADA));
        // travessia no banco (CTE recursiva) — não carrega a organização inteira em memória
        return relacaoRepository.descendentesVigentes(unidade.getOrganizacaoId(), unidadeId, LocalDate.now());
    }

    @Override
    public List<UUID> unidadesSuperiores(UUID unidadeId) {
        Unidade unidade = unidadeRepository.findById(unidadeId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.UNIDADE_NAO_ENCONTRADA));
        return relacaoRepository.ancestraisVigentes(unidade.getOrganizacaoId(), unidadeId, LocalDate.now());
    }

    @Override
    public java.util.Optional<UUID> unidadeSuperiorImediata(UUID unidadeId) {
        Unidade unidade = unidadeRepository.findById(unidadeId)
                .orElseThrow(() -> ErroDominio.de(CodigoErro.UNIDADE_NAO_ENCONTRADA));
        var hoje = LocalDate.now();
        return relacaoRepository.findAllByOrganizacaoIdAndTipo(unidade.getOrganizacaoId(), "SUBORDINACAO").stream()
                .filter(r -> r.getUnidadeDestinoId().equals(unidadeId) && r.vigenteEm(hoje))
                .map(r -> r.getUnidadeOrigemId())
                .findFirst();
    }

    private UnidadeInfo paraInfo(Unidade u) {
        var hoje = LocalDate.now();
        List<String> funcoes = funcaoRepository.findByUnidadeId(u.getId()).stream()
                .filter(f -> f.vigenteEm(hoje))
                .map(UnidadeFuncao::getFuncao)
                .toList();
        return new UnidadeInfo(u.getId(), u.getOrganizacaoId(), u.getTipo(), u.getNome(), u.getBairro(),
                u.getCidade(), u.getUf(), u.getSituacao(), u.getCodigoInstitucional(), u.isOperacional(), funcoes);
    }
}

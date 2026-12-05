package org.koinonia.grupos.internal.domain;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AtribuicaoRepository extends JpaRepository<Atribuicao, UUID> {

    List<Atribuicao> findByEscalaId(UUID escalaId);

    List<Atribuicao> findByEscalaIdIn(java.util.Collection<UUID> escalaIds);

    @Query("select a from Atribuicao a join Participacao p on a.participacaoId = p.id "
            + "where p.pessoaId = :pessoaId order by a.criadoEm desc")
    List<Atribuicao> findByPessoaId(@Param("pessoaId") UUID pessoaId);

    @Query("select a.resposta, count(a) from Atribuicao a join Escala e on a.escalaId = e.id "
            + "join Grupo g on e.grupoId = g.id "
            + "where g.unidadeId = :unidadeId and e.status = 'PUBLICADA' group by a.resposta")
    List<Object[]> contarPorRespostaNaUnidade(@Param("unidadeId") UUID unidadeId);

    @Query("select g.id, g.nome, count(a) from Atribuicao a join Escala e on a.escalaId = e.id "
            + "join Grupo g on e.grupoId = g.id "
            + "where g.unidadeId = :unidadeId and e.status = 'PUBLICADA' and a.resposta = 'PENDENTE' "
            + "group by g.id, g.nome")
    List<Object[]> contarPendentesPorGrupoNaUnidade(@Param("unidadeId") UUID unidadeId);

    @Query("select count(distinct e.id) from Escala e join Grupo g on e.grupoId = g.id "
            + "where g.unidadeId = :unidadeId and e.status = 'PUBLICADA'")
    long contarEscalasPublicadasNaUnidade(@Param("unidadeId") UUID unidadeId);
}

package org.koinonia.pessoas.internal.infra;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.koinonia.identidade.api.PessoasCadastroPort;
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.springframework.stereotype.Component;

/**
 * Implementa a porta que a identidade define para o cadastro de pessoas.
 * A inversão elimina o ciclo identidade <-> pessoas: pessoas já depende de
 * identidade para autorização, e a identidade passa a conhecer apenas esta porta.
 */
@Component
public class PessoasCadastroAdapter implements PessoasCadastroPort {

    private final PessoasOperacoes pessoas;

    public PessoasCadastroAdapter(PessoasOperacoes pessoas) {
        this.pessoas = pessoas;
    }

    @Override
    public void exigirPessoaCadastrada(UUID pessoaId) {
        pessoas.consultar(pessoaId);
    }

    @Override
    public UUID cadastrarComCpf(UUID unidadeId, String nome, String categoria, LocalDate inicioVigencia,
                                LocalDate dataNascimento, String email, String telefone, String cpf) {
        return pessoas.cadastrarComCpf(unidadeId, nome, categoria, inicioVigencia, dataNascimento, email,
                telefone, cpf).id();
    }

    @Override
    public Optional<UUID> localizarIdPorCpf(UUID organizacaoId, String cpf) {
        return pessoas.localizarPorCpf(organizacaoId, cpf).map(PessoasOperacoes.PessoaInfo::id);
    }

    @Override
    public void completarCpf(UUID pessoaId, UUID unidadeId, UUID organizacaoId, String cpf) {
        pessoas.completarCpf(pessoaId, unidadeId, organizacaoId, cpf);
    }

    @Override
    public boolean cpfConfere(UUID pessoaId, UUID organizacaoId, String cpf) {
        return pessoas.cpfConfere(pessoaId, organizacaoId, cpf);
    }

    @Override
    public List<UUID> unidadesVinculadas(UUID pessoaId) {
        return pessoas.unidadesVinculadas(pessoaId);
    }
}

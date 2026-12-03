package org.koinonia.pessoas.internal.domain;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PessoaRepository extends JpaRepository<Pessoa, UUID> {

    Optional<Pessoa> findByIdentificadorExterno(String identificadorExterno);

    List<Pessoa> findByNomeIgnoreCaseAndDataNascimento(String nome, LocalDate dataNascimento);
}

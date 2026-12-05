package org.koinonia.pessoas.internal.domain;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PessoaRepository extends JpaRepository<Pessoa, UUID> {

    Optional<Pessoa> findByIdentificadorExterno(String identificadorExterno);

    List<Pessoa> findByIdentificadorExternoIn(Collection<String> identificadores);

    Optional<Pessoa> findByCpfHash(String cpfHash);

    List<Pessoa> findByNomeIgnoreCaseAndDataNascimento(String nome, LocalDate dataNascimento);

    List<Pessoa> findByDataNascimentoIn(Collection<LocalDate> datas);
}

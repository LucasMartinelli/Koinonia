package org.koinonia.pessoas.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.pessoas.api.PessoasOperacoes;
import org.koinonia.pessoas.internal.app.PessoasApplicationService;
import org.koinonia.pessoas.api.PessoasOperacoes.PessoaInfo;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class PessoasController {

    private final PessoasOperacoes pessoas;
    private final PessoasApplicationService pessoasService;

    public PessoasController(PessoasOperacoes pessoas, PessoasApplicationService pessoasService) {
        this.pessoas = pessoas;
        this.pessoasService = pessoasService;
    }

    @PostMapping("/pessoas")
    @ResponseStatus(HttpStatus.CREATED)
    public PessoaResposta cadastrar(@Valid @RequestBody CadastrarPessoaRequisicao requisicao) {
        PessoaInfo info = pessoas.cadastrar(requisicao.unidadeId(), requisicao.nome(), requisicao.categoria(),
                requisicao.inicioVigencia(), requisicao.dataNascimento(), requisicao.email(), requisicao.telefone());
        return PessoaResposta.de(info);
    }

    @GetMapping("/pessoas/{id}")
    public PessoaResposta consultar(@PathVariable UUID id) {
        return PessoaResposta.de(pessoasService.consultarAutorizado(id));
    }

    @GetMapping("/unidades/{unidadeId}/pessoas")
    public List<PessoaResposta> listarDaUnidade(@PathVariable UUID unidadeId) {
        return pessoasService.listarAtivasDaUnidade(unidadeId).stream().map(PessoaResposta::de).toList();
    }

    public record CadastrarPessoaRequisicao(@NotNull UUID unidadeId, @NotBlank @Size(max = 200) String nome,
                                            @NotBlank @Size(max = 60) String categoria,
                                            @NotNull LocalDate inicioVigencia,
                                            LocalDate dataNascimento, @Email @Size(max = 320) String email,
                                            @Size(max = 30) String telefone) {
    }

    public record PessoaResposta(UUID id, String nome, LocalDate dataNascimento, String email, String telefone) {
        static PessoaResposta de(PessoaInfo p) {
            return new PessoaResposta(p.id(), p.nome(), p.dataNascimento(), p.email(), p.telefone());
        }
    }

    @GetMapping("/unidades/{unidadeId}/aniversariantes")
    public java.util.List<PessoasOperacoes.AniversarianteInfo> aniversariantes(
            @org.springframework.web.bind.annotation.PathVariable java.util.UUID unidadeId,
            @org.springframework.web.bind.annotation.RequestParam int mes) {
        return pessoas.aniversariantesDoMes(unidadeId, mes);
    }
}

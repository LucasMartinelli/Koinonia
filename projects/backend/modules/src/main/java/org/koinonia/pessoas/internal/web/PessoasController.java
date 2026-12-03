package org.koinonia.pessoas.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.identidade.api.Autorizacao;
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
    private final Autorizacao autorizacao;

    public PessoasController(PessoasOperacoes pessoas, PessoasApplicationService pessoasService,
                             Autorizacao autorizacao) {
        this.pessoas = pessoas;
        this.pessoasService = pessoasService;
        this.autorizacao = autorizacao;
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
        autorizacao.contaAtual();
        return PessoaResposta.de(pessoas.consultar(id));
    }

    @GetMapping("/unidades/{unidadeId}/pessoas")
    public List<PessoaResposta> listarDaUnidade(@PathVariable UUID unidadeId) {
        return pessoasService.listarAtivasDaUnidade(unidadeId).stream().map(PessoaResposta::de).toList();
    }

    public record CadastrarPessoaRequisicao(@NotNull UUID unidadeId, @NotBlank String nome,
                                            @NotBlank String categoria, @NotNull LocalDate inicioVigencia,
                                            LocalDate dataNascimento, String email, String telefone) {
    }

    public record PessoaResposta(UUID id, String nome, LocalDate dataNascimento, String email, String telefone) {
        static PessoaResposta de(PessoaInfo p) {
            return new PessoaResposta(p.id(), p.nome(), p.dataNascimento(), p.email(), p.telefone());
        }
    }
}

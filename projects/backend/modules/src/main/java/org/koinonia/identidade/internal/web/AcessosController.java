package org.koinonia.identidade.internal.web;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.UUID;
import org.koinonia.identidade.api.Abrangencia;
import org.koinonia.identidade.api.Papel;
import org.koinonia.identidade.internal.app.AtivacaoRateLimiter;
import org.koinonia.identidade.internal.app.CicloVidaContaService;
import org.koinonia.identidade.internal.app.CicloVidaContaService.SituacaoResultado;
import org.koinonia.identidade.internal.app.CodigoAtivacaoService;
import org.koinonia.identidade.internal.app.CodigoAtivacaoService.AtivacaoResultado;
import org.koinonia.identidade.internal.app.CodigoAtivacaoService.CodigoEmitido;
import org.koinonia.identidade.internal.app.ConcessaoAcessoService;
import org.koinonia.identidade.internal.app.ConcessaoAcessoService.ConcessaoResultado;
import org.koinonia.identidade.internal.app.PrehabilitacaoAcessoService;
import org.koinonia.identidade.internal.app.PrehabilitacaoAcessoService.PrehabilitacaoResultado;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class AcessosController {

    private final PrehabilitacaoAcessoService prehabilitacao;
    private final CodigoAtivacaoService codigos;
    private final ConcessaoAcessoService concessoes;
    private final AtivacaoRateLimiter rateLimiter;
    private final CicloVidaContaService cicloVida;

    public AcessosController(PrehabilitacaoAcessoService prehabilitacao, CodigoAtivacaoService codigos,
                             ConcessaoAcessoService concessoes, AtivacaoRateLimiter rateLimiter,
                             CicloVidaContaService cicloVida) {
        this.prehabilitacao = prehabilitacao;
        this.codigos = codigos;
        this.concessoes = concessoes;
        this.rateLimiter = rateLimiter;
        this.cicloVida = cicloVida;
    }

    @PostMapping("/unidades/{unidadeId}/pre-habilitacoes")
    @ResponseStatus(HttpStatus.CREATED)
    public PrehabilitacaoResultado prehabilitar(@PathVariable UUID unidadeId,
                                                @Valid @RequestBody PrehabilitacaoRequisicao requisicao) {
        return prehabilitacao.prehabilitar(unidadeId, requisicao.pessoaId(), requisicao.cpf(), requisicao.nome(),
                requisicao.categoria(), requisicao.inicioVigencia(), requisicao.dataNascimento(),
                requisicao.email(), requisicao.telefone());
    }

    @PostMapping("/contas/{contaId}/codigos-ativacao")
    @ResponseStatus(HttpStatus.CREATED)
    public CodigoEmitido emitirCodigo(@PathVariable UUID contaId) {
        return codigos.emitirCodigo(contaId);
    }

    @PostMapping("/publico/ativacoes")
    @ResponseStatus(HttpStatus.CREATED)
    public AtivacaoResultado ativar(@Valid @RequestBody AtivacaoRequisicao requisicao,
                                    HttpServletRequest request) {
        rateLimiter.exigirPermitido(requisicao.cpf(), request.getRemoteAddr());
        return codigos.ativar(requisicao.cpf(), requisicao.codigo());
    }

    @PostMapping("/contas/{contaId}/concessoes")
    @ResponseStatus(HttpStatus.CREATED)
    public ConcessaoResultado conceder(@PathVariable UUID contaId,
                                       @Valid @RequestBody ConcessaoRequisicao requisicao) {
        return concessoes.conceder(contaId, requisicao.papel(), requisicao.unidadeId(), requisicao.departamento(),
                requisicao.abrangencia(), requisicao.inicioVigencia(), requisicao.fimVigencia());
    }

    @PostMapping("/concessoes/{concessaoId}/renovacao")
    public ConcessaoResultado renovar(@PathVariable UUID concessaoId,
                                      @Valid @RequestBody RenovacaoRequisicao requisicao) {
        return concessoes.renovar(concessaoId, requisicao.fimVigencia());
    }

    @PostMapping("/contas/{contaId}/suspensao")
    public SituacaoResultado suspender(@PathVariable UUID contaId) {
        return cicloVida.suspender(contaId);
    }

    @PostMapping("/contas/{contaId}/reativacao")
    public SituacaoResultado reativar(@PathVariable UUID contaId) {
        return cicloVida.reativar(contaId);
    }

    @PostMapping("/contas/{contaId}/encerramento")
    public SituacaoResultado encerrar(@PathVariable UUID contaId) {
        return cicloVida.encerrar(contaId);
    }

    @PostMapping("/concessoes/{concessaoId}/revogacao")
    public ConcessaoResultado revogar(@PathVariable UUID concessaoId,
                                      @RequestBody(required = false) RevogacaoRequisicao requisicao) {
        return concessoes.revogar(concessaoId, requisicao == null ? null : requisicao.fimVigencia());
    }

    public record PrehabilitacaoRequisicao(UUID pessoaId, @NotBlank @Size(max = 20) String cpf,
                                           @Size(max = 200) String nome,
                                           @Size(max = 60) String categoria, LocalDate inicioVigencia,
                                           LocalDate dataNascimento, @Email @Size(max = 320) String email,
                                           @Size(max = 30) String telefone) {
    }

    public record AtivacaoRequisicao(@NotBlank @Size(max = 20) String cpf,
                                     @NotBlank @Size(max = 20) String codigo) {
    }

    public record ConcessaoRequisicao(@NotNull Papel papel, @NotNull UUID unidadeId,
                                      @Size(max = 100) String departamento,
                                      Abrangencia abrangencia, @NotNull LocalDate inicioVigencia,
                                      LocalDate fimVigencia) {
    }

    public record RenovacaoRequisicao(@NotNull LocalDate fimVigencia) {
    }

    public record RevogacaoRequisicao(LocalDate fimVigencia) {
    }
}

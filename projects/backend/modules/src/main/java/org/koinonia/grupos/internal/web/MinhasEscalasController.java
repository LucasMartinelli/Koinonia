package org.koinonia.grupos.internal.web;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.koinonia.grupos.internal.app.EscalasApplicationService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Projeção por caso de uso da superfície /me: devolve exatamente o que o app
 * renderiza na lista "minhas escalas" — payload diferente da visão de gestão
 * sem precisar de backend separado. A composição vive no application service.
 */
@RestController
@RequestMapping("/api/v1/me")
public class MinhasEscalasController {

    private final EscalasApplicationService escalasService;

    public MinhasEscalasController(EscalasApplicationService escalasService) {
        this.escalasService = escalasService;
    }

    @GetMapping("/escalas")
    public List<MinhaAtribuicaoResposta> minhasEscalas() {
        return escalasService.minhasEscalas().stream()
                .map(m -> new MinhaAtribuicaoResposta(m.atribuicaoId(), m.escalaId(), m.escalaTitulo(),
                        m.grupoNome(), m.inicioEm(), m.fimEm(), "PUBLICADA", m.funcao(), m.resposta(), m.versao()))
                .toList();
    }

    public record MinhaAtribuicaoResposta(UUID atribuicaoId, UUID escalaId, String escalaTitulo, String grupoNome,
                                          Instant inicioEm, Instant fimEm, String escalaStatus, String funcao,
                                          String resposta, long versao) {
    }
}

package org.koinonia.agenda.internal.web;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.koinonia.agenda.internal.app.AgendaApplicationService;
import org.koinonia.agenda.internal.app.AgendaApplicationService.AvisoVisivel;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me")
public class MeAvisosController {

    private final AgendaApplicationService service;

    public MeAvisosController(AgendaApplicationService service) {
        this.service = service;
    }

    public record AvisoCaixaResposta(UUID id, String titulo, String corpo, LocalDate validadeInicio,
                                     boolean exigeCiencia, boolean cienciaPendente) {
        static AvisoCaixaResposta de(AvisoVisivel visivel) {
            var a = visivel.aviso();
            return new AvisoCaixaResposta(a.getId(), a.getTitulo(), a.getCorpo(), a.getValidadeInicio(),
                    a.isExigeCiencia(), visivel.cienciaPendente());
        }
    }

    @GetMapping("/avisos")
    public List<AvisoCaixaResposta> caixa() {
        return service.caixaDeAvisos().stream().map(AvisoCaixaResposta::de).toList();
    }

    @PostMapping("/avisos/{avisoId}/ciencia")
    public void registrarCiencia(@PathVariable UUID avisoId) {
        service.registrarCiencia(avisoId);
    }
}

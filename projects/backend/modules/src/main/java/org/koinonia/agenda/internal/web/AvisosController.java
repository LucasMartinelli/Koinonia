package org.koinonia.agenda.internal.web;

import java.time.LocalDate;
import java.util.UUID;
import org.koinonia.agenda.api.VisibilidadeAudiencia;
import org.koinonia.agenda.internal.app.AvisosApplicationService;
import org.koinonia.agenda.internal.domain.Aviso;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class AvisosController {

    private final AvisosApplicationService service;

    public AvisosController(AvisosApplicationService service) {
        this.service = service;
    }

    public record PublicarAvisoRequisicao(String titulo, String corpo, String audiencia, boolean exigeCiencia,
                                          LocalDate validadeInicio, LocalDate validadeFim) {
    }

    public record AvisoResposta(UUID id, String titulo, String corpo, String audiencia, boolean exigeCiencia,
                                LocalDate validadeInicio, LocalDate validadeFim, String status) {
        static AvisoResposta de(Aviso a) {
            return new AvisoResposta(a.getId(), a.getTitulo(), a.getCorpo(), a.getAudiencia(),
                    a.isExigeCiencia(), a.getValidadeInicio(), a.getValidadeFim(), a.getStatus());
        }
    }

    @PostMapping("/unidades/{unidadeId}/avisos")
    @ResponseStatus(HttpStatus.CREATED)
    public AvisoResposta publicar(@PathVariable UUID unidadeId, @RequestBody PublicarAvisoRequisicao req) {
        var aviso = service.publicarAviso(unidadeId, req.titulo(), req.corpo(),
                VisibilidadeAudiencia.valueOf(req.audiencia()), req.exigeCiencia(),
                req.validadeInicio(), req.validadeFim());
        return AvisoResposta.de(aviso);
    }

    @PostMapping("/avisos/{avisoId}/revogacao")
    public AvisoResposta revogar(@PathVariable UUID avisoId) {
        return AvisoResposta.de(service.revogarAviso(avisoId));
    }
}

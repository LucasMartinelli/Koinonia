package org.koinonia.agenda.internal.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.UUID;
import org.koinonia.agenda.api.VisibilidadeAudiencia;
import org.koinonia.agenda.internal.app.AvisosApplicationService;
import org.koinonia.agenda.internal.domain.Aviso;
import org.koinonia.nucleocomum.api.erros.EnumRequisicao;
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

    public record PublicarAvisoRequisicao(@NotBlank @Size(max = 200) String titulo,
                                          @NotBlank @Size(max = 10000) String corpo,
                                          @NotBlank @Size(max = 20) String audiencia, UUID grupoId,
                                          @Size(max = 60) String departamento, boolean exigeCiencia,
                                          @NotNull LocalDate validadeInicio, LocalDate validadeFim) {
    }

    public record AvisoResposta(UUID id, String titulo, String corpo, String audiencia, UUID grupoId,
                                String departamento, boolean exigeCiencia,
                                LocalDate validadeInicio, LocalDate validadeFim, String status) {
        static AvisoResposta de(Aviso a) {
            return new AvisoResposta(a.getId(), a.getTitulo(), a.getCorpo(), a.getAudiencia(), a.getGrupoId(),
                    a.getDepartamento(), a.isExigeCiencia(), a.getValidadeInicio(), a.getValidadeFim(), a.getStatus());
        }
    }

    @PostMapping("/unidades/{unidadeId}/avisos")
    @ResponseStatus(HttpStatus.CREATED)
    public AvisoResposta publicar(@PathVariable UUID unidadeId, @Valid @RequestBody PublicarAvisoRequisicao req) {
        var aviso = service.publicarAvisoDirigido(unidadeId, req.titulo(), req.corpo(),
                EnumRequisicao.parse(VisibilidadeAudiencia.class, req.audiencia(), "audiencia"), req.grupoId(),
                req.departamento(), req.exigeCiencia(), req.validadeInicio(), req.validadeFim());
        return AvisoResposta.de(aviso);
    }

    @PostMapping("/avisos/{avisoId}/revogacao")
    public AvisoResposta revogar(@PathVariable UUID avisoId) {
        return AvisoResposta.de(service.revogarAviso(avisoId));
    }
}

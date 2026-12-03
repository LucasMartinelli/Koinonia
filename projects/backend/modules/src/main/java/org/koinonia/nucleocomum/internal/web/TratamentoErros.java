package org.koinonia.nucleocomum.internal.web;

import java.util.LinkedHashMap;
import java.util.Map;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Formato de erro do contrato: código estável, mensagem e validação por campo.
 * Nunca vaza conteúdo sensível nem stack trace no corpo da resposta.
 */
@RestControllerAdvice
public class TratamentoErros {

    private static final Logger log = LoggerFactory.getLogger(TratamentoErros.class);

    public record CorpoErro(Erro erro) {
        public record Erro(String codigo, String mensagem, Map<String, String> campos) {
        }

        static CorpoErro de(String codigo, String mensagem, Map<String, String> campos) {
            return new CorpoErro(new Erro(codigo, mensagem, campos == null ? Map.of() : campos));
        }
    }

    @ExceptionHandler(ErroDominio.class)
    ResponseEntity<CorpoErro> erroDominio(ErroDominio e) {
        return ResponseEntity.status(e.statusHttp())
                .body(CorpoErro.de(e.codigo(), e.getMessage(), e.campos()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<CorpoErro> erroValidacaoBean(MethodArgumentNotValidException e) {
        Map<String, String> campos = new LinkedHashMap<>();
        for (FieldError campo : e.getBindingResult().getFieldErrors()) {
            campos.putIfAbsent(campo.getField(), campo.getDefaultMessage() == null ? "inválido" : campo.getDefaultMessage());
        }
        return ResponseEntity.status(422).body(CorpoErro.de("VALIDACAO", "Erro de validação nos campos informados", campos));
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<CorpoErro> erroInesperado(Exception e) {
        log.error("erro inesperado na API", e);
        return ResponseEntity.status(500).body(CorpoErro.de("ERRO_INTERNO", "Erro interno inesperado", Map.of()));
    }
}

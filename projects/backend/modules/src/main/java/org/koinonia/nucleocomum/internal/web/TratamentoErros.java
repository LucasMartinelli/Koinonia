package org.koinonia.nucleocomum.internal.web;

import jakarta.servlet.http.HttpServletRequest;
import java.util.LinkedHashMap;
import java.util.Map;
import org.koinonia.nucleocomum.api.erros.CodigoErro;
import org.koinonia.nucleocomum.api.erros.ErroDominio;
import org.koinonia.nucleocomum.internal.web.erros.CorpoErro;
import org.koinonia.nucleocomum.internal.web.erros.EmissorErroHttp;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import tools.jackson.databind.exc.InvalidFormatException;
import tools.jackson.databind.exc.MismatchedInputException;
import tools.jackson.databind.exc.PropertyBindingException;
import tools.jackson.databind.exc.UnrecognizedPropertyException;

/**
 * Ponto único de conversão exceção → envelope de erro. Invariantes do motor:
 *
 * - a mensagem ao cliente vem SEMPRE do catálogo {@link CodigoErro} — texto de
 *   exceção (técnico, em inglês ou com internals) jamais é serializado;
 * - qualquer 5xx é sanitizado: sem stack trace, sem mensagem interna, sem tipo
 *   da exceção — o detalhe vai apenas para o log, correlacionado pelo id de requisição;
 * - 4xx são erros do cliente e não viram log de erro (o acesso já é observável
 *   pelo log de requisições); 5xx sempre logam stack completo;
 * - erros de parse/validação carregam campos em PT-BR usando os nomes do contrato
 *   JSON, prontos para exibição inline pelo frontend.
 */
@RestControllerAdvice
public class TratamentoErros {

    private static final Logger log = LoggerFactory.getLogger(TratamentoErros.class);

    private final EmissorErroHttp emissor;

    public TratamentoErros(EmissorErroHttp emissor) {
        this.emissor = emissor;
    }

    /** Erros de domínio já catalogados — caminho principal e preferido. */
    @ExceptionHandler(ErroDominio.class)
    ResponseEntity<CorpoErro> erroDominio(ErroDominio e, HttpServletRequest request) {
        if (e.statusHttp() >= 500) {
            log.error("erro de domínio 5xx [{}]: {}", e.codigo(), e.getMessage(), e);
        }
        return responder(e.codigo(), e.campos(), e.detalhes(), request);
    }

    /** Bean validation dos DTOs — campo a campo com os nomes do contrato. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<CorpoErro> erroValidacaoBean(MethodArgumentNotValidException e, HttpServletRequest request) {
        Map<String, String> campos = new LinkedHashMap<>();
        for (FieldError campo : e.getBindingResult().getFieldErrors()) {
            campos.putIfAbsent(campo.getField(), mensagemBeanValidation(campo));
        }
        return responder(CodigoErro.VALIDACAO, campos, null, request);
    }

    /**
     * Corpo JSON inválido traduzido para PT-BR preciso: sintaxe quebrada, tipo
     * errado em campo identificado e campo desconhecido — nunca o texto cru do parser.
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<CorpoErro> erroLeituraJson(HttpMessageNotReadableException e, HttpServletRequest request) {
        Throwable causa = causaJackson(e);
        if (causa instanceof UnrecognizedPropertyException desconhecido) {
            String campo = desconhecido.getPropertyName();
            return responder(CodigoErro.ENTRADA_INVALIDA, null,
                    Map.of("campo", campo == null ? "desconhecido" : campo,
                            "motivo", "campo não reconhecido neste recurso"), request);
        }
        if (causa instanceof InvalidFormatException formato) {
            String campo = campoDoCaminho(formato);
            Map<String, String> campos = campo == null ? null : Map.of(campo, "formato inválido para este campo");
            return responder(CodigoErro.ENTRADA_INVALIDA, campos, null, request);
        }
        if (causa instanceof PropertyBindingException vinculo) {
            String campo = vinculo.getPropertyName();
            Map<String, String> campos = campo == null ? null : Map.of(campo, "valor inválido para este campo");
            return responder(CodigoErro.ENTRADA_INVALIDA, campos, null, request);
        }
        // JSON malformado ou corpo ausente: resposta genérica amigável, sem vazar parser
        return responder(CodigoErro.ENTRADA_INVALIDA, null, null, request);
    }

    /** Parâmetro de path/query com tipo errado — ex.: UUID malformado vira 400, nunca 500. */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    ResponseEntity<CorpoErro> erroTipoParametro(MethodArgumentTypeMismatchException e, HttpServletRequest request) {
        return responder(CodigoErro.ENTRADA_INVALIDA,
                Map.of(e.getName(), "valor em formato inválido"), null, request);
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    ResponseEntity<CorpoErro> erroParametroAusente(MissingServletRequestParameterException e, HttpServletRequest request) {
        return responder(CodigoErro.ENTRADA_INVALIDA,
                Map.of(e.getParameterName(), "parâmetro obrigatório ausente"), null, request);
    }

    @ExceptionHandler(NoResourceFoundException.class)
    ResponseEntity<CorpoErro> erroRecursoInexistente(NoResourceFoundException e, HttpServletRequest request) {
        return responder(CodigoErro.NAO_ENCONTRADO, null, null, request);
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    ResponseEntity<CorpoErro> erroMetodo(HttpRequestMethodNotSupportedException e, HttpServletRequest request) {
        return responder(CodigoErro.METODO_NAO_SUPORTADO, null, null, request);
    }

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    ResponseEntity<CorpoErro> erroMidia(HttpMediaTypeNotSupportedException e, HttpServletRequest request) {
        return responder(CodigoErro.FORMATO_NAO_SUPORTADO, null, null, request);
    }

    /**
     * Violação de integridade não antecipada pelo serviço (raça de unique constraint,
     * FK inexistente). A mensagem de catálogo é honesta para todo caso — os dados
     * de fato conflitam com o estado existente — mas o log é de erro: em geral
     * indica validação de negócio faltando no serviço, que deve virar código específico.
     */
    @ExceptionHandler(org.springframework.dao.DataIntegrityViolationException.class)
    ResponseEntity<CorpoErro> erroIntegridade(org.springframework.dao.DataIntegrityViolationException e,
                                              HttpServletRequest request) {
        log.error("violação de integridade não antecipada [{}]: {}", emissor.idRequisicao(request), e.toString(), e);
        return responder(CodigoErro.CONFLITO, null, null, request);
    }

    /**
     * Última linha de defesa: qualquer exceção não tipada vira ERRO_INTERNO
     * sanitizado. O stack completo vai só para o log, sempre com id de requisição.
     */
    @ExceptionHandler(Exception.class)
    ResponseEntity<CorpoErro> erroInesperado(Exception e, HttpServletRequest request) {
        log.error("erro inesperado na API [{}]: {}", emissor.idRequisicao(request), e.toString(), e);
        return responder(CodigoErro.ERRO_INTERNO, null, null, request);
    }

    private ResponseEntity<CorpoErro> responder(CodigoErro codigo, Map<String, String> campos,
                                                Map<String, String> detalhes, HttpServletRequest request) {
        return ResponseEntity.status(codigo.statusHttp())
                .body(emissor.corpo(codigo, campos, detalhes, emissor.idRequisicao(request)));
    }

    /**
     * Desembrulha a exceção de leitura até achar a exceção do Jackson (máx. 5
     * níveis) — deserializers customizados e wrappers do Spring podem interpor
     * camadas entre a HttpMessageNotReadableException e a causa raiz.
     */
    private static Throwable causaJackson(HttpMessageNotReadableException e) {
        Throwable atual = e.getCause();
        for (int i = 0; i < 5 && atual != null; i++) {
            if (atual instanceof tools.jackson.databind.DatabindException) {
                return atual;
            }
            atual = atual.getCause();
        }
        return e.getCause();
    }

    private static String campoDoCaminho(MismatchedInputException e) {
        try {
            var caminho = e.getPath();
            if (caminho != null && !caminho.isEmpty()) {
                var ultimo = caminho.get(caminho.size() - 1);
                if (ultimo != null && ultimo.getPropertyName() != null) {
                    return ultimo.getPropertyName();
                }
            }
        } catch (RuntimeException ignorado) {
            // extração é best-effort — a resposta genérica já é adequada
        }
        return e instanceof PropertyBindingException vinculo ? vinculo.getPropertyName() : null;
    }

    /**
     * Tradução determinística pela constraint — a mensagem default do Hibernate
     * Validator JAMAIS é repassada: os templates são em inglês e uma heurística
     * de detecção sempre teria falso negativo ("numeric value out of bounds...").
     * Copy específica de campo não pertence à anotação: pertence a um CodigoErro
     * de validação lançado pelo serviço ou à tabela abaixo.
     */
    private static String mensagemBeanValidation(FieldError campo) {
        String codigoConstraint = campo.getCode() == null ? "" : campo.getCode();
        return switch (codigoConstraint) {
            case "NotNull" -> "campo obrigatório";
            case "NotBlank" -> "campo obrigatório";
            case "NotEmpty" -> "campo obrigatório";
            case "Email" -> "e-mail em formato inválido";
            case "Size" -> "tamanho fora do permitido";
            case "Pattern" -> "formato inválido";
            case "Min" -> "valor abaixo do mínimo permitido";
            case "Max" -> "valor acima do máximo permitido";
            case "Positive", "PositiveOrZero" -> "valor precisa ser positivo";
            case "Past", "PastOrPresent" -> "a data precisa estar no passado";
            case "Future", "FutureOrPresent" -> "a data precisa estar no futuro";
            default -> "valor inválido";
        };
    }
}

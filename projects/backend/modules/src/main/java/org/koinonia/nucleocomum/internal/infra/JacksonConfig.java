package org.koinonia.nucleocomum.internal.infra;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

/**
 * ObjectMapper do núcleo: usado na serialização de payloads da fila e nos handlers.
 * Registrado explicitamente porque a serialização dos jobs é invariante de
 * persistência — não pode depender da configuração web do ambiente.
 */
@Configuration
public class JacksonConfig {

    @Bean
    @Primary
    public ObjectMapper objectMapper() {
        return new ObjectMapper().registerModule(new JavaTimeModule());
    }
}

package org.koinonia.worker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

// a camada web (controllers, segurança HTTP, filtros) não pertence ao worker —
// excluída do scan; serviços/handlers de domínio seguem disponíveis para a fila.
// composição explícita no lugar de @SpringBootApplication porque o Boot 4 removeu
// excludeFilters da anotação composta
@SpringBootConfiguration
@EnableAutoConfiguration
@ComponentScan(basePackages = "org.koinonia", excludeFilters = {
        @ComponentScan.Filter(type = FilterType.REGEX,
                pattern = "org\\.koinonia\\.[a-z]+\\.internal\\.web\\..*")
})
@EntityScan("org.koinonia")
@EnableJpaRepositories("org.koinonia")
@EnableScheduling
public class KoinoniaWorkerApplication {

    public static void main(String[] args) {
        SpringApplication.run(KoinoniaWorkerApplication.class, args);
    }
}

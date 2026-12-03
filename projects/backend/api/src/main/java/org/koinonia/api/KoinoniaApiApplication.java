package org.koinonia.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "org.koinonia")
@EntityScan("org.koinonia")
@EnableJpaRepositories("org.koinonia")
public class KoinoniaApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(KoinoniaApiApplication.class, args);
    }
}

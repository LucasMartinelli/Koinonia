package org.koinonia.worker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = "org.koinonia")
@EntityScan("org.koinonia")
@EnableJpaRepositories("org.koinonia")
@EnableScheduling
public class KoinoniaWorkerApplication {

    public static void main(String[] args) {
        SpringApplication.run(KoinoniaWorkerApplication.class, args);
    }
}

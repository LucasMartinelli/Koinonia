package org.koinonia.nucleocomum.internal.infra;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.koinonia.nucleocomum.api.ArquivoStoragePort;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Adapter local de desenvolvimento: grava os arquivos em um diretório configurável.
 * A chave é normalizada para impedir travessia de diretório.
 */
@Component
@ConditionalOnProperty(name = "koinonia.arquivos.storage", havingValue = "local", matchIfMissing = true)
public class LocalArquivoStorageAdapter implements ArquivoStoragePort {

    private final Path raiz;

    public LocalArquivoStorageAdapter(@Value("${koinonia.arquivos.diretorio-local:./var/arquivos}") String diretorio) {
        this.raiz = Path.of(diretorio).toAbsolutePath().normalize();
    }

    @Override
    public void guardar(String chave, byte[] conteudo, String contentType) {
        try {
            Path destino = resolver(chave);
            Files.createDirectories(destino.getParent());
            Files.write(destino, conteudo);
        } catch (IOException e) {
            throw new UncheckedIOException("Falha ao guardar arquivo " + chave, e);
        }
    }

    @Override
    public byte[] ler(String chave) {
        try {
            return Files.readAllBytes(resolver(chave));
        } catch (IOException e) {
            throw new UncheckedIOException("Falha ao ler arquivo " + chave, e);
        }
    }

    @Override
    public boolean existe(String chave) {
        return Files.exists(resolver(chave));
    }

    private Path resolver(String chave) {
        String normalizada = chave.replace("..", "").replaceAll("^/+", "");
        Path destino = raiz.resolve(normalizada).normalize();
        if (!destino.startsWith(raiz)) {
            throw new IllegalArgumentException("Chave de arquivo inválida");
        }
        return destino;
    }
}

package org.koinonia.nucleocomum.api;

/**
 * Borda hexagonal de armazenamento de arquivos. O adapter de desenvolvimento grava
 * em disco local; o adapter R2/S3 da instância real implementa a mesma porta.
 * Chaves são opacas para os módulos — quem decide o layout é o serviço produtor.
 */
public interface ArquivoStoragePort {

    void guardar(String chave, byte[] conteudo, String contentType);

    byte[] ler(String chave);

    boolean existe(String chave);
}

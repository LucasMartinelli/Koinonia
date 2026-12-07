package org.koinonia.ministerial.internal.infra;

import tools.jackson.databind.ObjectMapper;
import tools.jackson.dataformat.yaml.YAMLMapper;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import org.koinonia.ministerial.api.ConfigMinisterialPort;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.stereotype.Component;

/**
 * Carrega o pacote ministerial de um YAML externo ao núcleo (arquivo ou classpath),
 * definido por koinonia.ministerial.configuracao. O pacote padrão é neutro e
 * fictício; a configuração real da instância vive fora do repositório do núcleo.
 */
@Component
public class YamlConfigMinisterialAdapter implements ConfigMinisterialPort {

    private static final Logger log = LoggerFactory.getLogger(YamlConfigMinisterialAdapter.class);

    private final ConfiguracaoMinisterial configuracao;

    public YamlConfigMinisterialAdapter(
            @Value("${koinonia.ministerial.configuracao:classpath:ministerial/padrao.yml}") String localizacao,
            ResourceLoader resourceLoader) {
        try {
            Resource recurso = resourceLoader.getResource(localizacao);
            ObjectMapper yaml = YAMLMapper.builder().build();
            try (InputStream entrada = recurso.getInputStream()) {
                ConfiguracaoYaml carregada = yaml.readValue(entrada, ConfiguracaoYaml.class);
                this.configuracao = new ConfiguracaoMinisterial(carregada.slug, carregada.nomeExibido,
                        carregada.tiposUnidade, carregada.categoriasVinculo, carregada.tiposGrupo,
                        carregada.departamentos, carregada.cargosEclesiasticos,
                        carregada.categoriasFinanceiras,
                        new IdentidadeVisual(carregada.identidadeVisual.corPrimaria,
                                carregada.identidadeVisual.corSecundaria,
                                carregada.identidadeVisual.familiaTipografica));
            }
            log.info("configuração ministerial carregada: {}", configuracao.slug());
        } catch (IOException e) {
            throw new IllegalStateException("Não foi possível carregar a configuração ministerial de " + localizacao, e);
        }
    }

    @Override
    public ConfiguracaoMinisterial configuracao() {
        return configuracao;
    }

    static class ConfiguracaoYaml {
        public String slug;
        public String nomeExibido;
        public List<String> tiposUnidade;
        public List<String> categoriasVinculo;
        public List<String> tiposGrupo;
        public List<String> departamentos;
        public List<String> cargosEclesiasticos;
        public List<String> categoriasFinanceiras;
        public IdentidadeVisualYaml identidadeVisual;
    }

    static class IdentidadeVisualYaml {
        public String corPrimaria;
        public String corSecundaria;
        public String familiaTipografica;
    }
}

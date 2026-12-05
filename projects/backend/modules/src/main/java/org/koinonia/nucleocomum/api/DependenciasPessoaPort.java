package org.koinonia.nucleocomum.api;

import java.util.Collection;
import java.util.Set;
import java.util.UUID;

/**
 * Porta invertida de dependências externas de pessoas: outros módulos (grupos,
 * identidade...) declaram aqui se a pessoa ganhou "vida própria" fora do cadastro
 * básico — participações em grupos, contas de acesso, etc. A reversão de importação
 * usa o conjunto agregado para preservar quem já é referenciado em outras partes
 * do sistema em vez de apagar o registro sob o pé de quem usa.
 */
public interface DependenciasPessoaPort {

    /** Subconjunto de pessoaIds que possui dependências neste módulo implementador. */
    Set<UUID> pessoasComDependencias(Collection<UUID> pessoaIds);
}

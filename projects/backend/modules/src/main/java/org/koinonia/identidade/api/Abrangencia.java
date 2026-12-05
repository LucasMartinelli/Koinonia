package org.koinonia.identidade.api;

/**
 * Alcance territorial explícito de uma concessão. Nunca é inferida pelo tipo
 * da unidade: uma secretaria em Sede Setorial só alcança subordinadas quando
 * a concessão disser isso explicitamente.
 */
public enum Abrangencia {
    SOMENTE_UNIDADE,
    UNIDADE_E_SUBORDINADAS
}

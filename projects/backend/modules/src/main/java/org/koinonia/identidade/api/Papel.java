package org.koinonia.identidade.api;

/**
 * Papéis de software concedidos por escopo. Não derivam do cargo eclesiástico:
 * uma pessoa pode ser dirigente na igreja e ter apenas papel MEMBRO no sistema,
 * ou ser secretaria sem cargo eclesiástico formal. Novos papéis entram por
 * homologação da matriz de acesso (D-0007), não por conveniência de código.
 */
public enum Papel {
    /** Administra a instância: estrutura, concessões e configuração ministerial. */
    ADMINISTRACAO,
    /** Operação de secretaria: cadastros, documentos, solicitações e escalas da unidade. */
    SECRETARIA,
    /** Direção da unidade: acompanha, aprova e decide no escopo concedido. */
    DIRIGENTE,
    /** Liderança de grupo/departamento: monta escalas e organiza participantes. */
    LIDER,
    /** Tesouraria: lançamentos, fechamentos e prestação de contas da unidade. */
    TESOUREIRO,
    /** Participante comum — ações de autoatendimento não exigem concessão. */
    MEMBRO,
    /** Suporte operacional: concessão individual, temporária e auditável (D-0007). */
    SUPORTE;

    /** Papéis privilegiados exigem evidência de segundo fator antes do uso operacional. */
    public boolean privilegiado() {
        return this == SECRETARIA || this == DIRIGENTE || this == TESOUREIRO
                || this == ADMINISTRACAO || this == SUPORTE;
    }
}

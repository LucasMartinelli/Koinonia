package org.koinonia.ebd.internal.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * Item do pedido de revistas por sala. A quantidade final é a que vale no
 * snapshot do envio; quem ajustou e quando fica registrado porque o pedido
 * é peça de compra real junto à editora.
 */
@Entity
@Table(name = "pedido_revista_item")
public class PedidoRevistaItem {

    @Id
    private UUID id;

    @Column(name = "pedido_id", nullable = false)
    private UUID pedidoId;

    @Column(name = "grupo_id", nullable = false)
    private UUID grupoId;

    @Column(nullable = false)
    private int quantidade;

    @Column(name = "ajustado_por")
    private UUID ajustadoPor;

    @Column(name = "ajustado_em")
    private Instant ajustadoEm;

    protected PedidoRevistaItem() {
    }

    public PedidoRevistaItem(UUID pedidoId, UUID grupoId, int quantidade, UUID ajustadoPor) {
        this.id = UUID.randomUUID();
        this.pedidoId = pedidoId;
        this.grupoId = grupoId;
        this.quantidade = quantidade;
        this.ajustadoPor = ajustadoPor;
        this.ajustadoEm = Instant.now();
    }

    public void ajustar(int quantidade, UUID ajustadoPor) {
        this.quantidade = quantidade;
        this.ajustadoPor = ajustadoPor;
        this.ajustadoEm = Instant.now();
    }

    public UUID getGrupoId() {
        return grupoId;
    }

    public int getQuantidade() {
        return quantidade;
    }
}

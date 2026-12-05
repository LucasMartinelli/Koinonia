import { Signal } from '@angular/core';
import { ChamadaItem, LinhaPedidoRevistas, Nomeacao, PedidoRevistas, RecessoEbd } from '../models';

export abstract class EbdRepository {
  abstract readonly chamadas: Signal<ChamadaItem[]>;
  abstract readonly recessos: Signal<RecessoEbd[]>;

  abstract chamadaDa(salaId: string, data: string): ChamadaItem | undefined;
  abstract registrarChamada(salaId: string, data: string, registros: { pessoaId: string; presente: boolean; visitante?: boolean }[], professor: string): void;
  /** Faltas consecutivas por matriculado — frequência como dado de cuidado pastoral (SPEC-F11). */
  abstract faltasConsecutivas(salaId: string): { pessoaId: string; pessoa: string; faltas: number }[];
  abstract professoresDaSala(salaId: string): Nomeacao[];
  abstract superintendentesDaEbd(unidadeId: string): Nomeacao[];
  /** Gestão da EBD é autoridade da superintendência (`ebd:gerir`), nunca iniciativa da secretaria. */
  abstract instituirProfessor(salaId: string, pessoaId: string): void;
  abstract destituirProfessor(nomeacaoId: string): void;
  abstract criarSala(unidadeId: string, nome: string, tipoRevista?: string): void;
  abstract dissolverSala(salaId: string): void;

  /** Recesso dominical é configuração da superintendência; chamadas não acontecem nesses domingos. */
  abstract recessoEm(unidadeId: string, data: string): boolean;
  abstract registrarRecesso(unidadeId: string, data: string, motivo: string): void;
  abstract removerRecesso(recessoId: string): void;

  /** Pedido de revistas: leitura derivada das matrículas ativas, com ajuste manual auditável. */
  abstract linhasPedidoRevistas(unidadeId: string, trimestre: string): LinhaPedidoRevistas[];
  abstract pedidoRevistas(unidadeId: string, trimestre: string): PedidoRevistas | undefined;
  abstract salvarQuantidadeRevista(unidadeId: string, trimestre: string, salaId: string, quantidade: number): void;
  abstract enviarPedidoRevistas(unidadeId: string, trimestre: string): void;
}

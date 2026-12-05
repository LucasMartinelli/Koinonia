import { Signal } from '@angular/core';
import { BatismoCandidatura, BatismoEdicao, DesfechoBatismo } from '../models';

export abstract class BatismoRepository {
  abstract readonly candidaturas: Signal<BatismoCandidatura[]>;
  abstract readonly edicoes: Signal<BatismoEdicao[]>;

  /** Levantar candidato é ato da Igreja local — normalmente secretaria, a pedido do pastor. */
  abstract criarCandidatura(pessoaId: string, unidadeId: string, responsavelPreparacao?: string): void;
  /** Curso pré-batismo simplificado: encontros com tema e presença. Concluir o curso não autoriza sozinho. */
  abstract registrarEncontro(candidaturaId: string, tema: string, presente: boolean): void;
  /** Validação pastoral é ato humano separado do registro de presença no curso. */
  abstract validarPreparacao(candidaturaId: string): void;
  abstract encaminharParaEdicao(candidaturaId: string, edicaoId: string): void;
  /** Reconciliação pós-cerimônia: inscritos × presentes × batizados. 'batizado' movimenta o rol e emite o certificado local. */
  abstract registrarDesfecho(edicaoId: string, candidaturaId: string, desfecho: DesfechoBatismo): void;
  abstract criarEdicao(input: Pick<BatismoEdicao, 'organizadorId' | 'data' | 'horario' | 'local'>): void;
}

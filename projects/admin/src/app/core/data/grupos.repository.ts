import { Signal } from '@angular/core';
import { GroupItem, Participacao } from '../models';

export abstract class GruposRepository {
  abstract readonly groups: Signal<GroupItem[]>;
  /** Vínculos de participação ativos, já filtrados por escopo e recorte departamental. */
  abstract readonly participacoes: Signal<Participacao[]>;
  abstract participacoesDoGrupo(grupoId: string): Participacao[];
  /** Contagem derivada dos vínculos ativos — nunca um campo armazenado (SPEC-F09). */
  abstract contagemGrupo(grupoId: string): number;
  abstract adicionarParticipacao(grupoId: string, pessoaId: string, funcao?: 'participante' | 'regente'): void;
  abstract encerrarParticipacao(participacaoId: string): void;
}

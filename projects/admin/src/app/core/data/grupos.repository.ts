import { Signal } from '@angular/core';
import { GroupItem, Nomeacao, Participacao, TipoNomeacaoColetivo } from '../models';

export abstract class GruposRepository {
  abstract readonly groups: Signal<GroupItem[]>;
  /** Vínculos de participação ativos, já filtrados por escopo e recorte departamental. */
  abstract readonly participacoes: Signal<Participacao[]>;
  abstract participacoesDoGrupo(grupoId: string): Participacao[];
  /** Nomeações ativas do coletivo — liderança, regência ou professorado conforme o tipo. */
  abstract nomeacoesDoGrupo(grupoId: string): Nomeacao[];
  /** Contagem derivada dos vínculos ativos — nunca um campo armazenado (SPEC-F09). */
  abstract contagemGrupo(grupoId: string): number;
  abstract adicionarParticipacao(grupoId: string, pessoaId: string): void;
  abstract encerrarParticipacao(participacaoId: string): void;
  /** Instituir liderança/regência de coletivo é ato pastoral (`grupos:nomear`). */
  abstract instituirNomeacaoColetivo(grupoId: string, pessoaId: string, tipo: Exclude<TipoNomeacaoColetivo, 'professor-ebd'>): void;
  abstract encerrarNomeacao(nomeacaoId: string): void;
}

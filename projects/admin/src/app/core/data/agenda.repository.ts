import { Signal } from '@angular/core';
import { EventItem, ItemGrade, PresetGrade, SerieProgramacao, TipoProgramacao } from '../models';

export abstract class AgendaRepository {
  abstract readonly events: Signal<EventItem[]>;
  /** Catálogo de tipos de programação da instância (SPEC-F14) — classificação como dados. */
  abstract readonly tiposProgramacao: Signal<TipoProgramacao[]>;
  /** Grade da unidade em escopo — o ritmo normal da Igreja, separado das ocorrências. */
  abstract readonly grade: Signal<ItemGrade[]>;
  abstract readonly presetsGrade: Signal<PresetGrade[]>;
  /** Séries/campanhas/propósitos da unidade — sequências temáticas, não ritmo permanente. */
  abstract readonly series: Signal<SerieProgramacao[]>;

  abstract createEvent(input: Pick<EventItem, 'titulo' | 'unidadeId' | 'data' | 'horario' | 'local' | 'publico'> & Partial<Pick<EventItem, 'anfitriaoUnidadeId' | 'dataFim' | 'horarioFim' | 'departamentoId' | 'tipoId' | 'observacao'>>): void;
  abstract cancelEvent(id: string): void;
  /** Exceção pontual: a ocorrência original é preservada como 'remanejado' e a substituta nasce vinculada. */
  abstract remanejarEvento(id: string, novaData: string, novoHorario: string): void;

  abstract criarItemGrade(input: Omit<ItemGrade, 'id' | 'status'>): void;
  /** Edita o item e regenera apenas ocorrências futuras ainda agendadas e não personalizadas. */
  abstract editarItemGrade(id: string, input: Partial<Omit<ItemGrade, 'id' | 'unidadeId' | 'status'>>): void;
  /** Suspender/encerrar remove as ocorrências futuras ainda agendadas e não personalizadas; reativar regenera o horizonte. */
  abstract mudarStatusItemGrade(id: string, status: ItemGrade['status']): void;
  /** Aplica preset ministerial copiando os itens para a grade da unidade — sem vínculo de sincronização. */
  abstract aplicarPresetGrade(presetId: string, unidadeId: string, itensEditados?: PresetGrade['itens']): void;

  /** Cria campanha/propósito e materializa as ocorrências do horizonte conforme a recorrência da série. */
  abstract criarSerie(input: Omit<SerieProgramacao, 'id' | 'status'>): void;
  /**
   * Encerra uma série antes do fim. O futuro materializado exige escolha explícita:
   * manter as ocorrências já publicadas ou cancelar as não personalizadas.
   */
  abstract encerrarSerie(id: string, futuras: 'manter' | 'cancelar'): void;
}

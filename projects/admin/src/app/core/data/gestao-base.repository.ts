import { Signal } from '@angular/core';
import { AuditEvent, SimulacaoMode } from '../models';

/**
 * Núcleo transversal da camada de dados da gestão: catálogos de apoio (nomes de
 * unidade/departamento), estado da simulação de rede, trilha de auditoria e o
 * reset da demonstração. Os domínios (pessoas, tesouraria, agenda…) vivem em
 * repositórios próprios; este núcleo é o que qualquer tela pode precisar.
 */
export abstract class GestaoBaseRepository {
  abstract readonly auditTrail: Signal<AuditEvent[]>;
  abstract readonly lastMutation: Signal<string>;
  abstract readonly simulacao: Signal<SimulacaoMode>;
  abstract readonly carregando: Signal<boolean>;

  abstract setSimulacao(modo: SimulacaoMode): void;

  abstract unitName(id: string): string;
  abstract departmentName(id?: string): string;
  abstract registrarAuditoria(acao: string, detalhe: string): void;
  abstract reset(): void;
}

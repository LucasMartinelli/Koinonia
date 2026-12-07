import { Provider } from '@angular/core';
import { GestaoBaseRepository } from './gestao-base.repository';
import { PessoasRepository } from './pessoas.repository';
import { SolicitacoesRepository } from './solicitacoes.repository';
import { DocumentosRepository } from './documentos.repository';
import { AgendaRepository } from './agenda.repository';
import { BatismoRepository } from './batismo.repository';
import { GruposRepository } from './grupos.repository';
import { EscalasRepository } from './escalas.repository';
import { AvisosRepository } from './avisos.repository';
import { EbdRepository } from './ebd.repository';
import { TesourariaRepository } from './tesouraria.repository';
import { AcessosRepository } from './acessos.repository';
import { AcolhimentoRepository } from './acolhimento.repository';
import { RelatoriosRepository } from './relatorios.repository';
import { MockDataService } from './mock-data.service';

export function provideMockDataRepositories(): Provider[] {
  return [
    MockDataService,
    { provide: GestaoBaseRepository, useExisting: MockDataService },
    { provide: PessoasRepository, useExisting: MockDataService },
    { provide: SolicitacoesRepository, useExisting: MockDataService },
    { provide: DocumentosRepository, useExisting: MockDataService },
    { provide: AgendaRepository, useExisting: MockDataService },
  { provide: BatismoRepository, useExisting: MockDataService },
    { provide: GruposRepository, useExisting: MockDataService },
    { provide: EscalasRepository, useExisting: MockDataService },
    { provide: AvisosRepository, useExisting: MockDataService },
    { provide: EbdRepository, useExisting: MockDataService },
    { provide: TesourariaRepository, useExisting: MockDataService },
    { provide: AcessosRepository, useExisting: MockDataService },
    { provide: AcolhimentoRepository, useExisting: MockDataService },
    { provide: RelatoriosRepository, useExisting: MockDataService },
  ];
}

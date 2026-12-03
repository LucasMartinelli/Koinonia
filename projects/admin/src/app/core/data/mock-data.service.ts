import { Injectable, computed, inject, signal } from '@angular/core';
import { AccessGrant, AuditEvent, DEPARTMENTS, DOCUMENTAL_REQUEST_TYPES, DocumentItem, EventItem, GroupItem, Nomeacao, NoticeItem, Person, PrestacaoContas, RequestItem, RolMovement, ScaleItem, SimulacaoMode, TransactionItem, UNITS } from '../models';
import { AppContextService } from '../context/app-context.service';
import { FeedbackService } from '../feedback/feedback.service';
import { GestaoDataRepository } from './gestao-data.repository';
import { Capability } from '../models';

const TODAY = '2026-12-03';

const PEOPLE_SEED: Person[] = [
  { id: 'P-0001', nome: 'Maria Exemplo da Silva', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0001', formaAdmissao: 'carta', dataAdmissao: '2024-03-17', nascimento: '1988-04-12', codigoLegado: 'ADB-104', atualizadoEm: '2026-11-28' },
  { id: 'P-0002', nome: 'João Fictício Santos', unidadeId: 'cong-esperanca', papel: 'Auxiliar', vinculo: 'membro', situacao: 'em-revisao', telefone: '(11) 90000-0002', formaAdmissao: 'batismo', dataAdmissao: '2019-08-11', codigoLegado: 'ADB-208', atualizadoEm: '2026-11-25' },
  { id: 'P-0003', nome: 'Ana Protótipo Souza', unidadeId: 'sede', papel: 'Secretária', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0003', formaAdmissao: 'aclamacao', dataAdmissao: '2018-02-04', codigoLegado: 'ADB-011', atualizadoEm: '2026-11-20' },
  { id: 'P-0004', nome: 'Pedro Demonstração Lima', unidadeId: 'cong-horebe', papel: 'Professor', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0004', formaAdmissao: 'batismo', dataAdmissao: '2020-09-06', codigoLegado: 'ADB-317', atualizadoEm: '2026-11-18' },
  { id: 'P-0005', nome: 'Luiza Simulação Costa', unidadeId: 'cong-horebe', papel: 'Membro', vinculo: 'membro', situacao: 'afastado', telefone: '(11) 90000-0005', formaAdmissao: 'carta', dataAdmissao: '2022-05-22', codigoLegado: 'ADB-411', atualizadoEm: '2026-10-31' },
  { id: 'P-0006', nome: 'Carlos Exemplo Rocha', unidadeId: 'cong-nova', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0006', formaAdmissao: 'batismo', dataAdmissao: '2017-11-19', codigoLegado: 'ADB-090', atualizadoEm: '2026-11-27' },
  { id: 'P-0007', nome: 'Rute Fictícia Nogueira', unidadeId: 'cong-betel', papel: 'Membro', vinculo: 'congregado', situacao: 'ativo', telefone: '(11) 90000-0007', dataAdmissao: '2025-01-12', atualizadoEm: '2026-11-29' },
  { id: 'P-0008', nome: 'Tiago Simulado Ferreira', unidadeId: 'cong-betel', papel: 'Auxiliar', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0008', formaAdmissao: 'batismo', dataAdmissao: '2021-07-18', codigoLegado: 'ADB-377', atualizadoEm: '2026-11-26' },
  { id: 'P-0009', nome: 'Beatriz Amostra Pires', unidadeId: 'sede', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0009', formaAdmissao: 'carta', dataAdmissao: '2023-10-01', codigoLegado: 'ADB-104', atualizadoEm: '2026-11-24' },
  { id: 'P-0010', nome: 'Marcos Modelo Teles', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'candidato-batismo', situacao: 'ativo', telefone: '(11) 90000-0010', dataAdmissao: '2026-08-30', responsavelNome: 'Responsável fictício', atualizadoEm: '2026-12-01' },
  { id: 'P-0011', nome: 'Maria Exemplo da Silva', unidadeId: 'cong-horebe', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0011', formaAdmissao: 'batismo', dataAdmissao: '2016-05-08', nascimento: '1974-10-02', codigoLegado: 'ADB-104', atualizadoEm: '2026-11-30' }
];

const REQUESTS_SEED: RequestItem[] = [
  { id: 'S-1042', tipo: 'Carta de transferência', pessoaId: 'P-0001', pessoa: 'Maria Exemplo da Silva', unidadeId: 'cong-esperanca', destinoId: 'cong-horebe', status: 'pendente', etapa: 'triagem-origem', abertura: '2026-11-29', detalhe: 'Transferência entre congregações fictícias; primeiro aprova a origem, depois o destino confirma recebimento.' },
  { id: 'S-1043', tipo: 'Declaração de vínculo', pessoaId: 'P-0002', pessoa: 'João Fictício Santos', unidadeId: 'cong-esperanca', status: 'pendente', etapa: 'triagem-origem', abertura: '2026-11-30', detalhe: 'Declaração com finalidade fictícia e conferência cadastral pendente.' },
  { id: 'S-1041', tipo: 'Carta de recomendação', pessoaId: 'P-0009', pessoa: 'Beatriz Amostra Pires', unidadeId: 'sede', status: 'aprovada', etapa: 'concluida', abertura: '2026-11-27', detalhe: 'Recomendação fictícia emitida pela secretaria autorizada.' },
  { id: 'S-1044', tipo: 'Carta de mudança', pessoaId: 'P-0004', pessoa: 'Pedro Demonstração Lima', unidadeId: 'cong-horebe', destinoId: 'cong-nova', status: 'devolvida', etapa: 'triagem-origem', abertura: '2026-11-26', detalhe: 'Mudança para outro setor fictício.', devolucao: 'Falta confirmação do endereço fictício.' },
  { id: 'S-1045', tipo: 'Ata de batismo', pessoaId: 'P-0010', pessoa: 'Marcos Modelo Teles', unidadeId: 'cong-esperanca', status: 'pendente', etapa: 'triagem-origem', abertura: '2026-12-01', detalhe: 'Batismo fictício aguardando conferência antes do ingresso no rol.' }
];

const DOCUMENTS_SEED: DocumentItem[] = [
  { id: 'D-201', tipo: 'Carta de recomendação', referenciaId: 'P-0009', referencia: 'Beatriz Amostra Pires', unidadeId: 'sede', status: 'emitido', data: '2026-11-27', numero: 'CR-2026/0007', autoridadeEmissora: 'Secretaria principal fictícia', modeloVersao: 'v1', emitidoEm: '2026-11-27', validade: '2027-02-27' },
  { id: 'D-202', tipo: 'Declaração de vínculo', referenciaId: 'P-0002', referencia: 'João Fictício Santos', solicitacaoId: 'S-1043', unidadeId: 'cong-esperanca', status: 'pendente', data: '2026-11-30', autoridadeEmissora: 'Secretaria setorial fictícia', modeloVersao: 'v1' },
  { id: 'D-203', tipo: 'Modelo de ata de batismo', referencia: 'Modelo institucional', unidadeId: 'ministerio', status: 'modelo', data: '2026-11-01', modeloVersao: 'v2' },
  { id: 'D-204', tipo: 'Carta de transferência', referenciaId: 'P-0001', referencia: 'Maria Exemplo da Silva', solicitacaoId: 'S-1042', unidadeId: 'cong-esperanca', status: 'pendente', data: '2026-11-29', autoridadeEmissora: 'Secretaria setorial fictícia', modeloVersao: 'v1' }
];

const EVENTS_SEED: EventItem[] = [
  { id: 'E-01', titulo: 'Culto de celebração', unidadeId: 'sede', data: '2026-12-06', horario: '18:00', horarioFim: '20:00', local: 'Templo central fictício', publico: 'Geral', status: 'agendado' },
  { id: 'E-02', titulo: 'Escola bíblica dominical', unidadeId: 'cong-esperanca', departamentoId: 'dep-ensino', data: '2026-12-06', horario: '09:00', horarioFim: '10:30', local: 'Templo fictício da congregação', publico: 'Geral', status: 'agendado' },
  { id: 'E-03', titulo: 'Culto de doutrina', unidadeId: 'cong-nova', data: '2026-12-09', horario: '19:30', horarioFim: '21:00', local: 'Templo fictício', publico: 'Geral', status: 'agendado' },
  { id: 'E-04', titulo: 'Reunião de líderes do setor', unidadeId: 'setor-norte', anfitriaoUnidadeId: 'sede-norte', data: '2026-12-08', horario: '19:30', horarioFim: '21:00', local: 'Sede setorial fictícia', publico: 'Liderança', status: 'agendado' },
  { id: 'E-05', titulo: 'Ensaio do grupo de louvor', unidadeId: 'cong-horebe', departamentoId: 'dep-louvor', data: '2026-12-10', horario: '20:00', horarioFim: '21:30', local: 'Templo fictício', publico: 'Equipe', status: 'agendado' },
  { id: 'E-06', titulo: 'Círculo de oração', unidadeId: 'cong-betel', departamentoId: 'dep-oracao', data: '2026-12-11', horario: '14:00', horarioFim: '16:00', local: 'Templo fictício', publico: 'Departamento', status: 'agendado' },
  { id: 'E-07', titulo: 'Culto de jovens', unidadeId: 'sede-norte', data: '2026-12-12', horario: '19:30', horarioFim: '21:30', local: 'Templo sede setorial fictício', publico: 'Jovens', status: 'agendado' },
  { id: 'E-08', titulo: 'Culto evangelístico', unidadeId: 'cong-esperanca', data: '2026-12-13', horario: '18:00', horarioFim: '20:00', local: 'Templo fictício', publico: 'Geral', status: 'agendado' },
  { id: 'E-09', titulo: 'Santa ceia', unidadeId: 'sede', data: '2026-12-14', horario: '18:00', horarioFim: '20:30', local: 'Templo central fictício', publico: 'Membros', status: 'agendado' },
  { id: 'E-10', titulo: 'Vigília fictícia', unidadeId: 'cong-horebe', data: '2026-12-19', dataFim: '2026-12-20', horario: '22:00', horarioFim: '02:00', local: 'Templo fictício', publico: 'Geral', status: 'agendado' }
];

const GROUPS_SEED: GroupItem[] = [
  { id: 'G-01', nome: 'EBD — classe fictícia adultos', departamentoId: 'dep-ensino', unidadeId: 'cong-esperanca', lider: 'Pedro Demonstração Lima', participantes: 18, dia: 'domingo' },
  { id: 'G-02', nome: 'Grupo de louvor fictício', departamentoId: 'dep-louvor', unidadeId: 'cong-horebe', lider: 'Rute Fictícia Nogueira', participantes: 9, dia: 'quinta' },
  { id: 'G-03', nome: 'Círculo de oração fictício', departamentoId: 'dep-oracao', unidadeId: 'cong-betel', lider: 'Ana Protótipo Souza', participantes: 22, dia: 'sexta' },
  { id: 'G-04', nome: 'EBD — classe fictícia jovens', departamentoId: 'dep-ensino', unidadeId: 'cong-esperanca', lider: 'João Fictício Santos', participantes: 12, dia: 'domingo' },
  { id: 'G-05', nome: 'Equipe de ação social fictícia', departamentoId: 'dep-social', unidadeId: 'sede', lider: 'Beatriz Amostra Pires', participantes: 7, dia: 'sábado' }
];

const SCALES_SEED: ScaleItem[] = [
  { id: 'ES-901', eventoId: 'E-02', evento: 'Escola bíblica dominical', funcao: 'Professor', pessoaId: 'P-0004', pessoa: 'Pedro Demonstração Lima', unidadeId: 'cong-esperanca', departamentoId: 'dep-ensino', data: '2026-12-06', status: 'confirmada', publicada: true },
  { id: 'ES-902', eventoId: 'E-05', evento: 'Ensaio do grupo de louvor', funcao: 'Regente', pessoaId: 'P-0007', pessoa: 'Rute Fictícia Nogueira', unidadeId: 'cong-horebe', departamentoId: 'dep-louvor', data: '2026-12-10', status: 'pendente', publicada: true },
  { id: 'ES-903', eventoId: 'E-08', evento: 'Culto evangelístico', funcao: 'Portaria', pessoaId: 'P-0002', pessoa: 'João Fictício Santos', unidadeId: 'cong-esperanca', data: '2026-12-13', status: 'substituicao', publicada: true },
  { id: 'ES-904', eventoId: 'E-06', evento: 'Círculo de oração', funcao: 'Coordenação', pessoaId: 'P-0003', pessoa: 'Ana Protótipo Souza', unidadeId: 'cong-betel', departamentoId: 'dep-oracao', data: '2026-12-11', status: 'pendente', publicada: true },
  { id: 'ES-905', eventoId: 'E-04', evento: 'Reunião de líderes do setor', funcao: 'Secretaria de apoio', pessoaId: 'P-0009', pessoa: 'Beatriz Amostra Pires', unidadeId: 'sede-norte', departamentoId: 'dep-ensino', data: '2026-12-08', status: 'pendente', publicada: false },
  { id: 'ES-906', eventoId: 'E-01', evento: 'Culto de celebração', funcao: 'Recepção', pessoaId: 'P-0008', pessoa: 'Tiago Simulado Ferreira', unidadeId: 'sede', data: '2026-12-06', status: 'confirmada', publicada: true }
];

const NOTICES_SEED: NoticeItem[] = [
  { id: 'A-01', titulo: 'Ensaio geral fictício', audiencia: 'Departamento', departamentoId: 'dep-louvor', unidadeId: 'cong-horebe', data: '2026-12-02', ciencia: 64 },
  { id: 'A-02', titulo: 'Reunião de secretarias fictícias', audiencia: 'Liderança', unidadeId: 'setor-norte', data: '2026-12-01', ciencia: 41 },
  { id: 'A-03', titulo: 'Campanha social fictícia', audiencia: 'Toda a instância', departamentoId: 'dep-social', unidadeId: 'ministerio', data: '2026-11-30', ciencia: 28 }
];

const TRANSACTIONS_SEED: TransactionItem[] = [
  { id: 'L-501', descricao: 'Contribuição fictícia — culto domingo', unidadeId: 'cong-esperanca', categoria: 'Dízimos e ofertas', tipo: 'entrada', valorCentavos: 125000, data: '2026-11-30', status: 'conciliado' },
  { id: 'L-502', descricao: 'Oferta fictícia — ação social', unidadeId: 'sede', categoria: 'Ofertas destinadas', tipo: 'entrada', valorCentavos: 86000, data: '2026-11-30', status: 'pendente' },
  { id: 'L-503', descricao: 'Conta de energia fictícia', unidadeId: 'cong-horebe', categoria: 'Utilidades', tipo: 'saida', valorCentavos: 42050, data: '2026-11-29', status: 'conciliado' },
  { id: 'L-504', descricao: 'Material fictício EBD', unidadeId: 'cong-esperanca', categoria: 'Ensino', tipo: 'saida', valorCentavos: 31890, data: '2026-11-28', status: 'pendente' },
  { id: 'L-505', descricao: 'Repasse recebido da sede setorial — fictício', unidadeId: 'cong-esperanca', categoria: 'Repasse interno', tipo: 'entrada', valorCentavos: 75000, data: '2026-11-27', status: 'conciliado', movimentoInterno: true, parLancamentoId: 'L-506' },
  { id: 'L-506', descricao: 'Repasse enviado à Cong. Esperança — fictício', unidadeId: 'sede-norte', categoria: 'Repasse interno', tipo: 'saida', valorCentavos: 75000, data: '2026-11-27', status: 'conciliado', movimentoInterno: true, parLancamentoId: 'L-505' },
  { id: 'L-507', descricao: 'Contribuição fictícia — Nova Aliança', unidadeId: 'cong-nova', categoria: 'Dízimos e ofertas', tipo: 'entrada', valorCentavos: 98000, data: '2026-11-30', status: 'pendente' },
  { id: 'L-508', descricao: 'Aluguel fictício do salão', unidadeId: 'cong-betel', categoria: 'Ocupação', tipo: 'saida', valorCentavos: 120000, data: '2026-11-26', status: 'conciliado' }
];

const PRESTACOES_SEED: PrestacaoContas[] = [
  { id: 'PC-01', unidadeId: 'cong-esperanca', periodo: '2026-11', competencia: '2026-11', status: 'aberta', pendencias: 1, valorEsperadoCentavos: 125000, valorRecebidoCentavos: 125000 },
  { id: 'PC-02', unidadeId: 'cong-horebe', periodo: '2026-11', competencia: '2026-11', status: 'aberta', pendencias: 0, valorEsperadoCentavos: 90000, valorRecebidoCentavos: 90000 },
  { id: 'PC-03', unidadeId: 'cong-betel', periodo: '2026-11', competencia: '2026-11', status: 'enviada', pendencias: 0, valorEsperadoCentavos: 80000, valorRecebidoCentavos: 80000, fechadaEm: '2026-12-01' },
  { id: 'PC-04', unidadeId: 'sede', periodo: '2026-11', competencia: '2026-11', status: 'aberta', pendencias: 1, valorEsperadoCentavos: 220000, valorRecebidoCentavos: 220000 },
  { id: 'PC-05', unidadeId: 'cong-nova', periodo: '2026-11', competencia: '2026-11', status: 'aberta', pendencias: 1, valorEsperadoCentavos: 98000, valorRecebidoCentavos: 98000 },
  { id: 'PC-06', unidadeId: 'sede-norte', periodo: '2026-11', competencia: '2026-11', status: 'aberta', pendencias: 0, valorEsperadoCentavos: 75000, valorRecebidoCentavos: 75000 }
];

const ACCESSES_SEED: AccessGrant[] = [
  { id: 'AC-01', pessoaId: 'P-0003', pessoa: 'Ana Protótipo Souza', papel: 'Secretaria principal', unidadeId: 'ministerio', vigenciaInicio: '2026-01-01', vigenciaFim: '2026-12-31', sensibilidade: 'normal' },
  { id: 'AC-02', pessoaId: 'P-0002', pessoa: 'João Fictício Santos', papel: 'Tesouraria local', unidadeId: 'cong-esperanca', vigenciaInicio: '2026-06-01', vigenciaFim: '2027-05-31', sensibilidade: 'restrita' },
  { id: 'AC-03', pessoaId: 'P-0004', pessoa: 'Pedro Demonstração Lima', papel: 'Coordenador de departamento', unidadeId: 'setor-norte', departamentoId: 'dep-ensino', vigenciaInicio: '2026-01-01', vigenciaFim: '2026-12-31', sensibilidade: 'normal' },
  { id: 'AC-04', pessoaId: 'P-0007', pessoa: 'Rute Fictícia Nogueira', papel: 'Líder de equipe', unidadeId: 'cong-horebe', departamentoId: 'dep-louvor', vigenciaInicio: '2026-03-01', vigenciaFim: '2027-02-28', sensibilidade: 'normal' }
];

const NOMEACOES_SEED: Nomeacao[] = [
  { id: 'N-001', pessoaId: 'P-0003', pessoa: 'Ana Protótipo Souza', funcao: 'Secretaria local', unidadeId: 'sede', inicio: '2026-01-01', autoridade: 'Dirigente fictício', },
  { id: 'N-002', pessoaId: 'P-0004', pessoa: 'Pedro Demonstração Lima', funcao: 'Coordenador setorial de ensino', unidadeId: 'setor-norte', departamentoId: 'dep-ensino', inicio: '2026-01-01', autoridade: 'Pastor setorial fictício' },
  { id: 'N-003', pessoaId: 'P-0007', pessoa: 'Rute Fictícia Nogueira', funcao: 'Líder de louvor', unidadeId: 'cong-horebe', departamentoId: 'dep-louvor', inicio: '2026-03-01', autoridade: 'Dirigente fictício', interina: true },
  { id: 'N-004', pessoaId: 'P-0002', pessoa: 'João Fictício Santos', funcao: 'Tesoureiro local', unidadeId: 'cong-esperanca', inicio: '2026-06-01', autoridade: 'Dirigente fictício' }
];

const ROL_SEED: RolMovement[] = [
  { id: 'RM-001', pessoaId: 'P-0001', tipo: 'admissao', paraUnidadeId: 'cong-esperanca', data: '2024-03-17', autoridade: 'Secretaria setorial fictícia', observacao: 'Admissão por carta — fixture' },
  { id: 'RM-002', pessoaId: 'P-0011', tipo: 'admissao', paraUnidadeId: 'cong-horebe', data: '2016-05-08', autoridade: 'Secretaria local fictícia', observacao: 'Homônima proposital para demonstrar identidade por ID' }
];

function clone<T>(items: T[]): T[] {
  return items.map(item => ({ ...item }));
}

@Injectable({ providedIn: 'root' })
export class MockDataService extends GestaoDataRepository {
  private readonly context = inject(AppContextService);
  private readonly feedback = inject(FeedbackService);

  private readonly peopleFixtures = signal(clone(PEOPLE_SEED));
  private readonly requestsFixtures = signal(clone(REQUESTS_SEED));
  private readonly documentsFixtures = signal(clone(DOCUMENTS_SEED));
  private readonly eventsFixtures = signal(clone(EVENTS_SEED));
  private readonly groupsFixtures = signal(clone(GROUPS_SEED));
  private readonly scalesFixtures = signal(clone(SCALES_SEED));
  private readonly noticesFixtures = signal(clone(NOTICES_SEED));
  private readonly transactionsFixtures = signal(clone(TRANSACTIONS_SEED));
  private readonly prestacoesFixtures = signal(clone(PRESTACOES_SEED));
  private readonly accessesFixtures = signal(clone(ACCESSES_SEED));
  private readonly auditFixtures = signal<AuditEvent[]>([]);
  private readonly rolFixtures = signal(clone(ROL_SEED));
  private readonly nomeacoesFixtures = signal(clone(NOMEACOES_SEED));

  override readonly simulacao = signal<SimulacaoMode>('normal');
  override readonly carregando = signal(false);
  private simulacaoTimer?: ReturnType<typeof setTimeout>;

  private readonly visibleUnitIds = computed(() => {
    const visible = new Set([this.context.unitId()]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const unit of UNITS) {
        if (unit.parentId && visible.has(unit.parentId) && !visible.has(unit.id)) {
          visible.add(unit.id);
          changed = true;
        }
      }
    }
    return visible;
  });

  override readonly people = computed(() => this.gate(this.peopleFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly requests = computed(() => this.gate(this.requestsFixtures().filter(item =>
    this.inScope(item.unidadeId) ||
    (item.destinoId !== undefined && item.etapa !== 'triagem-origem' && this.inScope(item.destinoId))
  )));
  override readonly documents = computed(() => this.gate(this.documentsFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly events = computed(() => this.gate(this.eventsFixtures().filter(item => this.inDistributionScope(item.unidadeId) && this.inDepartment(item.departamentoId))));
  override readonly groups = computed(() => this.gate(this.groupsFixtures().filter(item => this.inScope(item.unidadeId) && this.inDepartmentalWork(item.departamentoId))));
  override readonly scales = computed(() => this.gate(this.scalesFixtures().filter(item => this.inScope(item.unidadeId) && this.inDepartmentalWork(item.departamentoId))));
  override readonly notices = computed(() => this.gate(this.noticesFixtures().filter(item => this.inDistributionScope(item.unidadeId) && this.inDepartment(item.departamentoId))));
  override readonly transactions = computed(() => this.gate(this.transactionsFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly accesses = computed(() => this.gate(this.accessesFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly prestacoes = computed(() => this.gate(this.prestacoesFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly auditTrail = computed(() => this.auditFixtures());
  override readonly rolMovements = computed(() => this.gate(this.rolFixtures().filter(item =>
    (!item.deUnidadeId && !item.paraUnidadeId) ||
    this.inScope(item.deUnidadeId ?? '') ||
    this.inScope(item.paraUnidadeId ?? '')
  )));
  override readonly nomeacoes = computed(() => this.gate(this.nomeacoesFixtures().filter(item => this.inScope(item.unidadeId) && this.inDepartmentalWork(item.departamentoId))));

  override readonly pendingCount = computed(() => this.requests().filter(r => r.status === 'pendente').length);
  override readonly lastMutation = signal('');

  override setSimulacao(modo: SimulacaoMode): void {
    this.simulacao.set(modo);
    clearTimeout(this.simulacaoTimer);
    if (modo === 'lento') {
      this.carregando.set(true);
      this.simulacaoTimer = setTimeout(() => this.carregando.set(false), 1400);
    } else {
      this.carregando.set(false);
    }
  }

  override unitName(id: string): string {
    return UNITS.find(unit => unit.id === id)?.nome ?? id;
  }


  override departmentName(id?: string): string {
    if (!id) return 'Geral';
    return DEPARTMENTS.find(dep => dep.id === id)?.nome ?? id;
  }

  override createPerson(input: Pick<Person, 'nome' | 'telefone' | 'papel' | 'unidadeId'> & Partial<Pick<Person, 'vinculo' | 'formaAdmissao' | 'dataAdmissao' | 'codigoLegado'>>): void {
    if (this.fail('createPerson') || !this.requireScope(input.unidadeId, 'cadastrar pessoas')) return;
    if (!this.isRolUnit(input.unidadeId)) {
      this.feedback.error('Pessoas com vínculo de rol só podem ser cadastradas em congregação operacional, não em agrupamento administrativo ou ponto de pregação.');
      return;
    }
    const id = this.nextId(this.peopleFixtures(), 'P', 4);
    this.peopleFixtures.update(items => [...items, {
      ...input,
      id,
      vinculo: input.vinculo ?? 'membro',
      situacao: 'ativo',
      atualizadoEm: TODAY
    }]);
    this.rolFixtures.update(items => [...items, { id: this.nextId(items, 'RM', 3), pessoaId: id, tipo: 'admissao', paraUnidadeId: input.unidadeId, data: input.dataAdmissao ?? TODAY, autoridade: 'Cadastro manual fictício' }]);
    this.notify(`${id} cadastrada apenas em memória.`);
  }

  override importPeople(rows: Pick<Person, 'nome' | 'telefone' | 'papel' | 'unidadeId'>[]): void {
    if (this.fail('importPeople')) return;
    if (rows.some(row => !this.inScope(row.unidadeId))) {
      this.feedback.error('A importação fictícia contém unidade fora da custódia atual e foi recusada por completo.');
      return;
    }
    if (rows.some(row => !this.isRolUnit(row.unidadeId))) {
      this.feedback.error('A importação fictícia precisa destinar pessoas a uma congregação operacional com rol próprio.');
      return;
    }
    for (const row of rows) {
      const id = this.nextId(this.peopleFixtures(), 'P', 4);
      this.peopleFixtures.update(items => [...items, { ...row, id, vinculo: 'membro', situacao: 'ativo', atualizadoEm: TODAY }]);
    }
    this.notify(`${rows.length} pessoa(s) importada(s) apenas em memória; homônimos permanecem registros separados por ID.`);
  }

  override createEvent(input: Pick<EventItem, 'titulo' | 'unidadeId' | 'data' | 'horario' | 'local' | 'publico'> & Partial<Pick<EventItem, 'anfitriaoUnidadeId' | 'dataFim' | 'horarioFim' | 'departamentoId'>>): void {
    if (this.fail('createEvent')) return;
    const dataFim = input.dataFim ?? input.data;
    if (input.horarioFim && (dataFim < input.data || (dataFim === input.data && input.horarioFim <= input.horario))) {
      this.feedback.error('Término fictício inválido: use data final quando o evento atravessar a meia-noite.');
      return;
    }
    if (!this.requireScope(input.unidadeId, 'criar eventos') || (input.anfitriaoUnidadeId && !this.requireScope(input.anfitriaoUnidadeId, 'usar unidade anfitriã'))) return;
    const id = this.nextId(this.eventsFixtures(), 'E', 2);
    this.eventsFixtures.update(items => [...items, { ...input, id, anfitriaoUnidadeId: input.anfitriaoUnidadeId ?? input.unidadeId, status: 'agendado' }]);
    this.notify(`${id} criado apenas em memória; já aparece no calendário.`);
  }

  override cancelEvent(id: string): void {
    if (this.fail('cancelEvent')) return;
    const event = this.eventsFixtures().find(item => item.id === id);
    if (!event || !this.requireScope(event.unidadeId, 'cancelar este evento')) return;
    this.eventsFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'cancelado' } : item));
    this.scalesFixtures.update(items => items.map(item => item.eventoId === id ? { ...item, status: 'cancelada' } : item));
    this.notify(`${id} cancelado em memória; escalas vinculadas foram marcadas como canceladas.`);
    this.log('Cancelamento de evento', id);
  }

  override createRequest(input: Pick<RequestItem, 'tipo' | 'pessoaId' | 'unidadeId' | 'detalhe'> & Partial<Pick<RequestItem, 'destinoId'>>): void {
    if (this.fail('createRequest')) return;
    const person = this.peopleFixtures().find(item => item.id === input.pessoaId);
    if (!person) {
      this.feedback.error('Pessoa não encontrada para a solicitação fictícia.');
      return;
    }
    if (!this.requireScope(input.unidadeId, 'abrir solicitações')) return;
    if (input.destinoId) {
      const destino = UNITS.find(unit => unit.id === input.destinoId);
      if (!destino || !this.isRolUnit(destino.id)) {
        this.feedback.error('O destino fictício precisa ser uma congregação operacional com rol próprio.');
        return;
      }
    }
    const id = this.nextId(this.requestsFixtures(), 'S', 4);
    this.requestsFixtures.update(items => [{
      ...input,
      id,
      pessoa: person.nome,
      status: 'pendente',
      etapa: 'triagem-origem',
      abertura: TODAY
    }, ...items]);
    this.notify(`${id} aberta apenas em memória; etapa inicial na unidade de origem.`);
  }

  override approveRequest(id: string): void {
    if (!this.require('solicitacoes:aprovar', 'aprovar solicitações') || this.fail('approveRequest')) return;
    const request = this.requestsFixtures().find(item => item.id === id);
    if (!request) {
      this.feedback.error('Solicitação fictícia não encontrada.');
      return;
    }
    if (request.status !== 'pendente') {
      this.feedback.error(`${id} não está pendente; o ato fictício foi recusado para não duplicar aprovação.`);
      return;
    }
    const transfer = (request.tipo === 'Carta de transferência' || request.tipo === 'Carta de mudança') && request.destinoId;
    const ator = this.context.profile().label;
    const unidadeAtuante = this.context.unitId();

    if (transfer && request.etapa === 'triagem-origem') {
      if (!this.inScope(request.unidadeId)) {
        this.feedback.error('A aprovação da origem precisa ocorrer dentro da custódia da unidade de origem.');
        return;
      }
      this.requestsFixtures.update(items => items.map(item => item.id === id ? {
        ...item,
        etapa: 'aceite-destino',
        origemAprovadaEm: TODAY,
        origemAprovadaPor: ator,
        origemAprovadaUnidadeId: unidadeAtuante
      } : item));
      this.notify(`${id} aprovada pela origem; agora aguarda aceite da unidade de destino.`);
      this.log('Aprovação de origem', `${id}: ${request.pessoa} — ${ator} em ${this.unitName(unidadeAtuante)}; aguardando aceite de ${this.unitName(request.destinoId!)}`);
      return;
    }

    if (transfer && !this.inScope(request.destinoId!)) {
      this.feedback.error('O aceite precisa ocorrer dentro da custódia da unidade de destino.');
      return;
    }
    if (!transfer && !this.inScope(request.unidadeId)) {
      this.feedback.error('Esta solicitação está fora da custódia do recorte atual.');
      return;
    }

    this.requestsFixtures.update(items => items.map(item => item.id === id ? {
      ...item,
      status: 'aprovada',
      etapa: 'concluida',
      aceiteEm: transfer ? TODAY : item.aceiteEm,
      aceitePor: transfer ? ator : item.aceitePor,
      aceiteUnidadeId: transfer ? unidadeAtuante : item.aceiteUnidadeId,
      origemAprovadaEm: transfer ? item.origemAprovadaEm : TODAY,
      origemAprovadaPor: transfer ? item.origemAprovadaPor : ator,
      origemAprovadaUnidadeId: transfer ? item.origemAprovadaUnidadeId : unidadeAtuante
    } : item));
    if (transfer) {
      this.peopleFixtures.update(items => items.map(person =>
        person.id === request.pessoaId ? { ...person, unidadeId: request.destinoId!, atualizadoEm: TODAY } : person
      ));
      this.rolFixtures.update(items => [...items, {
        id: this.nextId(items, 'RM', 3),
        pessoaId: request.pessoaId,
        tipo: 'transferencia',
        deUnidadeId: request.unidadeId,
        paraUnidadeId: request.destinoId,
        data: TODAY,
        autoridade: `${ator} — ${this.unitName(unidadeAtuante)}`,
        observacao: `${id}: aceite do destino na simulação`
      }]);
      this.log('Transferência de membro', `${request.pessoa} (${request.pessoaId}) transferida de ${this.unitName(request.unidadeId)} para ${this.unitName(request.destinoId!)}`);
    }
    this.issueDocumentFor(this.requestsFixtures().find(item => item.id === id) ?? request);
    this.notify(`${id} aprovada em memória${transfer ? '; vínculo movido somente após aceite do destino' : ''}.`);
    this.log('Aprovação de solicitação', `${id} — ${request.tipo} de ${request.pessoa}`);
  }

  override returnRequest(id: string, motivo: string): void {
    if (!this.require('solicitacoes:aprovar', 'devolver solicitações') || this.fail('returnRequest')) return;
    const request = this.requestsFixtures().find(item => item.id === id);
    if (!request || request.status !== 'pendente') {
      this.feedback.error('Somente solicitações pendentes podem ser devolvidas para complementação.');
      return;
    }
    const transfer = (request.tipo === 'Carta de transferência' || request.tipo === 'Carta de mudança') && request.destinoId;
    const custodiaId = transfer && request.etapa === 'aceite-destino' ? request.destinoId! : request.unidadeId;
    if (!this.requireScope(custodiaId, 'devolver esta solicitação')) return;
    this.requestsFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'devolvida', etapa: 'triagem-origem', devolucao: motivo } : item));
    this.notify(`${id} devolvida para complementação na origem em memória.`);
    this.log('Devolução de solicitação', `${id} — motivo: ${motivo}`);
  }

  override confirmScale(id: string): void {
    if (this.fail('confirmScale')) return;
    const scale = this.scalesFixtures().find(item => item.id === id);
    if (!scale || !this.requireScope(scale.unidadeId, 'confirmar escalas')) return;
    if (scale.status === 'cancelada' || this.eventsFixtures().find(event => event.id === scale.eventoId)?.status === 'cancelado') {
      this.feedback.error('Escala vinculada a evento cancelado não pode ser confirmada.');
      return;
    }
    this.scalesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'confirmada' } : item));
    this.notify(`${id} confirmada em memória.`);
  }

  override substituteScale(id: string, substitutoPessoaId: string): void {
    if (this.fail('substituteScale')) return;
    const scale = this.scalesFixtures().find(item => item.id === id);
    const substitute = this.peopleFixtures().find(person => person.id === substitutoPessoaId);
    if (!substitute) {
      this.feedback.error('Substituto fictício não encontrado.');
      return;
    }
    if (!scale || !this.requireScope(scale.unidadeId, 'substituir escalas')) return;
    if (scale.status === 'cancelada' || this.eventsFixtures().find(event => event.id === scale.eventoId)?.status === 'cancelado') {
      this.feedback.error('Escala vinculada a evento cancelado não pode ser substituída.');
      return;
    }
    this.scalesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'substituicao', pessoaId: substitute.id, pessoa: substitute.nome } : item));
    this.notify(`${id}: ${scale?.pessoa ?? 'participante'} substituído por ${substitute.nome} apenas em memória.`);
  }

  override publishScale(id: string): void {
    if (this.fail('publishScale')) return;
    const scale = this.scalesFixtures().find(item => item.id === id);
    if (!scale || !this.requireScope(scale.unidadeId, 'publicar escalas')) return;
    if (scale.status === 'cancelada' || this.eventsFixtures().find(event => event.id === scale.eventoId)?.status === 'cancelado') {
      this.feedback.error('Escala vinculada a evento cancelado não pode ser publicada.');
      return;
    }
    this.scalesFixtures.update(items => items.map(item => item.id === id ? { ...item, publicada: true } : item));
    this.notify(`${id} publicada em memória; participantes fictícios seriam notificados.`);
  }

  override emitDocument(id: string): void {
    if (!this.require('documentos:emitir', 'emitir documentos') || this.fail('emitDocument')) return;
    const document = this.documentsFixtures().find(item => item.id === id);
    if (!document || !this.requireScope(document.unidadeId, 'emitir este documento')) return;
    const relatedRequest = document.solicitacaoId
      ? this.requestsFixtures().find(item => item.id === document.solicitacaoId)
      : document.referenciaId ? this.requestsFixtures().find(item => item.pessoaId === document.referenciaId && item.tipo === document.tipo) : undefined;
    if (relatedRequest && relatedRequest.status !== 'aprovada') {
      this.feedback.error(`Documento vinculado a ${relatedRequest.id}; a emissão depende da aprovação da solicitação, não de emissão direta.`);
      return;
    }
    this.documentsFixtures.update(items => items.map(item => item.id === id ? {
      ...item,
      status: 'emitido',
      emitidoEm: TODAY,
      numero: item.numero ?? `${item.tipo.slice(0, 2).toUpperCase()}-2026/${item.id.slice(-3)}`,
      autoridadeEmissora: item.autoridadeEmissora ?? this.context.profile().label
    } : item));
    this.notify(`${id} marcado como emitido.`);
  }

  override createNotice(input: Pick<NoticeItem, 'titulo' | 'audiencia' | 'unidadeId' | 'data'> & Partial<Pick<NoticeItem, 'departamentoId'>>): void {
    if (this.fail('createNotice') || !this.requireScope(input.unidadeId, 'publicar avisos')) return;
    const id = this.nextId(this.noticesFixtures(), 'A', 2);
    this.noticesFixtures.update(items => [{ id, ...input, ciencia: 0 }, ...items]);
    this.notify(`Aviso ${id} publicado apenas em memória — alcance ${this.unitName(input.unidadeId)} e subárvore.`);
    this.log('Aviso publicado', `${id}: ${input.titulo} (${input.audiencia})`);
  }

  override markNoticeRead(id: string): void {
    if (this.fail('markNoticeRead')) return;
    this.noticesFixtures.update(items => items.map(item => item.id === id ? { ...item, ciencia: Math.min(100, item.ciencia + 9) } : item));
    this.notify(`${id} com ciência simulada.`);
  }

  override createTransaction(input: Pick<TransactionItem, 'descricao' | 'unidadeId' | 'categoria' | 'tipo' | 'valorCentavos'>): void {
    if (!this.require('tesouraria:lancar', 'lançar valores') || this.fail('createTransaction') || !this.requireScope(input.unidadeId, 'lançar valores')) return;
    const id = this.nextId(this.transactionsFixtures(), 'L', 3);
    this.transactionsFixtures.update(items => [...items, { ...input, id, data: TODAY, status: 'pendente' }]);
    this.notify(`${id} criado apenas em memória.`);
  }

  override updateTransaction(id: string, input: Pick<TransactionItem, 'descricao' | 'categoria' | 'valorCentavos'>): void {
    if (!this.require('tesouraria:lancar', 'editar lançamentos') || this.fail('updateTransaction')) return;
    const existing = this.transactionsFixtures().find(item => item.id === id);
    if (!existing || !this.requireScope(existing.unidadeId, 'editar este lançamento')) return;
    if (existing.status === 'estornado') {
      this.feedback.error('Lançamento estornado não pode ser editado; a simulação exigiria novo lançamento ou estorno compensatório.');
      return;
    }
    if (existing.movimentoInterno) {
      this.feedback.error('Movimento interno não é editado isoladamente; estorne o par vinculado e simule novo repasse.');
      return;
    }
    this.transactionsFixtures.update(items => items.map(item => item.id === id ? { ...item, ...input } : item));
    this.notify(`Lançamento ${id} atualizado apenas em memória.`);
    this.log('Lançamento editado', `${id}: ${input.descricao}`);
  }

  override confirmTransaction(id: string): void {
    if (!this.require('tesouraria:confirmar', 'conciliar lançamentos') || this.fail('confirmTransaction')) return;
    const existing = this.transactionsFixtures().find(item => item.id === id);
    if (!existing || !this.requireScope(existing.unidadeId, 'conciliar este lançamento')) return;
    if (existing.status !== 'pendente') {
      this.feedback.error('Somente lançamentos pendentes podem ser conciliados.');
      return;
    }
    const pair = existing.parLancamentoId ? this.transactionsFixtures().find(item => item.id === existing.parLancamentoId) : undefined;
    if (pair && !this.requireScope(pair.unidadeId, 'conciliar o par interno vinculado')) return;
    this.transactionsFixtures.update(items => items.map(item => item.id === id || item.parLancamentoId === id ? { ...item, status: 'conciliado' } : item));
    this.notify(`${id} confirmado/conciliado apenas em memória${pair ? '; par interno vinculado também foi conciliado' : ''}.`);
  }

  override reverseTransaction(id: string): void {
    if (!this.require('tesouraria:estornar', 'estornar lançamentos') || this.fail('reverseTransaction')) return;
    const tx = this.transactionsFixtures().find(item => item.id === id);
    if (!tx || !this.requireScope(tx.unidadeId, 'estornar este lançamento')) return;
    if (tx.status === 'estornado') {
      this.feedback.error('Este lançamento já está estornado na simulação.');
      return;
    }
    const pair = tx.parLancamentoId ? this.transactionsFixtures().find(item => item.id === tx.parLancamentoId) : undefined;
    if (pair && !this.requireScope(pair.unidadeId, 'estornar o par interno vinculado')) return;
    this.transactionsFixtures.update(items => items.map(item => item.id === id || item.parLancamentoId === id ? { ...item, status: 'estornado' } : item));
    this.notify(`${id} estornado em memória; par interno vinculado também é estornado quando existir.`);
    this.log('Estorno de lançamento', `${id} — ${tx?.descricao ?? 'lançamento fictício'}`);
  }

  override createRepasse(input: { origemId: string; destinoId: string; valorCentavos: number }): void {
    if (!this.require('tesouraria:lancar', 'criar repasses internos') || this.fail('createRepasse')) return;
    if (input.origemId === input.destinoId) {
      this.feedback.error('Origem e destino do repasse precisam ser unidades diferentes.');
      return;
    }
    if (!this.requireScope(input.origemId, 'criar repasse a partir da origem') || !this.requireScope(input.destinoId, 'criar repasse para o destino')) return;
    const saidaId = this.nextId(this.transactionsFixtures(), 'L', 3);
    const entradaId = `L-${String(Number(saidaId.slice(2)) + 1).padStart(3, '0')}`;
    this.transactionsFixtures.update(items => [...items,
      { id: saidaId, descricao: `Repasse interno enviado para ${this.unitName(input.destinoId)}`, unidadeId: input.origemId, categoria: 'Repasse interno', tipo: 'saida', valorCentavos: input.valorCentavos, data: TODAY, status: 'pendente', movimentoInterno: true, parLancamentoId: entradaId },
      { id: entradaId, descricao: `Repasse interno recebido de ${this.unitName(input.origemId)}`, unidadeId: input.destinoId, categoria: 'Repasse interno', tipo: 'entrada', valorCentavos: input.valorCentavos, data: TODAY, status: 'pendente', movimentoInterno: true, parLancamentoId: saidaId }
    ]);
    this.notify(`Repasse interno simulado e vinculado: saída ${saidaId}, entrada ${entradaId}.`);
    this.log('Repasse entre unidades', `${this.unitName(input.origemId)} → ${this.unitName(input.destinoId)}: ${input.valorCentavos} centavos (par ${saidaId}/${entradaId})`);
  }

  override closePrestacao(id: string): void {
    if (!this.require('tesouraria:confirmar', 'enviar prestações') || this.fail('closePrestacao')) return;
    const pc = this.prestacoesFixtures().find(item => item.id === id);
    if (!pc) {
      this.feedback.error('Prestação fictícia não encontrada.');
      return;
    }
    if (!['aberta', 'devolvida', 'reaberta'].includes(pc.status)) {
      this.feedback.error(`Prestação ${id} não está em situação reenviável (${pc.status}).`);
      return;
    }
    if (!this.requireScope(pc.unidadeId, 'enviar esta prestação')) return;
    const pendentes = this.transactionsFixtures().filter(tx => tx.unidadeId === pc.unidadeId && tx.data.startsWith(pc.periodo) && tx.status === 'pendente').length;
    if (pendentes > 0) {
      this.feedback.error(`Há ${pendentes} lançamento(s) pendente(s) na unidade; a prestação fictícia não pode ser enviada.`);
      return;
    }
    this.prestacoesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'enviada', pendencias: 0, fechadaEm: TODAY, motivoDevolucao: undefined } : item));
    this.notify(`Prestação de ${this.unitName(pc.unidadeId)} enviada na simulação; aguarda homologação.`);
    this.log('Envio de prestação', `${this.unitName(pc.unidadeId)} — período ${pc.periodo}`);
  }

  override returnPrestacao(id: string, motivo: string): void {
    if (!this.require('tesouraria:homologar', 'devolver prestações') || this.fail('returnPrestacao')) return;
    const pc = this.prestacoesFixtures().find(item => item.id === id);
    if (!pc || pc.status !== 'enviada') {
      this.feedback.error('Somente prestações enviadas podem ser devolvidas pela homologação fictícia.');
      return;
    }
    if (!this.requireScope(pc.unidadeId, 'devolver esta prestação')) return;
    this.prestacoesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'devolvida', motivoDevolucao: motivo } : item));
    this.notify(`Prestação ${id} devolvida para ajuste em memória.`);
    this.log('Devolução de prestação', `${id} — ${motivo}`);
  }

  override reopenPrestacao(id: string): void {
    if (!this.require('tesouraria:confirmar', 'reabrir prestações') || this.fail('reopenPrestacao')) return;
    const pc = this.prestacoesFixtures().find(item => item.id === id);
    if (!pc || pc.status !== 'devolvida') {
      this.feedback.error('Somente uma prestação devolvida pode ser reaberta para ajuste.');
      return;
    }
    if (!this.requireScope(pc.unidadeId, 'reabrir esta prestação')) return;
    this.prestacoesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'reaberta' } : item));
    this.notify(`Prestação de ${this.unitName(pc.unidadeId)} reaberta para ajuste na simulação.`);
    this.log('Reabertura de prestação', `${this.unitName(pc.unidadeId)} — período ${pc.periodo}`);
  }

  override homologatePrestacao(id: string): void {
    if (!this.require('tesouraria:homologar', 'homologar prestações') || this.fail('homologatePrestacao')) return;
    const pc = this.prestacoesFixtures().find(item => item.id === id);
    if (!pc || pc.status !== 'enviada') {
      this.feedback.error('Somente prestações enviadas podem ser homologadas.');
      return;
    }
    if (!this.requireScope(pc.unidadeId, 'homologar esta prestação')) return;
    this.prestacoesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'homologada' } : item));
    this.notify(`Prestação de ${this.unitName(pc.unidadeId)} homologada na simulação.`);
    this.log('Homologação de prestação', `${this.unitName(pc.unidadeId)} — período ${pc.periodo}`);
  }

  override grantAccess(input: Pick<AccessGrant, 'pessoaId' | 'papel' | 'unidadeId' | 'vigenciaInicio' | 'sensibilidade'> & Partial<Pick<AccessGrant, 'departamentoId' | 'vigenciaFim'>>): void {
    if (!this.require('acessos:conceder', 'conceder acessos') || this.fail('grantAccess')) return;
    const person = this.peopleFixtures().find(item => item.id === input.pessoaId);
    if (!person) {
      this.feedback.error('Pessoa não encontrada para concessão fictícia.');
      return;
    }
    if (!this.requireScope(input.unidadeId, 'conceder este acesso')) return;
    if (input.vigenciaFim && input.vigenciaFim < input.vigenciaInicio) {
      this.feedback.error('Vigência fictícia inválida: o fim precisa ser igual ou posterior ao início.');
      return;
    }
    const id = this.nextId(this.accessesFixtures(), 'AC', 2);
    const normalized = { ...input, vigenciaFim: input.vigenciaFim || undefined };
    this.accessesFixtures.update(items => [...items, { ...normalized, pessoa: person.nome, id }]);
    this.notify(`${id} concedida em memória.`);
    this.log('Concessão de acesso', `${person.nome} (${person.id}) recebeu “${input.papel}” em ${this.unitName(input.unidadeId)} (${input.sensibilidade})`);
  }

  override revokeAccess(id: string): void {
    if (!this.require('acessos:revogar', 'revogar acessos') || this.fail('revokeAccess')) return;
    const grant = this.accessesFixtures().find(item => item.id === id);
    if (!grant || !this.requireScope(grant.unidadeId, 'revogar este acesso')) return;
    this.accessesFixtures.update(items => items.filter(item => item.id !== id));
    this.notify(`${id} revogada em memória.`);
    this.log('Revogação de acesso', `${grant?.pessoa ?? id} perdeu “${grant?.papel ?? 'papel'}” em ${grant ? this.unitName(grant.unidadeId) : 'unidade'}`);
  }

  override reset(): void {
    this.setSimulacao('normal');
    this.peopleFixtures.set(clone(PEOPLE_SEED));
    this.requestsFixtures.set(clone(REQUESTS_SEED));
    this.documentsFixtures.set(clone(DOCUMENTS_SEED));
    this.eventsFixtures.set(clone(EVENTS_SEED));
    this.groupsFixtures.set(clone(GROUPS_SEED));
    this.scalesFixtures.set(clone(SCALES_SEED));
    this.noticesFixtures.set(clone(NOTICES_SEED));
    this.transactionsFixtures.set(clone(TRANSACTIONS_SEED));
    this.prestacoesFixtures.set(clone(PRESTACOES_SEED));
    this.accessesFixtures.set(clone(ACCESSES_SEED));
    this.rolFixtures.set(clone(ROL_SEED));
    this.nomeacoesFixtures.set(clone(NOMEACOES_SEED));
    this.auditFixtures.set([]);
    this.notify('Recorte fictício redefinido para as fixtures iniciais.');
  }

  private issueDocumentFor(request: RequestItem): void {
    if (!DOCUMENTAL_REQUEST_TYPES.includes(request.tipo)) return;
    const autoridade = request.origemAprovadaPor
      ? `${request.origemAprovadaPor} — ${this.unitName(request.origemAprovadaUnidadeId ?? request.unidadeId)}`
      : `${this.context.profile().label} — ${this.unitName(this.context.unitId())}`;
    const pending = this.documentsFixtures().find(doc => doc.status === 'pendente' && (doc.solicitacaoId === request.id || (!doc.solicitacaoId && doc.tipo === request.tipo && doc.referenciaId === request.pessoaId)));
    if (pending) {
      this.documentsFixtures.update(items => items.map(doc => doc.id === pending.id ? { ...doc, status: 'emitido', data: TODAY, emitidoEm: TODAY, autoridadeEmissora: autoridade, numero: doc.numero ?? `${doc.tipo.slice(0, 2).toUpperCase()}-2026/${doc.id.slice(-3)}` } : doc));
      return;
    }
    const docId = this.nextId(this.documentsFixtures(), 'D', 3);
    this.documentsFixtures.update(items => [...items, { id: docId, tipo: request.tipo, referenciaId: request.pessoaId, referencia: request.pessoa, solicitacaoId: request.id, unidadeId: request.unidadeId, status: 'emitido', data: TODAY, emitidoEm: TODAY, numero: `${request.tipo.slice(0, 2).toUpperCase()}-2026/${docId.slice(-3)}`, autoridadeEmissora: autoridade, modeloVersao: 'v1' }]);
  }

  private gate<T>(items: T[]): T[] {
    const modo = this.simulacao();
    if (modo === 'erro' || modo === 'vazio') return [];
    return items;
  }

  private inScope(unitId: string): boolean {
    return this.visibleUnitIds().has(unitId);
  }

  private inDistributionScope(unitId: string): boolean {
    if (this.inScope(unitId)) return true;
    let current: string | undefined = this.context.unitId();
    while (current) {
      if (current === unitId) return true;
      current = UNITS.find(unit => unit.id === current)?.parentId;
    }
    return false;
  }

  private inDepartment(departamentoId?: string): boolean {
    const active = this.context.profile().departamentoId;
    return !active || !departamentoId || departamentoId === active;
  }

  private inDepartmentalWork(departamentoId?: string): boolean {
    const active = this.context.profile().departamentoId;
    return !active || departamentoId === active;
  }

  private require(capability: Capability, action: string): boolean {
    if (this.context.can(capability)) return true;
    this.feedback.error(`Perfil fictício sem autoridade para ${action}; na API real a decisão seria do servidor.`);
    return false;
  }

  private isRolUnit(unitId: string): boolean {
    const unit = UNITS.find(item => item.id === unitId);
    return unit?.tipo === 'congregacao' && unit.operacional;
  }

  private requireScope(unitId: string, action: string): boolean {
    if (this.inScope(unitId)) return true;
    this.feedback.error(`Recorte atual sem custódia para ${action}; na API real a decisão seria do servidor.`);
    return false;
  }

  private fail(_operation: string): boolean {
    if (this.simulacao() !== 'erro') return false;
    this.feedback.error('Falha simulada de escrita: nenhuma fixture foi alterada.');
    return true;
  }

  private nextId(items: readonly { id: string }[], prefix: string, pad: number): string {
    const max = items.reduce((acc, item) => {
      const num = Number(item.id.replace(`${prefix}-`, ''));
      return Number.isFinite(num) && num > acc ? num : acc;
    }, 0);
    return `${prefix}-${String(max + 1).padStart(pad, '0')}`;
  }

  private log(acao: string, detalhe: string): void {
    const event: AuditEvent = {
      id: this.nextId(this.auditFixtures(), 'TR', 3),
      data: TODAY,
      ator: `${this.context.profile().label} · ${this.context.profile().papel} em ${this.unitName(this.context.unitId())}`,
      acao,
      detalhe
    };
    this.auditFixtures.update(items => [event, ...items]);
  }

  private notify(message: string): void {
    this.lastMutation.set(message);
    this.feedback.success(message);
  }
}

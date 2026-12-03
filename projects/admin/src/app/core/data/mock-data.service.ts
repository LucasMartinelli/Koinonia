import { Injectable, computed, inject, signal } from '@angular/core';
import { AccessGrant, AuditEvent, DOCUMENTAL_REQUEST_TYPES, DocumentItem, EventItem, GroupItem, NoticeItem, Person, PrestacaoContas, RequestItem, ScaleItem, SimulacaoMode, TransactionItem } from '../models';
import { AppContextService } from '../context/app-context.service';
import { FeedbackService } from '../feedback/feedback.service';
import { GestaoDataRepository } from './gestao-data.repository';

@Injectable({ providedIn: 'root' })
export class MockDataService extends GestaoDataRepository {
  private readonly peopleFixtures = signal<Person[]>([
    { id: 'P-0001', nome: 'Maria Exemplo da Silva', unidadeId: 'cong-esperanca', papel: 'Membro', situacao: 'ativo', telefone: '(11) 90000-0001', atualizadoEm: '2026-11-28' },
    { id: 'P-0002', nome: 'João Fictício Santos', unidadeId: 'cong-esperanca', papel: 'Auxiliar', situacao: 'em-revisao', telefone: '(11) 90000-0002', atualizadoEm: '2026-11-25' },
    { id: 'P-0003', nome: 'Ana Protótipo Souza', unidadeId: 'sede', papel: 'Secretária', situacao: 'ativo', telefone: '(11) 90000-0003', atualizadoEm: '2026-11-20' },
    { id: 'P-0004', nome: 'Pedro Demonstração Lima', unidadeId: 'cong-horebe', papel: 'Professor', situacao: 'ativo', telefone: '(11) 90000-0004', atualizadoEm: '2026-11-18' },
    { id: 'P-0005', nome: 'Luiza Simulação Costa', unidadeId: 'cong-horebe', papel: 'Membro', situacao: 'afastado', telefone: '(11) 90000-0005', atualizadoEm: '2026-10-31' },
    { id: 'P-0006', nome: 'Carlos Exemplo Rocha', unidadeId: 'cong-nova', papel: 'Membro', situacao: 'ativo', telefone: '(11) 90000-0006', atualizadoEm: '2026-11-27' },
    { id: 'P-0007', nome: 'Rute Fictícia Nogueira', unidadeId: 'cong-betel', papel: 'Membro', situacao: 'ativo', telefone: '(11) 90000-0007', atualizadoEm: '2026-11-29' },
    { id: 'P-0008', nome: 'Tiago Simulado Ferreira', unidadeId: 'cong-betel', papel: 'Auxiliar', situacao: 'ativo', telefone: '(11) 90000-0008', atualizadoEm: '2026-11-26' },
    { id: 'P-0009', nome: 'Beatriz Amostra Pires', unidadeId: 'sede', papel: 'Membro', situacao: 'ativo', telefone: '(11) 90000-0009', atualizadoEm: '2026-11-24' },
    { id: 'P-0010', nome: 'Marcos Modelo Teles', unidadeId: 'cong-esperanca', papel: 'Membro', situacao: 'ativo', telefone: '(11) 90000-0010', atualizadoEm: '2026-12-01' }
  ]);

  private readonly requestsFixtures = signal<RequestItem[]>([
    { id: 'S-1042', tipo: 'Carta de transferência', pessoa: 'Maria Exemplo da Silva', unidadeId: 'cong-esperanca', status: 'pendente', abertura: '2026-11-29', detalhe: 'Transferência para outra unidade fictícia; aguardando secretaria setorial.' },
    { id: 'S-1043', tipo: 'Atualização cadastral', pessoa: 'João Fictício Santos', unidadeId: 'cong-esperanca', status: 'pendente', abertura: '2026-11-30', detalhe: 'Alteração de telefone e endereço com documentos pendentes de revisão.' },
    { id: 'S-1041', tipo: 'Declaração de vínculo', pessoa: 'Ana Protótipo Souza', unidadeId: 'sede', status: 'aprovada', abertura: '2026-11-25', detalhe: 'Declaração emitida para finalidade fictícia.' },
    { id: 'S-1039', tipo: 'Carta de recomendação', pessoa: 'Pedro Demonstração Lima', unidadeId: 'cong-horebe', status: 'devolvida', abertura: '2026-11-21', detalhe: 'Devolvida para complementar informações do líder responsável.' },
    { id: 'S-1044', tipo: 'Atualização cadastral', pessoa: 'Carlos Exemplo Rocha', unidadeId: 'cong-nova', status: 'pendente', abertura: '2026-12-01', detalhe: 'Inclusão fictícia de contato de emergência.' }
  ]);

  private readonly documentsFixtures = signal<DocumentItem[]>([
    { id: 'D-201', tipo: 'Declaração de vínculo', referencia: 'Ana Protótipo Souza', unidadeId: 'sede', status: 'emitido', data: '2026-11-25' },
    { id: 'D-202', tipo: 'Carta de transferência', referencia: 'Maria Exemplo da Silva', unidadeId: 'cong-esperanca', status: 'pendente', data: '2026-11-29' },
    { id: 'D-203', tipo: 'Modelo de ata de assembleia', referencia: 'Uso institucional', unidadeId: 'sede', status: 'modelo', data: '2026-10-05' },
    { id: 'D-204', tipo: 'Carta de recomendação', referencia: 'Pedro Demonstração Lima', unidadeId: 'cong-horebe', status: 'pendente', data: '2026-11-21' }
  ]);

  private readonly eventsFixtures = signal<EventItem[]>([
    { id: 'E-01', titulo: 'Culto de celebração', unidadeId: 'sede', data: '2026-12-06', horario: '18:00', local: 'Templo fictício', publico: 'Geral' },
    { id: 'E-02', titulo: 'Escola bíblica dominical', unidadeId: 'cong-esperanca', data: '2026-12-06', horario: '09:00', local: 'Salas fictícias', publico: 'Membros' },
    { id: 'E-03', titulo: 'Reunião de líderes do setor', unidadeId: 'setor-norte', data: '2026-12-08', horario: '19:30', local: 'Sala setorial fictícia', publico: 'Liderança' },
    { id: 'E-04', titulo: 'Ensaio do grupo de louvor', unidadeId: 'cong-horebe', data: '2026-12-10', horario: '20:00', local: 'Templo fictício', publico: 'Equipe' },
    { id: 'E-05', titulo: 'Culto de doutrina', unidadeId: 'cong-nova', data: '2026-12-09', horario: '19:30', local: 'Templo fictício', publico: 'Geral' },
    { id: 'E-06', titulo: 'Culto de família', unidadeId: 'cong-betel', data: '2026-12-13', horario: '18:00', local: 'Templo fictício', publico: 'Geral' },
    { id: 'E-07', titulo: 'Ensaio regional de louvor', unidadeId: 'setor-norte', data: '2026-12-13', horario: '16:00', local: 'Templo sede regional fictício', publico: 'Equipe' },
    { id: 'E-08', titulo: 'Assembleia fictícia de dezembro', unidadeId: 'sede', data: '2026-12-19', horario: '09:00', local: 'Salão fictício', publico: 'Membros' },
    { id: 'E-09', titulo: 'Retrospectiva fictícia de novembro', unidadeId: 'sede', data: '2026-11-28', horario: '19:00', local: 'Templo fictício', publico: 'Geral' },
    { id: 'E-10', titulo: 'Culto de ano novo fictício', unidadeId: 'sede', data: '2027-01-01', horario: '18:00', local: 'Templo fictício', publico: 'Geral' }
  ]);

  private readonly groupsFixtures = signal<GroupItem[]>([
    { id: 'G-11', nome: 'EBD — Classe fictícia A', unidadeId: 'cong-esperanca', lider: 'Pedro Demonstração Lima', participantes: 18, dia: 'Domingo' },
    { id: 'G-12', nome: 'Grupo de louvor — fictício', unidadeId: 'cong-horebe', lider: 'Luiza Simulação Costa', participantes: 9, dia: 'Quinta' },
    { id: 'G-13', nome: 'Equipe de recepção — fictícia', unidadeId: 'sede', lider: 'Ana Protótipo Souza', participantes: 12, dia: 'Rodízio' },
    { id: 'G-14', nome: 'Intercessão — fictícia', unidadeId: 'cong-nova', lider: 'Carlos Exemplo Rocha', participantes: 7, dia: 'Terça' },
    { id: 'G-15', nome: 'Louvor regional — fictício', unidadeId: 'cong-betel', lider: 'Tiago Simulado Ferreira', participantes: 11, dia: 'Sábado' }
  ]);

  private readonly scalesFixtures = signal<ScaleItem[]>([
    { id: 'ES-901', evento: 'Culto de celebração', funcao: 'Recepção', pessoa: 'Ana Protótipo Souza', unidadeId: 'sede', data: '2026-12-06', status: 'confirmada', publicada: true },
    { id: 'ES-902', evento: 'Escola bíblica dominical', funcao: 'Professor', pessoa: 'Pedro Demonstração Lima', unidadeId: 'cong-esperanca', data: '2026-12-06', status: 'pendente', publicada: true },
    { id: 'ES-903', evento: 'Culto de celebração', funcao: 'Louvor', pessoa: 'Luiza Simulação Costa', unidadeId: 'cong-horebe', data: '2026-12-06', status: 'substituicao', publicada: true },
    { id: 'ES-904', evento: 'Reunião de líderes do setor', funcao: 'Secretaria de apoio', pessoa: 'Maria Exemplo da Silva', unidadeId: 'setor-norte', data: '2026-12-08', status: 'pendente', publicada: true },
    { id: 'ES-905', evento: 'Culto de doutrina', funcao: 'Recepção', pessoa: 'Carlos Exemplo Rocha', unidadeId: 'cong-nova', data: '2026-12-09', status: 'pendente', publicada: false },
    { id: 'ES-906', evento: 'Culto de família', funcao: 'Louvor', pessoa: 'Tiago Simulado Ferreira', unidadeId: 'cong-betel', data: '2026-12-13', status: 'confirmada', publicada: true }
  ]);

  private readonly noticesFixtures = signal<NoticeItem[]>([
    { id: 'A-31', titulo: 'Revisão cadastral de dezembro', audiencia: 'Secretarias locais', unidadeId: 'sede', data: '2026-12-01', ciencia: 64 },
    { id: 'A-32', titulo: 'Ensaio especial do setor', audiencia: 'Grupos musicais', unidadeId: 'setor-norte', data: '2026-12-02', ciencia: 41 },
    { id: 'A-33', titulo: 'Preparação da prestação de contas', audiencia: 'Tesourarias', unidadeId: 'sede', data: '2026-12-03', ciencia: 18 },
    { id: 'A-34', titulo: 'Mutirão de organização do templo', audiencia: 'Membros locais', unidadeId: 'cong-nova', data: '2026-12-04', ciencia: 27 }
  ]);

  private readonly transactionsFixtures = signal<TransactionItem[]>([
    { id: 'L-501', descricao: 'Contribuição fictícia — culto domingo', unidadeId: 'cong-esperanca', categoria: 'Contribuições', tipo: 'entrada', valor: 1840.5, data: '2026-11-30', status: 'conciliado' },
    { id: 'L-502', descricao: 'Material fictício de limpeza', unidadeId: 'cong-esperanca', categoria: 'Operação', tipo: 'saida', valor: 213.9, data: '2026-12-01', status: 'pendente' },
    { id: 'L-503', descricao: 'Repasses fictícios do setor', unidadeId: 'setor-norte', categoria: 'Repasses', tipo: 'entrada', valor: 3200, data: '2026-12-01', status: 'conciliado' },
    { id: 'L-504', descricao: 'Conta de energia fictícia', unidadeId: 'sede', categoria: 'Utilidades', tipo: 'saida', valor: 890.35, data: '2026-12-02', status: 'pendente' },
    { id: 'L-505', descricao: 'Contribuição fictícia — culto terça', unidadeId: 'cong-nova', categoria: 'Contribuições', tipo: 'entrada', valor: 620, data: '2026-12-02', status: 'pendente' },
    { id: 'L-506', descricao: 'Contribuição fictícia — culto família', unidadeId: 'cong-betel', categoria: 'Contribuições', tipo: 'entrada', valor: 940, data: '2026-12-01', status: 'conciliado' },
    { id: 'L-507', descricao: 'Repasse fictício para Cong. Betel', unidadeId: 'setor-norte', categoria: 'Repasses', tipo: 'saida', valor: 500, data: '2026-12-02', status: 'conciliado' },
    { id: 'L-508', descricao: 'Repasse recebido da regional — fictício', unidadeId: 'cong-betel', categoria: 'Repasses', tipo: 'entrada', valor: 500, data: '2026-12-02', status: 'pendente' }
  ]);

  private readonly accessesFixtures = signal<AccessGrant[]>([
    { id: 'AC-01', pessoa: 'Ana Protótipo Souza', papel: 'Secretaria local', unidadeId: 'sede', vigencia: '2026-01-01 — indeterminada', sensibilidade: 'normal' },
    { id: 'AC-02', pessoa: 'Maria Exemplo da Silva', papel: 'Tesouraria local', unidadeId: 'cong-esperanca', vigencia: '2026-01-01 — 2026-12-31', sensibilidade: 'restrita' },
    { id: 'AC-03', pessoa: 'Pedro Demonstração Lima', papel: 'Professor/líder', unidadeId: 'cong-esperanca', vigencia: '2026-02-01 — indeterminada', sensibilidade: 'normal' },
    { id: 'AC-04', pessoa: 'Carlos Exemplo Rocha', papel: 'Secretaria local', unidadeId: 'cong-nova', vigencia: '2026-03-01 — 2026-12-31', sensibilidade: 'normal' }
  ]);

  private readonly prestacoesFixtures = signal<PrestacaoContas[]>([
    { id: 'PC-01', unidadeId: 'cong-esperanca', periodo: '2026-12', status: 'aberta' },
    { id: 'PC-02', unidadeId: 'cong-horebe', periodo: '2026-12', status: 'aberta' },
    { id: 'PC-03', unidadeId: 'cong-betel', periodo: '2026-12', status: 'enviada', fechadaEm: '2026-12-02' },
    { id: 'PC-04', unidadeId: 'cong-nova', periodo: '2026-12', status: 'aberta' },
    { id: 'PC-05', unidadeId: 'sede', periodo: '2026-12', status: 'aberta' },
    { id: 'PC-06', unidadeId: 'setor-norte', periodo: '2026-12', status: 'aberta' }
  ]);

  private readonly auditFixtures = signal<AuditEvent[]>([]);

  private readonly initialFixtures = {
    people: structuredClone(this.peopleFixtures()),
    requests: structuredClone(this.requestsFixtures()),
    documents: structuredClone(this.documentsFixtures()),
    events: structuredClone(this.eventsFixtures()),
    groups: structuredClone(this.groupsFixtures()),
    scales: structuredClone(this.scalesFixtures()),
    notices: structuredClone(this.noticesFixtures()),
    transactions: structuredClone(this.transactionsFixtures()),
    accesses: structuredClone(this.accessesFixtures()),
    prestacoes: structuredClone(this.prestacoesFixtures()),
    audit: structuredClone(this.auditFixtures())
  };

  private readonly context = inject(AppContextService);
  private readonly feedback = inject(FeedbackService);

  /** Mutações no modo "erro" falham com feedback — demonstra o caminho infeliz de escrita, não só o de leitura. */
  get mutationBlocked(): boolean {
    return this.simulacao() === 'erro';
  }

  private notify(message: string): void {
    if (this.mutationBlocked) {
      this.feedback.error('Falha simulada: a operação não foi aplicada porque o carregamento está em erro.');
      return;
    }
    this.lastMutation.set(message);
    this.feedback.success(message);
  }

  private fail(_operation: string): boolean {
    if (!this.mutationBlocked) return false;
    this.feedback.error('Falha simulada: a operação não foi aplicada porque o carregamento está em erro.');
    return true;
  }

  private readonly visibleUnitIds = computed(() => {
    const selectedId = this.context.unitId();
    if (selectedId === 'sede') return new Set(this.context.units.map(unit => unit.id));

    const visible = new Set([selectedId]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const unit of this.context.units) {
        if (unit.parentId && visible.has(unit.parentId) && !visible.has(unit.id)) {
          visible.add(unit.id);
          changed = true;
        }
      }
    }
    return visible;
  });

  override readonly simulacao = signal<SimulacaoMode>('normal');
  override readonly carregando = signal(false);
  private simulacaoTimer: ReturnType<typeof setTimeout> | null = null;

  override setSimulacao(modo: SimulacaoMode): void {
    if (this.simulacaoTimer) clearTimeout(this.simulacaoTimer);
    this.simulacao.set(modo);
    if (modo === 'lento') {
      this.carregando.set(true);
      this.simulacaoTimer = setTimeout(() => this.carregando.set(false), 1400);
    } else {
      this.carregando.set(false);
    }
  }

  /** Porta central dos estados simulados: erro/vazio esvaziam as coleções; latência é coberta pelo skeleton do shell. */
  private gate<T>(items: T[]): T[] {
    const modo = this.simulacao();
    if (modo === 'erro' || modo === 'vazio') return [];
    return items;
  }

  override readonly people = computed(() => this.gate(this.peopleFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly requests = computed(() => this.gate(this.requestsFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly documents = computed(() => this.gate(this.documentsFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly events = computed(() => this.gate(this.eventsFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly groups = computed(() => this.gate(this.groupsFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly scales = computed(() => this.gate(this.scalesFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly notices = computed(() => this.gate(this.noticesFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly transactions = computed(() => this.gate(this.transactionsFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly accesses = computed(() => this.gate(this.accessesFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly prestacoes = computed(() => this.gate(this.prestacoesFixtures().filter(item => this.inScope(item.unidadeId))));
  override readonly auditTrail = computed(() => this.auditFixtures());

  override readonly pendingCount = computed(() => this.requests().filter(r => r.status === 'pendente').length);
  override readonly lastMutation = signal('');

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
      data: '2026-12-03',
      ator: this.context.profile().label,
      acao,
      detalhe
    };
    this.auditFixtures.update(items => [event, ...items]);
  }

  private inScope(unitId: string): boolean {
    return this.visibleUnitIds().has(unitId);
  }

  override unitName(id: string): string {
    return ({ sede: 'Sede Central', 'setor-norte': 'Regional Norte', 'cong-esperanca': 'Cong. Esperança', 'cong-horebe': 'Monte Horebe', 'cong-betel': 'Cong. Betel', 'setor-sul': 'Regional Sul', 'cong-nova': 'Nova Aliança' } as Record<string,string>)[id] ?? id;
  }

  override createPerson(input: Pick<Person, 'nome' | 'telefone' | 'papel' | 'unidadeId'>): void {
    if (this.fail('createPerson')) return;
    const id = `P-${String(this.peopleFixtures().length + 1).padStart(4, '0')}`;
    this.peopleFixtures.update(items => [...items, {
      ...input,
      id,
      situacao: 'ativo',
      atualizadoEm: '2026-12-03'
    }]);
    this.notify(`${id} cadastrada apenas em memória.`);
  }

  override importPeople(rows: Pick<Person, 'nome' | 'telefone' | 'papel' | 'unidadeId'>[]): void {
    if (this.fail('importPeople')) return;
    let count = 0;
    for (const row of rows) {
      const id = this.nextId(this.peopleFixtures(), 'P', 4);
      this.peopleFixtures.update(items => [...items, { ...row, id, situacao: 'ativo', atualizadoEm: '2026-12-03' }]);
      count += 1;
    }
    this.notify(`${count} pessoa(s) importada(s) apenas em memória na simulação de importação.`);
  }

  override createEvent(input: Pick<EventItem, 'titulo' | 'unidadeId' | 'data' | 'horario' | 'local' | 'publico'>): void {
    if (this.fail('createEvent')) return;
    const id = this.nextId(this.eventsFixtures(), 'E', 2);
    this.eventsFixtures.update(items => [...items, { ...input, id }]);
    this.notify(`${id} criado apenas em memória; já aparece no calendário.`);
  }

  override createRequest(input: Pick<RequestItem, 'tipo' | 'pessoa' | 'unidadeId' | 'detalhe' | 'destinoId'>): void {
    if (this.fail('createRequest')) return;
    const id = this.nextId(this.requestsFixtures(), 'S', 4);
    this.requestsFixtures.update(items => [{
      ...input,
      id,
      status: 'pendente',
      abertura: '2026-12-03'
    }, ...items]);
    this.notify(`${id} aberta apenas em memória; já aparece na fila de solicitações.`);
  }

  override approveRequest(id: string): void {
    if (this.fail('approveRequest')) return;
    const request = this.requestsFixtures().find(item => item.id === id);
    this.requestsFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'aprovada' } : item));
    if (request?.tipo === 'Carta de transferência' && request.destinoId) {
      this.peopleFixtures.update(items => items.map(person =>
        person.nome === request.pessoa ? { ...person, unidadeId: request.destinoId!, atualizadoEm: '2026-12-03' } : person
      ));
      this.log('Transferência de membro', `${request.pessoa} transferida de ${this.unitName(request.unidadeId)} para ${this.unitName(request.destinoId)} (simulação)`);
    }
    if (request && DOCUMENTAL_REQUEST_TYPES.includes(request.tipo)) {
      const pending = this.documentsFixtures().find(doc => doc.status === 'pendente' && doc.tipo === request.tipo && doc.referencia === request.pessoa);
      if (pending) {
        this.documentsFixtures.update(items => items.map(doc => doc.id === pending.id ? { ...doc, status: 'emitido', data: '2026-12-03' } : doc));
        this.notify(`${id} aprovada em memória; ${pending.id} marcado como emitido.`);
      } else {
        const docId = this.nextId(this.documentsFixtures(), 'D', 3);
        this.documentsFixtures.update(items => [...items, { id: docId, tipo: request.tipo, referencia: request.pessoa, unidadeId: request.unidadeId, status: 'emitido', data: '2026-12-03' }]);
        this.notify(`${id} aprovada em memória; documento ${docId} emitido na simulação.`);
      }
    } else {
      this.notify(`${id} aprovada em memória.`);
    }
    this.log('Aprovação de solicitação', `${id} — ${request?.tipo ?? 'trâmite'} de ${request?.pessoa ?? 'pessoa fictícia'}`);
  }

  override returnRequest(id: string, motivo: string): void {
    if (this.fail('returnRequest')) return;
    this.requestsFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'devolvida', devolucao: motivo } : item));
    this.notify(`${id} devolvida para complementação em memória.`);
    this.log('Devolução de solicitação', `${id} — motivo: ${motivo}`);
  }

  override confirmScale(id: string): void {
    if (this.fail('confirmScale')) return;
    this.scalesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'confirmada' } : item));
    this.notify(`${id} confirmada em memória.`);
  }

  override substituteScale(id: string, substituto: string): void {
    if (this.fail('substituteScale')) return;
    const scale = this.scalesFixtures().find(item => item.id === id);
    this.scalesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'substituicao', pessoa: substituto } : item));
    this.notify(`${id}: ${scale?.pessoa ?? 'participante'} substituído por ${substituto} apenas em memória.`);
  }

  override publishScale(id: string): void {
    if (this.fail('publishScale')) return;
    this.scalesFixtures.update(items => items.map(item => item.id === id ? { ...item, publicada: true } : item));
    this.notify(`${id} publicada em memória; participantes fictícios seriam notificados.`);
  }

  override emitDocument(id: string): void {
    if (this.fail('emitDocument')) return;
    this.documentsFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'emitido' } : item));
    this.notify(`${id} marcado como emitido.`);
  }

  override createNotice(input: Pick<NoticeItem, 'titulo' | 'audiencia' | 'unidadeId' | 'data'>): void {
    if (this.fail('createNotice')) return;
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

  override createTransaction(input: Pick<TransactionItem, 'descricao' | 'unidadeId' | 'categoria' | 'tipo' | 'valor'>): void {
    if (this.fail('createTransaction')) return;
    const id = this.nextId(this.transactionsFixtures(), 'L', 3);
    this.transactionsFixtures.update(items => [...items, {
      ...input,
      id,
      data: '2026-12-03',
      status: 'pendente'
    }]);
    this.notify(`${id} criado apenas em memória.`);
  }

  override updateTransaction(id: string, input: Pick<TransactionItem, 'descricao' | 'categoria' | 'valor'>): void {
    if (this.fail('updateTransaction')) return;
    this.transactionsFixtures.update(items => items.map(item => item.id === id && item.status !== 'estornado' ? { ...item, ...input } : item));
    this.notify(`Lançamento ${id} atualizado apenas em memória.`);
    this.log('Lançamento editado', `${id}: ${input.descricao}`);
  }

  override confirmTransaction(id: string): void {
    if (this.fail('confirmTransaction')) return;
    this.transactionsFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'conciliado' } : item));
    this.notify(`${id} confirmado/conciliado apenas em memória.`);
  }

  override reverseTransaction(id: string): void {
    if (this.fail('reverseTransaction')) return;
    const tx = this.transactionsFixtures().find(item => item.id === id);
    this.transactionsFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'estornado' } : item));
    this.notify(`${id} estornado em memória; sai dos totais do painel e da prestação.`);
    this.log('Estorno de lançamento', `${id} — ${tx?.descricao ?? 'lançamento fictício'}`);
  }

  override createRepasse(input: { origemId: string; destinoId: string; valor: number }): void {
    if (this.fail('createRepasse')) return;
    const saidaId = this.nextId(this.transactionsFixtures(), 'L', 3);
    this.transactionsFixtures.update(items => [...items, {
      id: saidaId,
      descricao: `Repasse fictício para ${this.unitName(input.destinoId)}`,
      unidadeId: input.origemId,
      categoria: 'Repasses',
      tipo: 'saida',
      valor: input.valor,
      data: '2026-12-03',
      status: 'pendente'
    }]);
    const entradaId = this.nextId(this.transactionsFixtures(), 'L', 3);
    this.transactionsFixtures.update(items => [...items, {
      id: entradaId,
      descricao: `Repasse recebido de ${this.unitName(input.origemId)} — fictício`,
      unidadeId: input.destinoId,
      categoria: 'Repasses',
      tipo: 'entrada',
      valor: input.valor,
      data: '2026-12-03',
      status: 'pendente'
    }]);
    this.notify(`Repasse simulado: saída ${saidaId} em ${this.unitName(input.origemId)} e entrada ${entradaId} em ${this.unitName(input.destinoId)}.`);
    this.log('Repasse entre unidades', `${this.unitName(input.origemId)} → ${this.unitName(input.destinoId)}: ${input.valor} (par ${saidaId}/${entradaId})`);
  }

  override closePrestacao(id: string): void {
    if (this.fail('closePrestacao')) return;
    this.prestacoesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'enviada', fechadaEm: '2026-12-03' } : item));
    const pc = this.prestacoesFixtures().find(item => item.id === id);
    this.notify(`Prestação de ${pc ? this.unitName(pc.unidadeId) : id} enviada na simulação; aguarda homologação regional.`);
    this.log('Envio de prestação', `${pc ? this.unitName(pc.unidadeId) : id} — período ${pc?.periodo ?? 'fictício'}`);
  }

  override homologatePrestacao(id: string): void {
    if (this.fail('homologatePrestacao')) return;
    this.prestacoesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'homologada' } : item));
    const pc = this.prestacoesFixtures().find(item => item.id === id);
    this.notify(`Prestação de ${pc ? this.unitName(pc.unidadeId) : id} homologada na simulação.`);
    this.log('Homologação de prestação', `${pc ? this.unitName(pc.unidadeId) : id} — período ${pc?.periodo ?? 'fictício'}`);
  }

  override grantAccess(input: Pick<AccessGrant, 'pessoa' | 'papel' | 'unidadeId' | 'vigencia' | 'sensibilidade'>): void {
    if (this.fail('grantAccess')) return;
    const id = this.nextId(this.accessesFixtures(), 'AC', 2);
    this.accessesFixtures.update(items => [...items, { ...input, id }]);
    this.notify(`${id} concedida em memória.`);
    this.log('Concessão de acesso', `${input.pessoa} recebeu “${input.papel}” em ${this.unitName(input.unidadeId)} (${input.sensibilidade})`);
  }

  override revokeAccess(id: string): void {
    if (this.fail('revokeAccess')) return;
    const grant = this.accessesFixtures().find(item => item.id === id);
    this.accessesFixtures.update(items => items.filter(item => item.id !== id));
    this.notify(`${id} revogada em memória.`);
    this.log('Revogação de acesso', `${grant?.pessoa ?? id} perdeu “${grant?.papel ?? 'papel'}” em ${grant ? this.unitName(grant.unidadeId) : 'unidade'}`);
  }

  override reset(): void {
    this.setSimulacao('normal');
    this.peopleFixtures.set(structuredClone(this.initialFixtures.people));
    this.requestsFixtures.set(structuredClone(this.initialFixtures.requests));
    this.documentsFixtures.set(structuredClone(this.initialFixtures.documents));
    this.eventsFixtures.set(structuredClone(this.initialFixtures.events));
    this.groupsFixtures.set(structuredClone(this.initialFixtures.groups));
    this.scalesFixtures.set(structuredClone(this.initialFixtures.scales));
    this.noticesFixtures.set(structuredClone(this.initialFixtures.notices));
    this.transactionsFixtures.set(structuredClone(this.initialFixtures.transactions));
    this.accessesFixtures.set(structuredClone(this.initialFixtures.accesses));
    this.prestacoesFixtures.set(structuredClone(this.initialFixtures.prestacoes));
    this.auditFixtures.set(structuredClone(this.initialFixtures.audit));
    this.notify('Estado mockado redefinido para as fixtures iniciais.');
  }
}

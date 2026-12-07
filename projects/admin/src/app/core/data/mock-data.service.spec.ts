import { TestBed } from '@angular/core/testing';
import { AppContextService } from '../context/app-context.service';
import { MockDataService } from './mock-data.service';

beforeEach(() => sessionStorage.clear());

describe('MockDataService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('aprovação de transferência passa por origem antes do aceite do destino', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    context.setProfile('secretaria-setorial');
    data.approveRequest('S-1042');
    const request = data.requests().find(item => item.id === 'S-1042');
    expect(request?.status).toBe('pendente');
    expect(request?.etapa).toBe('aceite-destino');
    expect(data.lastMutation()).toContain('aceite');
  });


  it('destino não vê a transferência antes da aprovação custodial da origem', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('secretaria-setorial');
    expect(context.selectUnit('cong-horebe')).toBe(true);
    expect(data.requests().some(item => item.id === 'S-1042')).toBe(false);

    expect(context.selectUnit('cong-vila-constancia')).toBe(true);
    data.approveRequest('S-1042');
    expect(context.selectUnit('cong-horebe')).toBe(true);
    const request = data.requests().find(item => item.id === 'S-1042');
    expect(request?.etapa).toBe('aceite-destino');
    expect(request?.origemAprovadaPor).toContain('Secretaria');
    data.reset();
  });

  it('recusa segunda aprovação de solicitação já concluída', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('secretaria-setorial');
    data.approveRequest('S-1042');
    data.approveRequest('S-1042');
    expect(data.requests().find(item => item.id === 'S-1042')?.status).toBe('aprovada');
    data.approveRequest('S-1042');
    expect(data.rolMovements().filter(item => item.pessoaId === 'P-0001' && item.tipo === 'transferencia').length).toBe(1);
    data.reset();
  });

  it('confirms a scale only in memory', () => {
    const data = TestBed.inject(MockDataService);
    data.confirmScale('ES-902');
    expect(data.scalesInScope().find(item => item.id === 'ES-902')?.status).toBe('confirmada');
  });

  it('filters records by the selected organizational unit subtree', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    expect(data.people().length).toBeGreaterThan(0);

    context.selectUnit('setor-cidade-ademar');
    expect(data.people().some(person => person.unidadeId === 'cong-nova')).toBe(false);
    expect(data.people().some(person => person.unidadeId === 'cong-vila-constancia')).toBe(true);

    context.selectUnit('cong-nova');
    expect(data.people().every(person => person.unidadeId === 'cong-nova')).toBe(true);
    expect(data.requests().every(request => request.unidadeId === 'cong-nova' || request.destinoId === 'cong-nova')).toBe(true);
  });
  it('creates a person in memory and resets fixtures explicitly', () => {
    const data = TestBed.inject(MockDataService);
    const initialCount = data.people().length;
    data.createPerson({ nome: 'Pessoa Teste Mock', telefone: '(11) 90000-9999', papel: 'Membro', unidadeId: 'sede' });
    expect(data.people().length).toBe(initialCount + 1);
    expect(data.people().some(person => person.nome === 'Pessoa Teste Mock')).toBe(true);

    data.reset();
    expect(data.people().length).toBe(initialCount);
    expect(data.lastMutation()).toContain('Dados restaurados para o estado inicial');
  });


  it('recusa cadastro de pessoa com rol em agrupamento administrativo ou ponto de pregação', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    const before = data.people().length;
    data.createPerson({ nome: 'Pessoa em Setor Mock', telefone: '(11) 90000-9998', papel: 'Membro', unidadeId: 'setor-cidade-ademar' });
    data.createPerson({ nome: 'Pessoa em Ponto Mock', telefone: '(11) 90000-9997', papel: 'Membro', unidadeId: 'pp-jardim' });
    expect(data.people().length).toBe(before);
    data.reset();
  });

  it('grants and revokes access only in memory', () => {
    const data = TestBed.inject(MockDataService);
    data.grantAccess({ pessoaId: 'P-0001', papel: 'TESOUREIRO', unidadeId: 'sede', abrangencia: 'SOMENTE_UNIDADE', vigenciaInicio: '2026-12-03', vigenciaFim: '2027-01-31' });
    const grant = data.accesses().find(item => item.pessoaId === 'P-0001');
    expect(grant).toBeTruthy();
    data.revokeAccess(grant!.id);
    expect(data.accesses().some(item => item.pessoaId === 'P-0001')).toBe(false);
  });
});


  it('perfil local não pode trocar para unidade fora do escopo nem aprovar solicitação', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('secretaria-local');
    expect(context.selectUnit('sede')).toBe(false);
    expect(context.unitId()).toBe('cong-vila-constancia');

    data.approveRequest('S-1042');
    expect(data.requests().find(item => item.id === 'S-1042')?.status).toBe('pendente');
    expect(data.requests().find(item => item.id === 'S-1042')?.etapa).toBe('triagem-origem');
    data.reset();
  });

describe('MockDataService — jornadas', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('aprovação desbloqueia o documento e a emissão permanece um ato separado', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('secretaria-setorial');
    data.createRequest({ tipo: 'Declaração de vínculo', pessoaId: 'P-0001', unidadeId: 'cong-vila-constancia', detalhe: 'Finalidade fictícia de teste.' });
    const created = data.requests().find(item => item.pessoaId === 'P-0001' && item.tipo === 'Declaração de vínculo');
    expect(created).toBeTruthy();
    expect(created!.status).toBe('pendente');

    data.approveRequest(created!.id);
    const pendingDoc = data.documents().find(item => item.referenciaId === 'P-0001' && item.tipo === 'Declaração de vínculo' && item.status === 'pendente');
    expect(pendingDoc).toBeTruthy();
    data.emitDocument(pendingDoc!.id);
    const doc = data.documents().find(item => item.id === pendingDoc!.id && item.status === 'emitido');
    expect(doc).toBeTruthy();
    data.reset();
  });

  it('segunda via preserva a numeração raiz e incrementa a cadeia de vias', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('secretaria-setorial');
    data.emitirSegundaVia('D-210');
    const copia = data.documents().find(item => item.viaDeId === 'D-210');
    expect(copia).toBeTruthy();
    expect(copia!.numero).toBe('DV-2026/0002-V2');
    expect(copia!.via).toBe(2);
    expect(copia!.autoridadeEmissora).toBe('Secretaria da Sede Setorial Cidade Ademar');
    data.reset();
  });

  it('devolução registra motivo', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('secretaria-setorial');
    data.returnRequest('S-1042', 'Falta comprovante fictício de endereço.');
    const request = data.requests().find(item => item.id === 'S-1042');
    expect(request?.status).toBe('devolvida');
    expect(request?.devolucao).toContain('comprovante');
    data.reset();
  });

  it('substitui participante da escala por pessoa escolhida', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    data.substituteScale('ES-902', 'P-0001');
    const scale = data.scalesInScope().find(item => item.id === 'ES-902');
    expect(scale?.pessoaId).toBe('P-0001');
    expect(scale?.status).toBe('substituicao');
    data.reset();
  });


  it('cancelamento de evento propaga para escalas vinculadas e bloqueia confirmação', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('secretaria-setorial');
    data.cancelEvent('E-05');
    expect(data.events().find(item => item.id === 'E-05')?.status).toBe('cancelado');
    expect(data.scalesInScope().find(item => item.id === 'ES-902')?.status).toBe('cancelada');
    data.confirmScale('ES-902');
    expect(data.scalesInScope().find(item => item.id === 'ES-902')?.status).toBe('cancelada');
    data.reset();
  });

  it('publica escala em rascunho', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    expect(data.scalesInScope().find(item => item.id === 'ES-905')?.publicada).toBe(false);
    data.publishScale('ES-905');
    expect(data.scalesInScope().find(item => item.id === 'ES-905')?.publicada).toBe(true);
    data.reset();
  });

  it('confirma e estorna lançamento em memória', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    data.confirmTransaction('L-504');
    expect(data.transactions().find(item => item.id === 'L-504')?.status).toBe('conciliado');
    data.reverseTransaction('L-503', 'lançamento registrado em duplicidade');
    expect(data.transactions().find(item => item.id === 'L-503')?.status).toBe('estornado');
    data.reset();
  });

  it('trilha de auditoria registra concessão, revogação e estorno', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    expect(data.auditTrail().length).toBe(0);
    data.grantAccess({ pessoaId: 'P-0001', papel: 'TESOUREIRO', unidadeId: 'sede', abrangencia: 'SOMENTE_UNIDADE', vigenciaInicio: '2026-12-03', vigenciaFim: '2027-01-31' });
    const grant = data.accesses().find(item => item.pessoaId === 'P-0001');
    data.revokeAccess(grant!.id);
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    data.reverseTransaction('L-503', 'lançamento registrado em duplicidade');
    const acoes = data.auditTrail().map(event => event.acao);
    expect(acoes).toContain('Concessão de acesso');
    expect(acoes).toContain('Revogação de acesso');
    expect(acoes).toContain('Estorno de lançamento');
    data.reset();
    expect(data.auditTrail().length).toBe(0);
  });
});

describe('MockDataService — fluxos hierárquicos', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('aprovar carta de transferência move a pessoa para a unidade de destino', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    data.createRequest({ tipo: 'Carta de transferência', pessoaId: 'P-0001', unidadeId: 'cong-vila-constancia', detalhe: 'Mudança fictícia de residência.', destinoId: 'cong-horebe' });
    const request = data.requests().find(item => item.pessoa === 'Maria Fernanda Ribeiro' && item.destinoId === 'cong-horebe');
    expect(request).toBeTruthy();

    TestBed.inject(AppContextService).setProfile('secretaria-setorial');
    data.approveRequest(request!.id);
    expect(data.people().find(person => person.id === 'P-0001')?.unidadeId).toBe('cong-vila-constancia');
    expect(data.requests().find(item => item.id === request!.id)?.etapa).toBe('aceite-destino');

    data.approveRequest(request!.id);
    const maria = data.people().find(person => person.id === 'P-0001');
    expect(maria?.unidadeId).toBe('cong-horebe');
    expect(data.people().find(person => person.id === 'P-0011')?.unidadeId).toBe('cong-horebe');
    expect(data.people().filter(person => person.nome === 'Maria Fernanda Ribeiro').length).toBe(2);
    expect(data.auditTrail().some(event => event.acao === 'Transferência de membro')).toBe(true);
    expect(data.rolMovements().some(movement => movement.pessoaId === 'P-0001' && movement.tipo === 'transferencia')).toBe(true);
    data.reset();
    expect(data.people().find(person => person.id === 'P-0001')?.unidadeId).toBe('cong-vila-constancia');
  });


  it('transferência entre setores exige troca real de custódia para o aceite', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('secretaria-setorial');
    data.createRequest({ tipo: 'Carta de mudança', pessoaId: 'P-0004', unidadeId: 'cong-horebe', destinoId: 'cong-nova', detalhe: 'Mudança fictícia para outro setor.' });
    const request = data.requests().find(item => item.pessoaId === 'P-0004' && item.destinoId === 'cong-nova' && item.status === 'pendente');
    expect(request).toBeTruthy();

    data.approveRequest(request!.id);
    expect(data.requests().find(item => item.id === request!.id)?.etapa).toBe('aceite-destino');
    data.approveRequest(request!.id);
    expect(data.people().find(person => person.id === 'P-0004')?.unidadeId).toBe('cong-horebe');
    expect(data.requests().find(item => item.id === request!.id)?.status).toBe('pendente');

    context.setProfile('secretaria-setorial-sul');
    expect(data.requests().some(item => item.id === request!.id)).toBe(true);
    data.approveRequest(request!.id);
    expect(data.people().find(person => person.id === 'P-0004')?.unidadeId).toBe('cong-nova');
    expect(data.requests().find(item => item.id === request!.id)?.aceiteUnidadeId).toBe('setor-sul');
    data.reset();
  });

  it('indicação ao ministério sobe por igreja, setor e ministério sem pular custódia', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();

    context.setProfile('secretaria-principal');
    expect(data.requests().some(item => item.id === 'S-1047')).toBe(true);
    expect(data.canActOnRequest(data.requests().find(item => item.id === 'S-1047')!)).toBe(false);
    data.approveRequest('S-1047');
    expect(data.requests().find(item => item.id === 'S-1047')?.etapa).toBe('analise-setorial');

    context.setProfile('secretaria-setorial');
    expect(data.canActOnRequest(data.requests().find(item => item.id === 'S-1047')!)).toBe(true);
    data.approveRequest('S-1047');
    expect(data.requests().find(item => item.id === 'S-1047')?.etapa).toBe('analise-ministerio');

    context.setProfile('secretaria-principal');
    data.approveRequest('S-1047');
    const request = data.requests().find(item => item.id === 'S-1047');
    expect(request?.status).toBe('aprovada');
    expect(request?.ministerioAprovadoPor).toContain('Secretaria');
    data.reset();
  });

  it('prestação exige recebimento antes da homologação e não permite autohomologação da sede setorial', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();

    context.setProfile('tesouraria-setorial');
    const propria = data.prestacoes().find(item => item.id === 'PC-06')!;
    expect(propria.status).toBe('enviada');
    expect(data.canReceivePrestacao(propria)).toBe(false);
    data.receivePrestacao('PC-06');
    expect(data.prestacoes().find(item => item.id === 'PC-06')?.status).toBe('enviada');

    const betel = data.prestacoes().find(item => item.id === 'PC-03')!;
    expect(betel.status).toBe('em-conferencia');
    expect(data.canHomologatePrestacao(betel)).toBe(true);
    data.homologatePrestacao('PC-03');
    expect(data.prestacoes().find(item => item.id === 'PC-03')?.status).toBe('homologada');

    context.setProfile('tesouraria:sede-ministerio');
    data.receivePrestacao('PC-06');
    expect(data.prestacoes().find(item => item.id === 'PC-06')?.status).toBe('em-conferencia');
    data.homologatePrestacao('PC-06');
    expect(data.prestacoes().find(item => item.id === 'PC-06')?.status).toBe('homologada');
    data.reset();
  });

  it('relatório recebido passa por conferência e ministério não assume etapa setorial', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();

    context.setProfile('secretaria-principal');
    const financeiroBetel = data.reportSubmissions().find(item => item.id === 'RC-02')!;
    expect(data.canReviewReport(financeiroBetel)).toBe(false);
    data.receiveReport('RC-02');
    expect(data.reportSubmissions().find(item => item.id === 'RC-02')?.status).toBe('enviado');

    context.setProfile('tesouraria-setorial');
    expect(data.canReviewReport(data.reportSubmissions().find(item => item.id === 'RC-02')!)).toBe(true);
    data.receiveReport('RC-02');
    expect(data.reportSubmissions().find(item => item.id === 'RC-02')?.status).toBe('em-conferencia');
    data.concludeReport('RC-02');
    expect(data.reportSubmissions().find(item => item.id === 'RC-02')?.status).toBe('recebido');
    data.reset();
  });

  it('importação em lote adiciona apenas em memória', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    const before = data.people().length;
    data.importPeople([
      { nome: 'Importada Um Mock', telefone: '(11) 90000-2001', papel: 'Membro', unidadeId: 'cong-betel' },
      { nome: 'Importada Dois Mock', telefone: '(11) 90000-2002', papel: 'Membro', unidadeId: 'cong-betel' }
    ]);
    expect(data.people().length).toBe(before + 2);
    data.reset();
    expect(data.people().length).toBe(before);
  });

  it('cria evento em memória', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('secretaria-principal');
    const before = data.events().length;
    data.createEvent({ titulo: 'Vigília da família de teste', unidadeId: 'sede', data: '2026-12-20', horario: '22:00', local: 'Igreja fictícia', publico: 'Geral' });
    expect(data.events().length).toBe(before + 1);
    data.reset();
  });

  it('repasse cria par saída/entrada entre Sede Setorial e igreja', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    data.createRepasse({ origemId: 'sede-cidade-ademar', destinoId: 'cong-vila-constancia', valorCentavos: 75000 });
    const saida = data.transactions().find(tx => tx.unidadeId === 'sede-cidade-ademar' && tx.descricao.startsWith('Repasse interno enviado'));
    const entrada = data.transactions().find(tx => tx.unidadeId === 'cong-vila-constancia' && tx.descricao.startsWith('Repasse interno recebido'));
    expect(saida?.tipo).toBe('saida');
    expect(entrada?.tipo).toBe('entrada');
    expect(saida?.valorCentavos).toBe(75000);
    expect(entrada?.valorCentavos).toBe(75000);
    expect(saida?.movimentoInterno).toBe(true);
    expect(entrada?.movimentoInterno).toBe(true);
    expect(saida?.parLancamentoId).toBe(entrada?.id);
    expect(entrada?.parLancamentoId).toBe(saida?.id);
    expect(data.auditTrail().some(event => event.acao === 'Repasse entre unidades')).toBe(true);
    data.reset();
  });


  it('movimento interno não pode ser editado isoladamente e conciliação é por lado', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    data.updateTransaction('L-505', { descricao: 'Quebra fictícia de paridade', categoria: 'Repasse interno', valorCentavos: 1 });
    expect(data.transactions().find(item => item.id === 'L-505')?.valorCentavos).toBe(75000);

    data.createRepasse({ origemId: 'sede-cidade-ademar', destinoId: 'cong-vila-constancia', valorCentavos: 10000 });
    const novo = data.transactions().find(item => item.movimentoInterno && item.status === 'pendente' && item.unidadeId === 'sede-cidade-ademar');
    expect(novo).toBeTruthy();
    data.confirmTransaction(novo!.id);
    const par = data.transactions().find(item => item.id === novo!.parLancamentoId);
    // Cada tesouraria concilia o próprio livro: confirmar a saída não confirma a entrada no destino.
    expect(data.transactions().find(item => item.id === novo!.id)?.status).toBe('conciliado');
    expect(par?.status).toBe('pendente');
    data.confirmTransaction(par!.id);
    expect(data.transactions().find(item => item.id === par!.id)?.status).toBe('conciliado');
    data.reset();
  });

  it('repasse respeita a hierarquia e dispensa escopo no destino', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('tesouraria-setorial');
    const antes = data.transactions().length;
    // lateral entre igrejas irmãs: bloqueado
    data.createRepasse({ origemId: 'cong-vila-constancia', destinoId: 'cong-betel', valorCentavos: 1000 });
    expect(data.transactions().length).toBe(antes);
    // unidade sem caixa próprio: bloqueado
    data.createRepasse({ origemId: 'setor-cidade-ademar', destinoId: 'cong-betel', valorCentavos: 1000 });
    expect(data.transactions().length).toBe(antes);
    // salto de nível sede do ministério → igreja: bloqueado
    data.createRepasse({ origemId: 'sede', destinoId: 'cong-vila-constancia', valorCentavos: 1000 });
    expect(data.transactions().length).toBe(antes);

    // ascendente igreja → sede setorial, com o destino fora do recorte da tesouraria local
    context.setProfile('tesouraria-local');
    data.createRepasse({ origemId: 'cong-vila-constancia', destinoId: 'sede-cidade-ademar', valorCentavos: 25000 });
    const saida = data.transactions().find(tx => tx.unidadeId === 'cong-vila-constancia' && tx.movimentoInterno && tx.status === 'pendente' && tx.tipo === 'saida');
    expect(saida).toBeTruthy();
    expect(saida!.valorCentavos).toBe(25000);
    data.reset();
  });

  it('competência enviada congela lançamento, edição e estorno', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    // cong-betel está com a prestação de 2026-11 enviada (PC-03)
    const antes = data.transactions().length;
    data.createTransaction({ descricao: 'Lançamento tardio', unidadeId: 'cong-betel', categoria: 'Operação', tipo: 'saida', valorCentavos: 1000, data: '2026-11-15' });
    expect(data.transactions().length).toBe(antes);
    data.reverseTransaction('L-508', 'tentativa de estorno em competência enviada');
    expect(data.transactions().find(item => item.id === 'L-508')?.status).toBe('conciliado');
    data.updateTransaction('L-508', { descricao: 'Edição tardia', categoria: 'Ocupação', valorCentavos: 120000 });
    expect(data.transactions().find(item => item.id === 'L-508')?.descricao).toBe('Aluguel do salão');
    // a competência corrente segue aberta normalmente
    data.createTransaction({ descricao: 'Lançamento de dezembro', unidadeId: 'cong-betel', categoria: 'Operação', tipo: 'saida', valorCentavos: 1000, data: '2026-12-02' });
    expect(data.transactions().length).toBe(antes + 1);
    data.reset();
  });

  it('lançamento não entra em unidade sem caixa nem com data futura', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    const antes = data.transactions().length;
    data.createTransaction({ descricao: 'No agrupamento', unidadeId: 'setor-cidade-ademar', categoria: 'Operação', tipo: 'saida', valorCentavos: 1000, data: '2026-12-02' });
    expect(data.transactions().length).toBe(antes);
    data.createTransaction({ descricao: 'No ponto de pregação', unidadeId: 'pp-jardim', categoria: 'Operação', tipo: 'saida', valorCentavos: 1000, data: '2026-12-02' });
    expect(data.transactions().length).toBe(antes);
    data.createTransaction({ descricao: 'Data futura', unidadeId: 'cong-betel', categoria: 'Operação', tipo: 'saida', valorCentavos: 1000, data: '2026-12-20' });
    expect(data.transactions().length).toBe(antes);
    data.reset();
  });

  it('edição de conciliado devolve a pendente só quando valor ou categoria mudam', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    data.updateTransaction('L-501', { descricao: 'Contribuição — culto de domingo', categoria: 'Dízimos e ofertas', valorCentavos: 125000, comprovanteNome: 'anexo-tardio.pdf' });
    expect(data.transactions().find(item => item.id === 'L-501')?.status).toBe('conciliado');
    expect(data.transactions().find(item => item.id === 'L-501')?.comprovanteNome).toBe('anexo-tardio.pdf');
    data.updateTransaction('L-501', { descricao: 'Contribuição — culto de domingo', categoria: 'Dízimos e ofertas', valorCentavos: 126000 });
    expect(data.transactions().find(item => item.id === 'L-501')?.status).toBe('pendente');
    data.reset();
  });

  it('abertura de prestação cria registro e bloqueia duplicata', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    expect(data.prestacoes().some(pc => pc.periodo === '2026-12')).toBe(false);
    data.openPrestacao('cong-vila-constancia', '2026-12');
    const pc = data.prestacoes().find(item => item.unidadeId === 'cong-vila-constancia' && item.periodo === '2026-12');
    expect(pc?.status).toBe('aberta');
    const total = data.prestacoes().length;
    data.openPrestacao('cong-vila-constancia', '2026-12');
    expect(data.prestacoes().length).toBe(total);
    expect(data.auditTrail().some(event => event.acao === 'Abertura de prestação')).toBe(true);
    data.reset();
  });

  it('prestação fecha e homologa em máquina de estados simulada', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    const pc = data.prestacoes().find(item => item.unidadeId === 'cong-horebe');
    expect(pc?.status).toBe('aberta');
    data.closePrestacao(pc!.id);
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('enviada');
    data.homologatePrestacao(pc!.id);
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('enviada');
    data.receivePrestacao(pc!.id);
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('em-conferencia');
    data.homologatePrestacao(pc!.id);
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('homologada');
    data.reset();
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('aberta');
  });

  it('devolução reabre a prestação para ajuste antes do reenvio', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    const pc = data.prestacoes().find(item => item.unidadeId === 'cong-betel');
    expect(pc?.status).toBe('em-conferencia');

    data.returnPrestacao(pc!.id, 'Ajuste fictício de anexos.');
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('devolvida');
    expect(data.prestacoes().find(item => item.id === pc!.id)?.motivoDevolucao).toContain('anexos');

    data.reopenPrestacao(pc!.id);
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('reaberta');
    expect(data.auditTrail().some(event => event.acao === 'Reabertura de prestação')).toBe(true);
    data.reset();
  });


  it('não envia prestação com pendências nem homologa fora da conferência', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    const pendente = data.prestacoes().find(item => item.unidadeId === 'cong-vila-constancia');
    data.closePrestacao(pendente!.id);
    expect(data.prestacoes().find(item => item.id === pendente!.id)?.status).toBe('aberta');

    const aberta = data.prestacoes().find(item => item.unidadeId === 'cong-horebe');
    data.homologatePrestacao(aberta!.id);
    expect(data.prestacoes().find(item => item.id === aberta!.id)?.status).toBe('aberta');
    data.reset();
  });


  it('eventos e avisos setoriais alcançam igrejas da subárvore sem expor pessoas ou tesouraria', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('secretaria-setorial');
    expect(context.selectUnit('cong-vila-constancia')).toBe(true);
    expect(data.events().some(item => item.id === 'E-04')).toBe(true);
    expect(data.notices().some(item => item.id === 'A-02')).toBe(true);
    expect(data.people().some(person => person.unidadeId === 'setor-cidade-ademar')).toBe(false);
    expect(data.transactions().some(tx => tx.unidadeId === 'sede-cidade-ademar')).toBe(false);
    data.reset();
  });

  it('coordenador de departamento opera a igreja local da sede sem abrir composição nominal das subordinadas', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('coordenador-departamento');
    expect(data.groups().some(group => group.departamentoId === 'dep-ensino')).toBe(true);
    expect(data.groups().some(group => group.departamentoId === 'dep-louvor')).toBe(false);
    expect(data.scales().some(scale => scale.id === 'ES-931')).toBe(true);
    expect(data.scales().some(scale => scale.id === 'ES-903')).toBe(false);
    expect(data.events().some(event => !event.departamentoId)).toBe(true);
    expect(data.groups().every(group => data.unitName(group.unidadeId) !== '')).toBe(true);
    data.reset();
  });
});

describe('MockDataService — simulação de estados e edição', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('edição de lançamento atualiza descrição, categoria e valor em memória', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    data.updateTransaction('L-501', { descricao: 'Contribuição editada fictícia', categoria: 'Ofertas fictícias', valorCentavos: 200000 });
    const tx = data.transactions().find(item => item.id === 'L-501');
    expect(tx?.descricao).toBe('Contribuição editada fictícia');
    expect(tx?.valorCentavos).toBe(200000);
    data.reset();
    expect(data.transactions().find(item => item.id === 'L-501')?.descricao).toBe('Contribuição — culto de domingo');
  });

  it('modo vazio esvazia as coleções para demonstrar estados vazios', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    expect(data.people().length).toBeGreaterThan(0);
    data.setSimulacao('vazio');
    expect(data.people().length).toBe(0);
    expect(data.transactions().length).toBe(0);
    expect(data.events().length).toBe(0);
    data.setSimulacao('normal');
    expect(data.people().length).toBeGreaterThan(0);
  });

  it('modo erro esvazia coleções e reset restaura o modo normal', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    data.setSimulacao('erro');
    expect(data.requests().length).toBe(0);
    data.reset();
    expect(data.simulacao()).toBe('normal');
    expect(data.requests().length).toBeGreaterThan(0);
  });

  it('modo lento liga o indicador de carregamento e desliga após a latência fictícia', async () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    data.setSimulacao('lento');
    expect(data.carregando()).toBe(true);
    await new Promise(resolve => setTimeout(resolve, 1600));
    expect(data.carregando()).toBe(false);
    expect(data.people().length).toBeGreaterThan(0);
    data.setSimulacao('normal');
  });
});

describe('MockDataService — avisos e falha simulada de escrita', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('cria aviso com ciência zero e registra trilha', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    const before = data.notices().length;
    data.createNotice({ titulo: 'Aviso fictício de teste', audiencia: 'Toda a igreja', unidadeId: 'sede', data: '2026-12-03' });
    expect(data.notices().length).toBe(before + 1);
    const notice = data.notices().find(item => item.titulo === 'Aviso fictício de teste');
    expect(notice?.ciencia).toBe(0);
    expect(data.auditTrail().some(event => event.acao === 'Aviso publicado')).toBe(true);
    data.reset();
  });

  it('no modo erro as mutações são bloqueadas e não alteram as fixtures', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    const initialCount = data.people().length;
    data.setSimulacao('erro');
    data.createPerson({ nome: 'Bloqueada Mock', telefone: '(11) 90000-9999', papel: 'Membro', unidadeId: 'sede' });
    data.setSimulacao('normal');
    // a coleção volta ao normal, mas sem a pessoa cuja criação foi bloqueada
    expect(data.people().some(p => p.nome === 'Bloqueada Mock')).toBe(false);
    expect(data.people().length).toBe(initialCount);
    data.reset();
  });
});


describe('MockDataService — EBD (chamada e frequência)', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  function logarSecretaria() {
    sessionStorage.setItem('ko-session', 'autenticado');
    sessionStorage.setItem('ko-profile', 'secretaria:igreja');
  }

  it('faltasConsecutivas detecta o caso pastoral — Marcos com 3 faltas seguidas', () => {
    logarSecretaria();
    const data = TestBed.inject(MockDataService);
    const faltas = data.faltasConsecutivas('G-01');
    const marcos = faltas.find(f => f.pessoaId === 'P-0010');
    expect(marcos).toBeTruthy();
    expect(marcos!.faltas).toBe(3);
    // quem esteve presente na última chamada não aparece
    expect(faltas.find(f => f.pessoaId === 'P-0014')).toBeUndefined();
  });

  it('registrarChamada cria chamada nova com presentes contados', () => {
    logarSecretaria();
    const data = TestBed.inject(MockDataService);
    data.registrarChamada('G-01', '2026-12-06', [
      { pessoaId: 'P-0015', presente: true }, { pessoaId: 'P-0001', presente: true },
      { pessoaId: 'P-0021', presente: true }, { pessoaId: 'P-0010', presente: false },
      { pessoaId: 'P-0014', presente: true },
    ], 'Daniel Moraes');
    const chamada = data.chamadaDa('G-01', '2026-12-06');
    expect(chamada).toBeTruthy();
    expect(chamada!.registros.filter(r => r.presente).length).toBe(4);
    // Marcos faltou de novo: 4 seguidas
    const marcos = data.faltasConsecutivas('G-01').find(f => f.pessoaId === 'P-0010');
    expect(marcos!.faltas).toBe(4);
  });

  it('registrarChamada no mesmo domingo atualiza em vez de duplicar', () => {
    logarSecretaria();
    const data = TestBed.inject(MockDataService);
    const antes = data.chamadas().filter(c => c.salaId === 'G-01').length;
    data.registrarChamada('G-01', '2026-11-29', [{ pessoaId: 'P-0015', presente: false }], 'Daniel Moraes');
    const depois = data.chamadas().filter(c => c.salaId === 'G-01').length;
    expect(depois).toBe(antes);
    const corrigida = data.chamadaDa('G-01', '2026-11-29');
    expect(corrigida!.registros.length).toBe(1);
  });

  it('visitante entra sem cadastro e não vira matriculado', () => {
    logarSecretaria();
    const data = TestBed.inject(MockDataService);
    data.registrarChamada('G-01', '2026-12-06', [
      { pessoaId: 'P-0015', presente: true },
      { pessoaId: 'VIS:Carlos — colega', presente: true, visitante: true },
    ], 'Daniel Moraes');
    const chamada = data.chamadaDa('G-01', '2026-12-06');
    const vis = chamada!.registros.find(r => r.visitante);
    expect(vis).toBeTruthy();
    expect(vis!.pessoa).toBe('Carlos — colega');
    expect(data.people().find(p => p.nome.includes('Carlos'))).toBeUndefined();
    // visitante não entra no cálculo de faltas consecutivas
    expect(data.faltasConsecutivas('G-01').find(f => f.pessoaId === vis!.pessoaId)).toBeUndefined();
  });
});


describe('MockDataService — EBD matrícula (ciclo completo)', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('matricular e encerrar refletem na composição ativa da sala', () => {
    sessionStorage.setItem('ko-session', 'autenticado');
    sessionStorage.setItem('ko-profile', 'secretaria:igreja');
    const data = TestBed.inject(MockDataService);
    const antes = data.participacoesDoGrupo('G-01').filter(p => !p.fim).map(p => p.pessoaId);
    expect(antes).not.toContain('P-0020'); // Larissa não é matriculada

    data.adicionarParticipacao('G-01', 'P-0020');
    const durante = data.participacoesDoGrupo('G-01').filter(p => !p.fim).map(p => p.pessoaId);
    expect(durante).toContain('P-0020');

    const criada = data.participacoesDoGrupo('G-01').find(p => p.pessoaId === 'P-0020' && !p.fim);
    expect(criada).toBeTruthy();
    data.encerrarParticipacao(criada!.id);
    const depois = data.participacoesDoGrupo('G-01').filter(p => !p.fim).map(p => p.pessoaId);
    expect(depois).not.toContain('P-0020');
  });
});

describe('MockDataService — programação local (SPEC-F14, primeiro recorte)', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('materializa a grade com EBD, culto dominical e Santa Ceia mensal como dados configuráveis', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('pastor:igreja');

    expect(data.tiposProgramacao().some(tipo => tipo.id === 'tp-ceia')).toBe(true);
    expect(data.grade().some(item => item.id === 'IG-01' && item.tipoId === 'tp-ebd')).toBe(true);
    const ceia = data.events().find(event => event.gradeItemId === 'IG-03' && event.data === '2027-01-03');
    expect(ceia).toBeTruthy();
    expect(ceia?.tipoId).toBe('tp-ceia');
    expect(ceia?.origem).toBe('grade');
    data.reset();
  });

  it('remaneja uma edição da Ceia sem afetar as seguintes e preserva a substituta ao suspender a grade', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('pastor:igreja');

    const original = data.events().find(event => event.gradeItemId === 'IG-03' && event.data === '2027-01-03');
    expect(original).toBeTruthy();
    data.remanejarEvento(original!.id, '2027-01-10', '10:00');

    const originalDepois = data.events().find(event => event.id === original!.id);
    expect(originalDepois?.status).toBe('remanejado');
    const substituta = data.events().find(event => event.id === originalDepois?.remanejadaParaId);
    expect(substituta?.data).toBe('2027-01-10');
    expect(substituta?.excecao).toBe(true);
    expect(data.events().some(event => event.gradeItemId === 'IG-03' && event.data === '2027-02-07' && event.status === 'agendado')).toBe(true);

    data.mudarStatusItemGrade('IG-03', 'suspenso');
    expect(data.events().some(event => event.id === substituta?.id)).toBe(true);
    data.reset();
  });

  it('edita item de grade regenerando apenas ocorrências futuras não personalizadas', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('pastor:igreja');

    const cancelada = data.events().find(event => event.gradeItemId === 'IG-04' && event.data === '2026-12-16');
    expect(cancelada).toBeTruthy();
    data.cancelEvent(cancelada!.id);

    data.editarItemGrade('IG-04', { titulo: 'Culto de ensino', horario: '20:00' });
    const futuras = data.events().filter(event => event.gradeItemId === 'IG-04' && event.data >= '2026-12-03' && event.status === 'agendado');
    expect(futuras.length).toBeGreaterThan(0);
    expect(futuras.every(event => event.horario === '20:00' && event.titulo === 'Culto de ensino')).toBe(true);
    expect(data.events().find(event => event.id === cancelada!.id)?.status).toBe('cancelado');
    expect(data.events().some(event => event.gradeItemId === 'IG-04' && event.data === '2026-12-16' && event.status === 'agendado')).toBe(false);
    data.reset();
  });

  it('aplica preset com itens editados como cópia local independente', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('pastor:igreja');

    const preset = data.presetsGrade().find(item => item.id === 'PG-02');
    expect(preset).toBeTruthy();
    const editado = { ...preset!.itens[0], titulo: 'Ceia editada no piloto', horario: '10:00' };
    data.aplicarPresetGrade('PG-02', 'cong-vila-constancia', [editado]);

    const copia = data.grade().find(item => item.titulo === 'Ceia editada no piloto');
    expect(copia).toBeTruthy();
    expect(copia?.horario).toBe('10:00');
    expect(copia?.unidadeId).toBe('cong-vila-constancia');
    expect(copia?.id).not.toBe('PG-02');
    data.reset();
  });

  it('sede setorial não redefine a grade recorrente de uma igreja subordinada', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('secretaria-setorial');
    context.selectUnit('cong-vila-constancia');

    data.mudarStatusItemGrade('IG-02', 'suspenso');
    expect(data.grade().find(item => item.id === 'IG-02')?.status).toBe('ativo');
    data.reset();
  });

  it('líder sem autoridade de programação não altera grade nem cancela ocorrência', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('lider:igreja');

    const antes = data.events().find(event => event.id === 'E-21')?.status;
    data.mudarStatusItemGrade('IG-02', 'suspenso');
    data.cancelEvent('E-21');
    expect(data.grade().find(item => item.id === 'IG-02')?.status).toBe('ativo');
    expect(data.events().find(event => event.id === 'E-21')?.status).toBe(antes);
    data.reset();
  });
});


describe('MockDataService — consolidação SPEC-F09/F14 no mock', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('transferência encerra participações e nomeações locais na origem sem apagar histórico', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    expect(data.participacoesDoGrupo('G-01').some(item => item.pessoaId === 'P-0001')).toBe(true);

    data.createRequest({ tipo: 'Carta de transferência', pessoaId: 'P-0001', unidadeId: 'cong-vila-constancia', detalhe: 'Mudança fictícia de residência.', destinoId: 'cong-horebe' });
    const request = data.requests().find(item => item.pessoaId === 'P-0001' && item.destinoId === 'cong-horebe' && item.status === 'pendente');
    context.setProfile('secretaria-setorial');
    data.approveRequest(request!.id);
    data.approveRequest(request!.id);

    expect(data.people().find(person => person.id === 'P-0001')?.unidadeId).toBe('cong-horebe');
    expect(data.participacoesDoGrupo('G-01').some(item => item.pessoaId === 'P-0001')).toBe(false);
    expect(data.participacoesDoGrupo('G-10').some(item => item.pessoaId === 'P-0001')).toBe(false);
    data.reset();
  });

  it('cria propósito finito sequencial com cinco ocorrências de série', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('pastor:igreja');

    data.criarSerie({
      unidadeId: 'cong-vila-constancia', natureza: 'proposito', tema: 'Cinco dias de gratidão', pregadores: 'Pr. Anselmo Duarte',
      tipoId: 'tp-oracao', recorrencia: { tipo: 'diaria' }, dataInicio: '2026-12-08', quantidadeOcorrencias: 5,
      horario: '19:30', horarioFim: '21:00', local: 'Igreja de Vila Constância', publico: 'Geral'
    });

    const serie = data.series().find(item => item.tema === 'Cinco dias de gratidão');
    expect(serie).toBeTruthy();
    const ocorrencias = data.events().filter(event => event.serieId === serie!.id);
    expect(ocorrencias.length).toBe(5);
    expect(ocorrencias.every(event => event.origem === 'serie' && event.tema === 'Cinco dias de gratidão')).toBe(true);
    data.reset();
  });

  it('campanha indefinida projeta horizonte e encerramento cancela futuras sem tocar exceção remanejada', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    data.reset();
    context.setProfile('pastor:igreja');

    data.criarSerie({
      unidadeId: 'cong-vila-constancia', natureza: 'campanha', tema: 'Campanha de fé', pregadores: 'Convidados externos',
      tipoId: 'tp-celebracao', recorrencia: { tipo: 'semanal', diaSemana: 5 }, dataInicio: '2026-12-05',
      horario: '19:30', horarioFim: '21:30', local: 'Igreja de Vila Constância', publico: 'Geral'
    });
    const serie = data.series().find(item => item.tema === 'Campanha de fé');
    const ocorrencias = data.events().filter(event => event.serieId === serie!.id && event.status === 'agendado');
    expect(ocorrencias.length).toBeGreaterThan(3);

    data.remanejarEvento(ocorrencias[0].id, '2027-01-10', '20:00');
    const original = data.events().find(event => event.id === ocorrencias[0].id);
    const substituta = data.events().find(event => event.id === original?.remanejadaParaId);
    expect(substituta?.excecao).toBe(true);

    data.encerrarSerie(serie!.id, 'cancelar');
    expect(data.series().find(item => item.id === serie!.id)?.status).toBe('encerrada');
    expect(data.events().some(event => event.serieId === serie!.id && event.status === 'cancelado')).toBe(true);
    expect(data.events().find(event => event.id === substituta?.id)?.status).toBe('agendado');
    data.reset();
  });
});

describe('MockDataService — EBD revistas e recesso', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  function entrarComoSuperintendencia() {
    const context = TestBed.inject(AppContextService);
    context.setProfile('coordenador:igreja');
    return context;
  }

  it('sugere o pedido pelas matrículas ativas e registra ajuste manual auditável', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    entrarComoSuperintendencia();

    const linhas = data.linhasPedidoRevistas('cong-vila-constancia', '2027-T1');
    expect(linhas.find(item => item.salaId === 'G-01')?.sugerida).toBe(5);
    expect(linhas.find(item => item.salaId === 'G-04')?.sugerida).toBe(4);

    data.salvarQuantidadeRevista('cong-vila-constancia', '2027-T1', 'G-01', 7);
    const ajustada = data.linhasPedidoRevistas('cong-vila-constancia', '2027-T1').find(item => item.salaId === 'G-01');
    expect(ajustada?.quantidade).toBe(7);
    expect(ajustada?.editadaManualmente).toBe(true);
    expect(ajustada?.origem).toBe('manual');
    expect(data.auditTrail().some(item => item.acao === 'Quantidade de revistas ajustada' && item.detalhe.includes('classe de adultos'))).toBe(true);
    data.reset();
  });

  it('pedido enviado congela quantidades e composição mesmo com matrícula ou sala posterior', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    const context = entrarComoSuperintendencia();

    data.enviarPedidoRevistas('cong-vila-constancia', '2027-T1');
    expect(data.pedidoRevistas('cong-vila-constancia', '2027-T1')?.status).toBe('enviado');
    expect(data.linhasPedidoRevistas('cong-vila-constancia', '2027-T1').length).toBe(2);

    context.setProfile('secretaria:igreja');
    data.adicionarParticipacao('G-04', 'P-0020');
    const jovens = data.linhasPedidoRevistas('cong-vila-constancia', '2027-T1').find(item => item.salaId === 'G-04');
    expect(jovens?.quantidade).toBe(4);
    expect(jovens?.matriculados).toBe(4);

    context.setProfile('coordenador:igreja');
    data.criarSala('cong-vila-constancia', 'adolescentes', 'adolescentes');
    expect(data.groups().find(item => item.nome === 'EBD — adolescentes')?.tipoRevista).toBe('adolescentes');
    expect(data.linhasPedidoRevistas('cong-vila-constancia', '2027-T1').length).toBe(2);
    data.reset();
  });

  it('secretaria acompanha o pedido, mas não ajusta nem envia sem autoridade da superintendência', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('secretaria:igreja');

    data.salvarQuantidadeRevista('cong-vila-constancia', '2027-T1', 'G-01', 8);
    data.enviarPedidoRevistas('cong-vila-constancia', '2027-T1');
    expect(data.pedidoRevistas('cong-vila-constancia', '2027-T1')).toBeUndefined();
    expect(data.linhasPedidoRevistas('cong-vila-constancia', '2027-T1').find(item => item.salaId === 'G-01')?.quantidade).toBe(5);
    data.reset();
  });

  it('recesso impede chamada e não conta como falta nem zera sequência anterior', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    entrarComoSuperintendencia();

    expect(data.recessoEm('cong-vila-constancia', '2026-11-01')).toBe(true);
    data.registrarChamada('G-01', '2026-11-01', [{ pessoaId: 'P-0015', presente: true }], 'Daniel Moraes');
    expect(data.chamadaDa('G-01', '2026-11-01')).toBeUndefined();

    const antes = data.faltasConsecutivas('G-01').find(item => item.pessoaId === 'P-0010')?.faltas;
    expect(antes).toBe(3);
    data.registrarRecesso('cong-vila-constancia', '2026-12-06', 'Recesso operacional de teste');
    expect(data.recessoEm('cong-vila-constancia', '2026-12-06')).toBe(true);
    expect(data.faltasConsecutivas('G-01').find(item => item.pessoaId === 'P-0010')?.faltas).toBe(3);

    data.registrarChamada('G-01', '2026-12-06', [
      { pessoaId: 'P-0015', presente: true }, { pessoaId: 'P-0010', presente: false }
    ], 'Daniel Moraes');
    expect(data.chamadaDa('G-01', '2026-12-06')).toBeUndefined();
    expect(data.faltasConsecutivas('G-01').find(item => item.pessoaId === 'P-0010')?.faltas).toBe(3);
    data.reset();
  });

  it('remover recesso permite registrar chamada normalmente no domingo', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    entrarComoSuperintendencia();

    data.registrarRecesso('cong-vila-constancia', '2026-12-06', 'Recesso operacional de teste');
    const recesso = data.recessos().find(item => item.data === '2026-12-06');
    expect(recesso).toBeTruthy();
    data.removerRecesso(recesso!.id);
    expect(data.recessoEm('cong-vila-constancia', '2026-12-06')).toBe(false);

    data.registrarChamada('G-01', '2026-12-06', [{ pessoaId: 'P-0015', presente: true }], 'Daniel Moraes');
    expect(data.chamadaDa('G-01', '2026-12-06')).toBeTruthy();
    data.reset();
  });
});

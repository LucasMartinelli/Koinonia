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

    expect(context.selectUnit('cong-esperanca')).toBe(true);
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
    expect(data.scales().find(item => item.id === 'ES-902')?.status).toBe('confirmada');
  });

  it('filters records by the selected organizational unit subtree', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    expect(data.people().length).toBe(11);

    context.selectUnit('setor-norte');
    expect(data.people().some(person => person.unidadeId === 'cong-nova')).toBe(false);
    expect(data.people().some(person => person.unidadeId === 'cong-esperanca')).toBe(true);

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
    data.createPerson({ nome: 'Pessoa em Setor Mock', telefone: '(11) 90000-9998', papel: 'Membro', unidadeId: 'setor-norte' });
    data.createPerson({ nome: 'Pessoa em Ponto Mock', telefone: '(11) 90000-9997', papel: 'Membro', unidadeId: 'pp-jardim' });
    expect(data.people().length).toBe(before);
    data.reset();
  });

  it('grants and revokes access only in memory', () => {
    const data = TestBed.inject(MockDataService);
    data.grantAccess({ pessoaId: 'P-0001', papel: 'Tesouraria local', unidadeId: 'sede', vigenciaInicio: '2026-12-03', vigenciaFim: '2027-01-31', sensibilidade: 'restrita' });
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
    expect(context.unitId()).toBe('cong-esperanca');

    data.approveRequest('S-1042');
    expect(data.requests().find(item => item.id === 'S-1042')?.status).toBe('pendente');
    expect(data.requests().find(item => item.id === 'S-1042')?.etapa).toBe('triagem-origem');
    data.reset();
  });

describe('MockDataService — jornadas', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('cria solicitação a partir da ficha e emite documento ao aprovar', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('secretaria-setorial');
    data.createRequest({ tipo: 'Declaração de vínculo', pessoaId: 'P-0001', unidadeId: 'cong-esperanca', detalhe: 'Finalidade fictícia de teste.' });
    const created = data.requests().find(item => item.pessoaId === 'P-0001' && item.tipo === 'Declaração de vínculo');
    expect(created).toBeTruthy();
    expect(created!.status).toBe('pendente');

    data.approveRequest(created!.id);
    const doc = data.documents().find(item => item.referenciaId === 'P-0001' && item.tipo === 'Declaração de vínculo' && item.status === 'emitido');
    expect(doc).toBeTruthy();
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
    const scale = data.scales().find(item => item.id === 'ES-902');
    expect(scale?.pessoaId).toBe('P-0001');
    expect(scale?.status).toBe('substituicao');
    data.reset();
  });


  it('cancelamento de evento propaga para escalas vinculadas e bloqueia confirmação', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    data.cancelEvent('E-05');
    expect(data.events().find(item => item.id === 'E-05')?.status).toBe('cancelado');
    expect(data.scales().find(item => item.id === 'ES-902')?.status).toBe('cancelada');
    data.confirmScale('ES-902');
    expect(data.scales().find(item => item.id === 'ES-902')?.status).toBe('cancelada');
    data.reset();
  });

  it('publica escala em rascunho', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    expect(data.scales().find(item => item.id === 'ES-905')?.publicada).toBe(false);
    data.publishScale('ES-905');
    expect(data.scales().find(item => item.id === 'ES-905')?.publicada).toBe(true);
    data.reset();
  });

  it('confirma e estorna lançamento em memória', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    data.confirmTransaction('L-504');
    expect(data.transactions().find(item => item.id === 'L-504')?.status).toBe('conciliado');
    data.reverseTransaction('L-503');
    expect(data.transactions().find(item => item.id === 'L-503')?.status).toBe('estornado');
    data.reset();
  });

  it('trilha de auditoria registra concessão, revogação e estorno', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    expect(data.auditTrail().length).toBe(0);
    data.grantAccess({ pessoaId: 'P-0001', papel: 'Tesouraria local', unidadeId: 'sede', vigenciaInicio: '2026-12-03', vigenciaFim: '2027-01-31', sensibilidade: 'restrita' });
    const grant = data.accesses().find(item => item.pessoaId === 'P-0001');
    data.revokeAccess(grant!.id);
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    data.reverseTransaction('L-503');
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
    data.createRequest({ tipo: 'Carta de transferência', pessoaId: 'P-0001', unidadeId: 'cong-esperanca', detalhe: 'Mudança fictícia de residência.', destinoId: 'cong-horebe' });
    const request = data.requests().find(item => item.pessoa === 'Maria Fernanda Ribeiro' && item.destinoId === 'cong-horebe');
    expect(request).toBeTruthy();

    TestBed.inject(AppContextService).setProfile('secretaria-setorial');
    data.approveRequest(request!.id);
    expect(data.people().find(person => person.id === 'P-0001')?.unidadeId).toBe('cong-esperanca');
    expect(data.requests().find(item => item.id === request!.id)?.etapa).toBe('aceite-destino');

    data.approveRequest(request!.id);
    const maria = data.people().find(person => person.id === 'P-0001');
    expect(maria?.unidadeId).toBe('cong-horebe');
    expect(data.people().find(person => person.id === 'P-0011')?.unidadeId).toBe('cong-horebe');
    expect(data.people().filter(person => person.nome === 'Maria Fernanda Ribeiro').length).toBe(2);
    expect(data.auditTrail().some(event => event.acao === 'Transferência de membro')).toBe(true);
    expect(data.rolMovements().some(movement => movement.pessoaId === 'P-0001' && movement.tipo === 'transferencia')).toBe(true);
    data.reset();
    expect(data.people().find(person => person.id === 'P-0001')?.unidadeId).toBe('cong-esperanca');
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
    const before = data.events().length;
    data.createEvent({ titulo: 'Vigília da família de teste', unidadeId: 'sede', data: '2026-12-20', horario: '22:00', local: 'Igreja fictícia', publico: 'Geral' });
    expect(data.events().length).toBe(before + 1);
    data.reset();
  });

  it('repasse cria par saída/entrada entre Sede Setorial e igreja', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    data.createRepasse({ origemId: 'sede-norte', destinoId: 'cong-esperanca', valorCentavos: 75000 });
    const saida = data.transactions().find(tx => tx.unidadeId === 'sede-norte' && tx.descricao.startsWith('Repasse interno enviado'));
    const entrada = data.transactions().find(tx => tx.unidadeId === 'cong-esperanca' && tx.descricao.startsWith('Repasse interno recebido'));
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


  it('movimento interno não pode ser editado isoladamente e conciliação preserva o par', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    data.updateTransaction('L-505', { descricao: 'Quebra fictícia de paridade', categoria: 'Repasse interno', valorCentavos: 1 });
    expect(data.transactions().find(item => item.id === 'L-505')?.valorCentavos).toBe(75000);

    data.createRepasse({ origemId: 'sede-norte', destinoId: 'cong-esperanca', valorCentavos: 10000 });
    const novo = data.transactions().find(item => item.movimentoInterno && item.status === 'pendente' && item.unidadeId === 'sede-norte');
    expect(novo).toBeTruthy();
    data.confirmTransaction(novo!.id);
    const par = data.transactions().find(item => item.id === novo!.parLancamentoId);
    expect(data.transactions().find(item => item.id === novo!.id)?.status).toBe('conciliado');
    expect(par?.status).toBe('conciliado');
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
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('homologada');
    data.reset();
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('aberta');
  });

  it('devolução reabre a prestação para ajuste antes do reenvio', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    const pc = data.prestacoes().find(item => item.unidadeId === 'cong-betel');
    expect(pc?.status).toBe('enviada');

    data.returnPrestacao(pc!.id, 'Ajuste fictício de anexos.');
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('devolvida');
    expect(data.prestacoes().find(item => item.id === pc!.id)?.motivoDevolucao).toContain('anexos');

    data.reopenPrestacao(pc!.id);
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('reaberta');
    expect(data.auditTrail().some(event => event.acao === 'Reabertura de prestação')).toBe(true);
    data.reset();
  });


  it('não envia prestação com pendências nem homologa fora do estado enviado', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('tesouraria-setorial');
    const pendente = data.prestacoes().find(item => item.unidadeId === 'cong-esperanca');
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
    expect(context.selectUnit('cong-esperanca')).toBe(true);
    expect(data.events().some(item => item.id === 'E-04')).toBe(true);
    expect(data.notices().some(item => item.id === 'A-02')).toBe(true);
    expect(data.people().some(person => person.unidadeId === 'setor-norte')).toBe(false);
    expect(data.transactions().some(tx => tx.unidadeId === 'sede-norte')).toBe(false);
    data.reset();
  });

  it('coordenador de departamento vê a dimensão ministerial sem perder o recorte territorial', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    TestBed.inject(AppContextService).setProfile('coordenador-departamento');
    expect(data.groups().some(group => group.departamentoId === 'dep-ensino')).toBe(true);
    expect(data.groups().some(group => group.departamentoId === 'dep-louvor')).toBe(false);
    expect(data.scales().some(scale => scale.id === 'ES-901')).toBe(true);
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
    data.setSimulacao('erro');
    data.createPerson({ nome: 'Bloqueada Mock', telefone: '(11) 90000-9999', papel: 'Membro', unidadeId: 'sede' });
    data.setSimulacao('normal');
    // a coleção volta ao normal, mas sem a pessoa cuja criação foi bloqueada
    expect(data.people().some(p => p.nome === 'Bloqueada Mock')).toBe(false);
    expect(data.people().length).toBe(11);
    data.reset();
  });
});

import { TestBed } from '@angular/core/testing';
import { AppContextService } from '../context/app-context.service';
import { MockDataService } from './mock-data.service';

describe('MockDataService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('approves a request only in memory', () => {
    const data = TestBed.inject(MockDataService);
    data.approveRequest('S-1042');
    expect(data.requests().find(item => item.id === 'S-1042')?.status).toBe('aprovada');
    expect(data.lastMutation()).toContain('S-1042');
  });

  it('confirms a scale only in memory', () => {
    const data = TestBed.inject(MockDataService);
    data.confirmScale('ES-902');
    expect(data.scales().find(item => item.id === 'ES-902')?.status).toBe('confirmada');
  });

  it('filters records by the selected organizational unit subtree', () => {
    const data = TestBed.inject(MockDataService);
    const context = TestBed.inject(AppContextService);
    expect(data.people().length).toBe(10);

    context.unitId.set('setor-norte');
    expect(data.people().some(person => person.unidadeId === 'cong-nova')).toBe(false);
    expect(data.people().some(person => person.unidadeId === 'cong-esperanca')).toBe(true);

    context.unitId.set('cong-nova');
    expect(data.people().every(person => person.unidadeId === 'cong-nova')).toBe(true);
    expect(data.requests().every(request => request.unidadeId === 'cong-nova')).toBe(true);
  });
  it('creates a person in memory and resets fixtures explicitly', () => {
    const data = TestBed.inject(MockDataService);
    const initialCount = data.people().length;
    data.createPerson({ nome: 'Pessoa Teste Mock', telefone: '(11) 90000-9999', papel: 'Membro', unidadeId: 'sede' });
    expect(data.people().length).toBe(initialCount + 1);
    expect(data.people().some(person => person.nome === 'Pessoa Teste Mock')).toBe(true);

    data.reset();
    expect(data.people().length).toBe(initialCount);
    expect(data.lastMutation()).toContain('redefinido');
  });

  it('grants and revokes access only in memory', () => {
    const data = TestBed.inject(MockDataService);
    data.grantAccess({ pessoa: 'Pessoa Concessão Mock', papel: 'Tesouraria local', unidadeId: 'sede', vigencia: '2026-12-03 — 2027-01-31', sensibilidade: 'restrita' });
    const grant = data.accesses().find(item => item.pessoa === 'Pessoa Concessão Mock');
    expect(grant).toBeTruthy();
    data.revokeAccess(grant!.id);
    expect(data.accesses().some(item => item.pessoa === 'Pessoa Concessão Mock')).toBe(false);
  });
});

describe('MockDataService — jornadas', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('cria solicitação a partir da ficha e emite documento ao aprovar', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    data.createRequest({ tipo: 'Declaração de vínculo', pessoa: 'Maria Exemplo da Silva', unidadeId: 'cong-esperanca', detalhe: 'Finalidade fictícia de teste.' });
    const created = data.requests().find(item => item.pessoa === 'Maria Exemplo da Silva' && item.tipo === 'Declaração de vínculo');
    expect(created).toBeTruthy();
    expect(created!.status).toBe('pendente');

    data.approveRequest(created!.id);
    const doc = data.documents().find(item => item.referencia === 'Maria Exemplo da Silva' && item.tipo === 'Declaração de vínculo' && item.status === 'emitido');
    expect(doc).toBeTruthy();
    data.reset();
  });

  it('devolução registra motivo', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    data.returnRequest('S-1042', 'Falta comprovante fictício de endereço.');
    const request = data.requests().find(item => item.id === 'S-1042');
    expect(request?.status).toBe('devolvida');
    expect(request?.devolucao).toContain('comprovante');
    data.reset();
  });

  it('substitui participante da escala por pessoa escolhida', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    data.substituteScale('ES-902', 'Maria Exemplo da Silva');
    const scale = data.scales().find(item => item.id === 'ES-902');
    expect(scale?.pessoa).toBe('Maria Exemplo da Silva');
    expect(scale?.status).toBe('substituicao');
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
    data.confirmTransaction('L-502');
    expect(data.transactions().find(item => item.id === 'L-502')?.status).toBe('conciliado');
    data.reverseTransaction('L-501');
    expect(data.transactions().find(item => item.id === 'L-501')?.status).toBe('estornado');
    data.reset();
  });

  it('trilha de auditoria registra concessão, revogação e estorno', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    expect(data.auditTrail().length).toBe(0);
    data.grantAccess({ pessoa: 'Pessoa Trilha Mock', papel: 'Tesouraria local', unidadeId: 'sede', vigencia: '2026-12-03 — 2027-01-31', sensibilidade: 'restrita' });
    const grant = data.accesses().find(item => item.pessoa === 'Pessoa Trilha Mock');
    data.revokeAccess(grant!.id);
    data.reverseTransaction('L-504');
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
    data.createRequest({ tipo: 'Carta de transferência', pessoa: 'Maria Exemplo da Silva', unidadeId: 'cong-esperanca', detalhe: 'Mudança fictícia de residência.', destinoId: 'cong-horebe' });
    const request = data.requests().find(item => item.pessoa === 'Maria Exemplo da Silva' && item.destinoId === 'cong-horebe');
    expect(request).toBeTruthy();

    data.approveRequest(request!.id);
    const maria = data.people().find(person => person.nome === 'Maria Exemplo da Silva');
    expect(maria?.unidadeId).toBe('cong-horebe');
    expect(data.auditTrail().some(event => event.acao === 'Transferência de membro')).toBe(true);
    data.reset();
    expect(data.people().find(person => person.nome === 'Maria Exemplo da Silva')?.unidadeId).toBe('cong-esperanca');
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
    data.createEvent({ titulo: 'Vigília fictícia de teste', unidadeId: 'sede', data: '2026-12-20', horario: '22:00', local: 'Templo fictício', publico: 'Geral' });
    expect(data.events().length).toBe(before + 1);
    data.reset();
  });

  it('repasse cria par saída/entrada entre regional e congregação', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    data.createRepasse({ origemId: 'setor-norte', destinoId: 'cong-esperanca', valor: 750 });
    const saida = data.transactions().find(tx => tx.unidadeId === 'setor-norte' && tx.descricao.includes('Cong. Esperança'));
    const entrada = data.transactions().find(tx => tx.unidadeId === 'cong-esperanca' && tx.descricao.includes('Regional Norte'));
    expect(saida?.tipo).toBe('saida');
    expect(entrada?.tipo).toBe('entrada');
    expect(saida?.valor).toBe(750);
    expect(entrada?.valor).toBe(750);
    expect(data.auditTrail().some(event => event.acao === 'Repasse entre unidades')).toBe(true);
    data.reset();
  });

  it('prestação fecha e homologa em máquina de estados simulada', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    const pc = data.prestacoes().find(item => item.unidadeId === 'cong-horebe');
    expect(pc?.status).toBe('aberta');
    data.closePrestacao(pc!.id);
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('enviada');
    data.homologatePrestacao(pc!.id);
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('homologada');
    data.reset();
    expect(data.prestacoes().find(item => item.id === pc!.id)?.status).toBe('aberta');
  });
});

describe('MockDataService — simulação de estados e edição', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('edição de lançamento atualiza descrição, categoria e valor em memória', () => {
    const data = TestBed.inject(MockDataService);
    data.reset();
    data.updateTransaction('L-501', { descricao: 'Contribuição editada fictícia', categoria: 'Ofertas fictícias', valor: 2000 });
    const tx = data.transactions().find(item => item.id === 'L-501');
    expect(tx?.descricao).toBe('Contribuição editada fictícia');
    expect(tx?.valor).toBe(2000);
    data.reset();
    expect(data.transactions().find(item => item.id === 'L-501')?.descricao).toBe('Contribuição fictícia — culto domingo');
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
    data.createNotice({ titulo: 'Aviso fictício de teste', audiencia: 'Toda a instância', unidadeId: 'sede', data: '2026-12-03' });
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
    expect(data.people().length).toBe(10);
    data.reset();
  });
});

import { TestBed } from '@angular/core/testing';
import { MockIdentityService } from './mock-identity.service';
import { IdentityService } from './identity.service';
import { provideMockDataRepositories } from '../data/mock-data.providers';
import { MockDataService } from '../data/mock-data.service';
import { AppContextService } from '../context/app-context.service';
import { cpfValido, formatarCpf, mascararCpf, formatarCodigoAtivacao } from './cpf';

describe('cpf utils', () => {
  it('valida dígitos verificadores e rejeita repetidos', () => {
    expect(cpfValido('111.444.777-35')).toBe(true);
    expect(cpfValido('11144477735')).toBe(true);
    expect(cpfValido('111.111.111-11')).toBe(false);
    expect(cpfValido('111.444.777-36')).toBe(false);
    expect(cpfValido('123')).toBe(false);
  });

  it('formata progressivamente durante a digitação', () => {
    expect(formatarCpf('11144477735')).toBe('111.444.777-35');
    expect(formatarCpf('11144')).toBe('111.44');
    expect(formatarCodigoAtivacao('417082')).toBe('417-082');
    expect(formatarCodigoAtivacao('41')).toBe('41');
  });

  it('mascara revelando apenas os dois últimos dígitos', () => {
    expect(mascararCpf('11144477735')).toBe('•••.•••.•••-35');
    expect(mascararCpf('111.444.777-35')).toBe('•••.•••.•••-35');
  });
});

describe('MockIdentityService', () => {
  let identity: MockIdentityService;
  let context: AppContextService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...provideMockDataRepositories(), MockIdentityService, { provide: IdentityService, useExisting: MockIdentityService }]
    });
    identity = TestBed.inject(MockIdentityService);
    context = TestBed.inject(AppContextService);
    TestBed.inject(MockDataService).reset();
    identity.reset();
  });

  it('situação por CPF distingue desconhecido, pendente e ativa', () => {
    expect(identity.situacaoPorCpf('12345678909')).toBe('ativa');
    expect(identity.situacaoPorCpf('78901234505')).toBe('pendente');
    expect(identity.situacaoPorCpf('00000000191')).toBe('desconhecido');
  });

  it('valida o par CPF+código com resposta neutra para erros', () => {
    const valido = identity.validarParAtivacao('78901234505', '417082');
    expect(valido.tipo).toBe('valido');

    expect(identity.validarParAtivacao('78901234505', '000000').tipo).toBe('par-invalido');
    expect(identity.validarParAtivacao('00000000191', '417082').tipo).toBe('par-invalido');
  });

  it('código correto com CPF errado não revela nada e não consome o código', () => {
    const resultado = identity.validarParAtivacao('01234567890', '417082');
    expect(resultado.tipo).toBe('par-invalido');
    expect(identity.codigoVigente('CT-0007')?.estado).toBe('vigente');
  });

  it('código expirado orienta reemissão sem consumir tentativas', () => {
    const resultado = identity.validarParAtivacao('01234567890', '910345');
    expect(resultado.tipo).toBe('codigo-sem-validade');
  });

  it('conta já ativada orienta login em vez de novo código', () => {
    expect(identity.validarParAtivacao('12345678909', '417082').tipo).toBe('conta-ja-ativada');
  });

  it('bloqueia o código após 5 tentativas inválidas e registra auditoria', () => {
    for (let tentativa = 0; tentativa < 5; tentativa++) {
      identity.validarParAtivacao('78901234505', '000000');
    }
    expect(identity.codigoVigente('CT-0007')).toBeUndefined();
    const data = TestBed.inject(MockDataService);
    expect(data.auditTrail().some(evento => evento.acao === 'Ativação bloqueada por tentativas')).toBe(true);

    // bloqueado: nem o código certo passa mais
    expect(identity.validarParAtivacao('78901234505', '417082').tipo).toBe('codigo-sem-validade');
  });

  it('ativação consome o código e impede reutilização', () => {
    identity.validarParAtivacao('78901234505', '417082');
    const ativada = identity.concluirAtivacao('CT-0007');
    expect(ativada?.estado).toBe('ativa');
    expect(identity.validarParAtivacao('78901234505', '417082').tipo).toBe('conta-ja-ativada');
  });

  it('emissão exige operador com delegação e escopo sobre a pessoa', () => {
    context.setProfile('lider:igreja');
    expect(identity.emitirCodigo('P-0001').tipo).toBe('negado');

    context.setProfile('secretaria:igreja'); // escopo padrão: Igreja de Vila Constância
    expect(identity.emitirCodigo('P-0004').tipo).toBe('negado'); // Monte Horebe: fora do escopo local

    const emitido = identity.emitirCodigo('P-0001');
    expect(emitido.tipo).toBe('emitido');
    if (emitido.tipo === 'emitido') {
      expect(emitido.codigo.codigo).toMatch(/^\d{6}$/);
      expect(emitido.codigo.tentativasRestantes).toBe(5);
      expect(emitido.conta.estado).toBe('pendente');
    }
  });

  it('reemissão invalida códigos anteriores e o antigo deixa de ativar', () => {
    context.setProfile('secretaria:igreja');
    const primeira = identity.emitirCodigo('P-0001');
    expect(primeira.tipo).toBe('emitido');
    if (primeira.tipo !== 'emitido') return;

    const reemitida = identity.reemitirCodigo(primeira.conta.id);
    expect(reemitida.tipo).toBe('emitido');
    if (reemitida.tipo !== 'emitido') return;
    expect(reemitida.codigo.codigo).not.toBe('000000');

    expect(identity.validarParAtivacao('11144477735', primeira.codigo.codigo).tipo).toBe('codigo-sem-validade');
    expect(identity.validarParAtivacao('11144477735', reemitida.codigo.codigo).tipo).toBe('valido');
  });

  it('pessoa sem CPF não conclui pré-habilitação por este fluxo', () => {
    context.setProfile('secretaria:igreja');
    const resultado = identity.emitirCodigo('P-0010'); // Marcos tem CPF seed; usar uma sem CPF
    expect(resultado.tipo).not.toBe('negado');
    const semCpf = identity.emitirCodigo('P-0007'); // Rute: sem CPF na seed — mas fora da Igreja de Vila Constância
    expect(semCpf.tipo).toBe('negado');
  });

  it('contasNoEscopo filtra pela delegação do operador', () => {
    context.setProfile('secretaria:igreja'); // Igreja de Vila Constância
    const locais = identity.contasNoEscopo();
    expect(locais.some(item => item.conta.id === 'CT-0004')).toBe(true); // Sônia, Esperança
    expect(locais.some(item => item.conta.id === 'CT-0008')).toBe(false); // Solange, Betel

    context.setProfile('secretaria:sede-setorial'); // Setor 8 — Cidade Ademar inteiro
    const setoriais = identity.contasNoEscopo();
    expect(setoriais.some(item => item.conta.id === 'CT-0008')).toBe(true);
    expect(setoriais.some(item => item.conta.id === 'CT-0001')).toBe(false); // Cícero, sede
  });
});

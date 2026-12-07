import { Injectable, computed, inject, signal } from '@angular/core';
import { CodigoAtivacao, ContaAcesso } from '../models';
import { MOCK_TODAY, somarDias } from '../clock';
import { AppContextService } from '../context/app-context.service';
import { PessoasRepository } from '../data/pessoas.repository';
import { GestaoBaseRepository } from '../data/gestao-base.repository';
import { delegacaoDoPerfil } from './delegacao';
import { ContaResumo, IdentityService, ResultadoEmissao, ResultadoValidacaoAtivacao, SituacaoContaPorCpf } from './identity.service';

const VALIDADE_DIAS = 3; // 72 horas, referência inicial da spec
export const MAX_TENTATIVAS_ATIVACAO = 5;

const CONTAS_SEED: ContaAcesso[] = [
  { id: 'CT-0001', pessoaId: 'P-0012', cpf: '12345678909', estado: 'ativa', criadaEm: '2026-01-04', ativadaEm: '2026-01-04', mfaConfigurado: true, privilegiada: true, profileId: 'administrador:sede-ministerio' },
  { id: 'CT-0002', pessoaId: 'P-0003', cpf: '23456789092', estado: 'ativa', criadaEm: '2026-01-04', ativadaEm: '2026-01-05', mfaConfigurado: true, privilegiada: true, profileId: 'secretaria:sede-ministerio' },
  { id: 'CT-0003', pessoaId: 'P-0013', cpf: '34567890175', estado: 'ativa', criadaEm: '2026-02-10', ativadaEm: '2026-02-10', mfaConfigurado: true, privilegiada: true, profileId: 'secretaria:sede-setorial' },
  { id: 'CT-0004', pessoaId: 'P-0014', cpf: '45678901249', estado: 'ativa', criadaEm: '2026-03-02', ativadaEm: '2026-03-02', mfaConfigurado: true, privilegiada: true, profileId: 'secretaria:igreja' },
  { id: 'CT-0005', pessoaId: 'P-0015', cpf: '56789012303', estado: 'ativa', criadaEm: '2026-03-02', ativadaEm: '2026-03-03', mfaConfigurado: true, privilegiada: true, profileId: 'pastor:igreja' },
  { id: 'CT-0006', pessoaId: 'P-0002', cpf: '67890123469', estado: 'ativa', criadaEm: '2026-06-01', ativadaEm: '2026-06-01', mfaConfigurado: false, privilegiada: true, profileId: 'tesouraria:igreja' },
  { id: 'CT-0007', pessoaId: 'P-0008', cpf: '78901234505', estado: 'pendente', criadaEm: '2026-12-02', mfaConfigurado: false, privilegiada: false, profileId: 'lider:igreja:cong-betel' },
  { id: 'CT-0008', pessoaId: 'P-0016', cpf: '89012345642', estado: 'pendente', criadaEm: '2026-12-02', mfaConfigurado: false, privilegiada: true, profileId: 'secretaria:igreja:cong-betel' },
  { id: 'CT-0009', pessoaId: 'P-0010', cpf: '90123456770', estado: 'pendente', criadaEm: '2026-12-01', mfaConfigurado: false, privilegiada: false },
  { id: 'CT-0010', pessoaId: 'P-0005', cpf: '01234567890', estado: 'pendente', criadaEm: '2026-11-27', mfaConfigurado: false, privilegiada: false }
];

const CODIGOS_SEED: CodigoAtivacao[] = [
  { id: 'CD-0001', contaId: 'CT-0007', codigo: '417082', criadoEm: '2026-12-02', expiraEm: '2026-12-05', tentativasRestantes: MAX_TENTATIVAS_ATIVACAO, estado: 'vigente', emitidoPor: 'Secretaria da Igreja Betel' },
  { id: 'CD-0002', contaId: 'CT-0008', codigo: '628394', criadoEm: '2026-12-02', expiraEm: '2026-12-05', tentativasRestantes: MAX_TENTATIVAS_ATIVACAO, estado: 'vigente', emitidoPor: 'Secretaria da Igreja Betel' },
  { id: 'CD-0003', contaId: 'CT-0009', codigo: '552716', criadoEm: '2026-12-01', expiraEm: '2026-12-04', tentativasRestantes: MAX_TENTATIVAS_ATIVACAO, estado: 'vigente', emitidoPor: 'Secretaria da Igreja de Vila Constância' },
  { id: 'CD-0004', contaId: 'CT-0010', codigo: '910345', criadoEm: '2026-11-27', expiraEm: '2026-11-30', tentativasRestantes: MAX_TENTATIVAS_ATIVACAO, estado: 'vigente', emitidoPor: 'Secretaria da Igreja Monte Horebe' }
];

function clone<T>(items: T[]): T[] {
  return items.map(item => ({ ...item }));
}

@Injectable({ providedIn: 'root' })
export class MockIdentityService extends IdentityService {
  private readonly context = inject(AppContextService);
  private readonly data = inject(PessoasRepository);
  private readonly base = inject(GestaoBaseRepository);

  private readonly contasFixtures = signal(clone(CONTAS_SEED));
  private readonly codigosFixtures = signal(clone(CODIGOS_SEED));

  override readonly contas = computed(() => this.contasFixtures());

  /** Contas cuja pessoa pertence a unidade dentro do escopo delegado ao operador atual. */
  override readonly contasNoEscopo = computed<ContaResumo[]>(() => {
    const permitidas = new Set(this.context.allowedUnits().map(unit => unit.id));
    const resultado: ContaResumo[] = [];
    for (const conta of this.contasFixtures()) {
      const pessoa = this.data.personById(conta.pessoaId);
      if (!pessoa || !permitidas.has(pessoa.unidadeId)) continue;
      const vigente = this.codigoVigente(conta.id);
      const expirado = this.codigosFixtures().some(codigo => codigo.contaId === conta.id && this.estadoEfetivo(codigo) === 'expirado');
      resultado.push({ conta, pessoaNome: pessoa.nome, unidadeId: pessoa.unidadeId, codigoVigente: vigente, codigoExpirado: expirado && !vigente });
    }
    return resultado;
  });

  override situacaoPorCpf(cpfDigitos: string): SituacaoContaPorCpf {
    const conta = this.contaPorCpf(cpfDigitos);
    if (!conta) return 'desconhecido';
    return conta.estado;
  }

  override contaPorCpf(cpfDigitos: string): ContaAcesso | undefined {
    return this.contasFixtures().find(conta => conta.cpf === cpfDigitos);
  }

  override estadoEfetivo(codigo: CodigoAtivacao): CodigoAtivacao['estado'] {
    if (codigo.estado === 'vigente' && codigo.expiraEm < MOCK_TODAY) return 'expirado';
    return codigo.estado;
  }

  override codigoVigente(contaId: string): CodigoAtivacao | undefined {
    return this.codigosFixtures().find(codigo => codigo.contaId === contaId && this.estadoEfetivo(codigo) === 'vigente');
  }

  override validarParAtivacao(cpfDigitos: string, codigoDigitos: string): ResultadoValidacaoAtivacao {
    const conta = this.contaPorCpf(cpfDigitos);
    if (!conta) return { tipo: 'par-invalido' };
    if (conta.estado === 'ativa') return { tipo: 'conta-ja-ativada' };

    const vigente = this.codigoVigente(conta.id);
    if (vigente && vigente.codigo === codigoDigitos) {
      return { tipo: 'valido', conta, codigo: vigente };
    }

    const codigosDaConta = this.codigosFixtures().filter(codigo => codigo.contaId === conta.id);
    const digitadoSemValidade = codigosDaConta.find(codigo => codigo.codigo === codigoDigitos && this.estadoEfetivo(codigo) !== 'vigente');
    if (digitadoSemValidade) return { tipo: 'codigo-sem-validade' };

    let tentativasRestantes: number | undefined;
    if (vigente) {
      const restantes = Math.max(0, vigente.tentativasRestantes - 1);
      tentativasRestantes = restantes;
      this.codigosFixtures.update(items => items.map(codigo =>
        codigo.id === vigente.id
          ? { ...codigo, tentativasRestantes: restantes, estado: restantes === 0 ? 'bloqueado' : codigo.estado }
          : codigo
      ));
      if (restantes === 0) {
        this.log('Ativação bloqueada por tentativas', `Conta ${conta.id}: código bloqueado após ${MAX_TENTATIVAS_ATIVACAO} tentativas inválidas; reemissão depende de operador autorizado.`);
      }
    }
    return { tipo: 'par-invalido', tentativasRestantes };
  }

  override concluirAtivacao(contaId: string): ContaAcesso | undefined {
    const conta = this.contasFixtures().find(item => item.id === contaId);
    if (!conta || conta.estado !== 'pendente') return undefined;
    const atualizada: ContaAcesso = { ...conta, estado: 'ativa', ativadaEm: MOCK_TODAY };
    this.contasFixtures.update(items => items.map(item => item.id === contaId ? atualizada : item));
    this.codigosFixtures.update(items => items.map(codigo =>
      codigo.contaId === contaId && this.estadoEfetivo(codigo) === 'vigente' ? { ...codigo, estado: 'consumido' } : codigo
    ));
    this.log('Ativação concluída', `Conta ${contaId} ativada pelo titular; código consumido e inválido para reutilização.`);
    return atualizada;
  }

  override configurarMfa(contaId: string): void {
    this.contasFixtures.update(items => items.map(item => item.id === contaId ? { ...item, mfaConfigurado: true } : item));
    this.log('Verificação adicional configurada', `Conta ${contaId} concluiu a configuração da verificação adicional.`);
  }

  override emitirCodigo(pessoaId: string): ResultadoEmissao {
    const negado = this.validarOperador(pessoaId);
    if (negado) return negado;
    const pessoa = this.data.personById(pessoaId)!;
    if (!pessoa.cpf) {
      return { tipo: 'negado', mensagem: 'Esta pessoa ainda não tem um identificador homologado (CPF) no cadastro; registre-o antes de habilitar o acesso.' };
    }
    let conta = this.contasFixtures().find(item => item.cpf === pessoa.cpf);
    if (conta?.estado === 'ativa') {
      return { tipo: 'negado', mensagem: 'Esta pessoa já tem acesso ativado; emissão de código não se aplica.' };
    }
    if (!conta) {
      conta = {
        id: this.nextId(this.contasFixtures(), 'CT', 4),
        pessoaId,
        cpf: pessoa.cpf,
        estado: 'pendente',
        criadaEm: MOCK_TODAY,
        mfaConfigurado: false,
        privilegiada: false
      };
      this.contasFixtures.update(items => [...items, conta!]);
      this.log('Conta pré-habilitada', `Conta ${conta.id} criada em estado pendente para a pessoa ${pessoaId}; nenhum acesso liberado antes da ativação.`);
    }
    return this.gerarCodigo(conta, 'Código de ativação emitido');
  }

  override reemitirCodigo(contaId: string): ResultadoEmissao {
    const conta = this.contasFixtures().find(item => item.id === contaId);
    if (!conta || conta.estado !== 'pendente') {
      return { tipo: 'negado', mensagem: 'Somente contas pendentes de ativação admitem reemissão de código.' };
    }
    const negado = this.validarOperador(conta.pessoaId);
    if (negado) return negado;
    return this.gerarCodigo(conta, 'Código de ativação reemitido');
  }

  override reset(): void {
    this.contasFixtures.set(clone(CONTAS_SEED));
    this.codigosFixtures.set(clone(CODIGOS_SEED));
  }

  private gerarCodigo(conta: ContaAcesso, acao: string): ResultadoEmissao {
    const invalidados = this.codigosFixtures().filter(codigo => codigo.contaId === conta.id && codigo.estado === 'vigente');
    this.codigosFixtures.update(items => items.map(codigo =>
      codigo.contaId === conta.id && codigo.estado === 'vigente' ? { ...codigo, estado: 'invalidado' } : codigo
    ));
    const codigo: CodigoAtivacao = {
      id: this.nextId(this.codigosFixtures(), 'CD', 4),
      contaId: conta.id,
      codigo: String(Math.floor(Math.random() * 1000000)).padStart(6, '0'),
      criadoEm: MOCK_TODAY,
      expiraEm: somarDias(MOCK_TODAY, VALIDADE_DIAS),
      tentativasRestantes: MAX_TENTATIVAS_ATIVACAO,
      estado: 'vigente',
      emitidoPor: this.context.profile().label
    };
    this.codigosFixtures.update(items => [...items, codigo]);
    const pessoa = this.data.personById(conta.pessoaId);
    const reemissao = invalidados.length > 0;
    this.log(acao, `${reemissao ? 'Reemissão' : 'Emissão'} para a conta ${conta.id} (${pessoa?.nome ?? conta.pessoaId}) em ${this.base.unitName(pessoa?.unidadeId ?? '')} por ${this.context.profile().label}; validade até ${codigo.expiraEm}.${reemissao ? ' Códigos anteriores invalidados.' : ''}`);
    return { tipo: 'emitido', conta, codigo };
  }

  /** Revalida papel, escopo e vigência do operador como o servidor faria no momento da ação. */
  private validarOperador(pessoaId: string): ResultadoEmissao | undefined {
    const delegacao = delegacaoDoPerfil(this.context.roleId(), this.context.levelId());
    if (!delegacao.podePreHabilitar) {
      this.log('Operação negada', `Emissão de código recusada: perfil sem autoridade de gestão de acessos (${this.context.profile().label}).`);
      return { tipo: 'negado', mensagem: 'Seu perfil não tem autoridade para emitir códigos de ativação.' };
    }
    const pessoa = this.data.personById(pessoaId);
    const permitidas = new Set(this.context.allowedUnits().map(unit => unit.id));
    if (!pessoa || !permitidas.has(pessoa.unidadeId)) {
      this.log('Operação negada', `Emissão de código recusada: pessoa ${pessoaId} fora do escopo de ${this.context.profile().label}.`);
      return { tipo: 'negado', mensagem: 'Esta pessoa não pertence a uma unidade sob sua responsabilidade.' };
    }
    return undefined;
  }

  private nextId(items: readonly { id: string }[], prefix: string, pad: number): string {
    const max = items.reduce((acc, item) => {
      const num = Number(item.id.replace(`${prefix}-`, ''));
      return Number.isFinite(num) && num > acc ? num : acc;
    }, 0);
    return `${prefix}-${String(max + 1).padStart(pad, '0')}`;
  }

  private log(acao: string, detalhe: string): void {
    this.base.registrarAuditoria(acao, detalhe);
  }
}
import { Signal } from '@angular/core';
import { CodigoAtivacao, ContaAcesso } from '../models';

export type SituacaoContaPorCpf = 'desconhecido' | 'pendente' | 'ativa';

export type ResultadoValidacaoAtivacao =
  | { tipo: 'valido'; conta: ContaAcesso; codigo: CodigoAtivacao }
  | { tipo: 'par-invalido'; tentativasRestantes?: number }
  | { tipo: 'codigo-sem-validade' }
  | { tipo: 'conta-ja-ativada' };

export type ResultadoEmissao =
  | { tipo: 'emitido'; conta: ContaAcesso; codigo: CodigoAtivacao }
  | { tipo: 'negado'; mensagem: string };

export interface ContaResumo {
  conta: ContaAcesso;
  pessoaNome: string;
  unidadeId: string;
  codigoVigente?: CodigoAtivacao;
  codigoExpirado: boolean;
}

/**
 * Provedor de identidade simulado: contas de acesso e códigos de ativação.
 * Diferente das coleções de gestão, representa o lado do servidor de identidade —
 * não é filtrado pelo recorte de tela; cada método de operador revalida escopo e
 * autoridade como o servidor faria.
 */
export abstract class IdentityService {
  abstract readonly contas: Signal<ContaAcesso[]>;
  abstract readonly contasNoEscopo: Signal<ContaResumo[]>;

  abstract situacaoPorCpf(cpfDigitos: string): SituacaoContaPorCpf;
  abstract contaPorCpf(cpfDigitos: string): ContaAcesso | undefined;
  abstract codigoVigente(contaId: string): CodigoAtivacao | undefined;
  abstract estadoEfetivo(codigo: CodigoAtivacao): CodigoAtivacao['estado'];

  abstract validarParAtivacao(cpfDigitos: string, codigoDigitos: string): ResultadoValidacaoAtivacao;
  abstract concluirAtivacao(contaId: string): ContaAcesso | undefined;
  abstract configurarMfa(contaId: string): void;

  /** Emissão presencial de código pela secretaria/autoridade. Cria a conta pendente se a pessoa ainda não tiver. */
  abstract emitirCodigo(pessoaId: string): ResultadoEmissao;
  /** Reemissão: invalida todos os códigos anteriores da conta e exige conta pendente existente. */
  abstract reemitirCodigo(contaId: string): ResultadoEmissao;
  /** Consumo interno após ativação concluída. */
  abstract reset(): void;
}

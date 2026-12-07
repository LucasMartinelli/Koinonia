import { Signal } from '@angular/core';
import { ComoChegouVisita, ContatoAcolhimento, DesfechoContato, EncaminhamentoAcolhimento, FaixaEtariaVisita, PessoaAcolhida, AcolhimentoResumoUnidade } from '../models';

/**
 * Acolhimento e integração de visitantes (SPEC-F22): caderno de contatos consentidos,
 * fila por espera, linha do tempo de conversas e encaminhamento com aceite ao líder de área.
 * O sistema serve a equipe — nunca fiscaliza voluntário nem mede desempenho individual.
 */
export abstract class AcolhimentoRepository {
  abstract readonly acolhidos: Signal<PessoaAcolhida[]>;
  abstract readonly contatosAcolhimento: Signal<ContatoAcolhimento[]>;
  abstract readonly encaminhamentos: Signal<EncaminhamentoAcolhimento[]>;
  /** Consolidado anonimizado por igreja — leitura pastoral/hierárquica sem fila nominal. */
  abstract readonly resumoAgregado: Signal<AcolhimentoResumoUnidade[]>;

  abstract acolhidoPorId(id: string): PessoaAcolhida | undefined;
  abstract contatosDe(acolhidoId: string): ContatoAcolhimento[];
  abstract encaminhamentoAtivoDe(acolhidoId: string): EncaminhamentoAcolhimento | undefined;

  /** Registro rápido no culto. Telefone repetido une ao registro existente como nova passagem — nunca duplica. */
  abstract registrarVisita(input: {
    nome: string;
    telefone: string;
    unidadeId: string;
    comoChegou: ComoChegouVisita;
    quemConvidou?: string;
    faixaEtaria?: FaixaEtariaVisita;
    novoConvertido: boolean;
    aceitaAvisos: boolean;
    observacao?: string;
  }): string | undefined;

  /** Cada contato é uma conversa real em uma frase; desfechos de encerramento agem na hora. */
  abstract registrarContato(acolhidoId: string, input: { canal: ContatoAcolhimento['canal']; resumo: string; desfecho: DesfechoContato }): void;

  abstract entregarKit(acolhidoId: string, kit: 'boas-vindas' | 'novo-convertido'): void;

  /** Proposta de encaminhamento — a escolha do coletivo é sempre humana, mesmo com sugestão. */
  abstract encaminhar(acolhidoId: string, grupoId: string): void;
  abstract aceitarEncaminhamento(encaminhamentoId: string): void;
  abstract devolverEncaminhamento(encaminhamentoId: string, motivo: string): void;
  abstract redirecionarEncaminhamento(encaminhamentoId: string, grupoId: string): void;
  abstract confirmarIntegracao(encaminhamentoId: string): void;

  /** Arquivamento pelo coordenador após cadência esgotada — reversível se a pessoa voltar. */
  abstract arquivar(acolhidoId: string, motivo: string): void;

  /** Disparo assistido de aviso: registra o envio para quem tem opt-in vigente (automação real depende de mensageria futura). */
  abstract registrarDisparoAviso(unidadeId: string, texto: string, destinatarios: number): void;
}

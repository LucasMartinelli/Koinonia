import { Capability, ChurchLevel, MockRole, MOCK_ROLES, PapelSoftware, UNITS, Unit } from '../models';

/**
 * Matriz de delegação da SPEC-F02 §9 aplicada aos perfis de demonstração.
 * “Secretaria local/setorial/principal” não são papéis separados: é a mesma capacidade
 * SECRETARIA com unidade e abrangência diferentes — o que muda aqui é o que cada
 * combinação de perfil + nível pode conceder.
 */
export interface DelegacaoOperador {
  podePreHabilitar: boolean;
  papeisConcediveis: PapelSoftware[];
  podeConcederAbrangenciaAmpla: boolean;
  rotulo: string;
}

const NENHUMA: DelegacaoOperador = {
  podePreHabilitar: false,
  papeisConcediveis: [],
  podeConcederAbrangenciaAmpla: false,
  rotulo: 'sem autoridade de gestão de acessos'
};

export function delegacaoDoPerfil(role: MockRole, nivel: ChurchLevel): DelegacaoOperador {
  if (role === 'administrador' && nivel === 'sede-ministerio') {
    return {
      podePreHabilitar: true,
      papeisConcediveis: ['LIDER', 'SECRETARIA', 'DIRIGENTE', 'TESOUREIRO', 'ADMINISTRACAO', 'SUPORTE'],
      podeConcederAbrangenciaAmpla: true,
      rotulo: 'administração na Sede do Ministério'
    };
  }
  if (role === 'secretaria' && nivel === 'sede-ministerio') {
    return {
      podePreHabilitar: true,
      papeisConcediveis: ['LIDER', 'SECRETARIA', 'DIRIGENTE', 'TESOUREIRO'],
      podeConcederAbrangenciaAmpla: true,
      rotulo: 'secretaria na Sede do Ministério'
    };
  }
  if (role === 'secretaria' && nivel === 'sede-setorial') {
    return {
      podePreHabilitar: true,
      papeisConcediveis: ['LIDER', 'SECRETARIA'],
      podeConcederAbrangenciaAmpla: false,
      rotulo: 'secretaria com abrangência setorial'
    };
  }
  if (role === 'secretaria') {
    return {
      podePreHabilitar: true,
      papeisConcediveis: ['LIDER'],
      podeConcederAbrangenciaAmpla: false,
      rotulo: 'secretaria local'
    };
  }
  if (role === 'pastor') {
    return {
      podePreHabilitar: true,
      papeisConcediveis: ['LIDER', 'SECRETARIA'],
      podeConcederAbrangenciaAmpla: false,
      rotulo: 'dirigente local'
    };
  }
  return NENHUMA;
}

/**
 * Capacidades de navegação que uma concessão libera, para o resumo da concessão.
 * Fonte única: a mesma matriz papel × nível dos perfis (MOCK_ROLES) — o que a
 * concessão libera é exatamente o que o perfil correspondente teria ao entrar.
 */
const PAPEL_PARA_ROLE: Record<PapelSoftware, MockRole | null> = {
  LIDER: 'lider',
  SECRETARIA: 'secretaria',
  DIRIGENTE: 'pastor',
  TESOUREIRO: 'tesouraria',
  ADMINISTRACAO: 'administrador',
  SUPORTE: null
};

function nivelDaUnidade(unidade: Unit | undefined): ChurchLevel {
  if (!unidade) return 'igreja';
  if (unidade.tipo === 'ministerio' || unidade.funcoes.includes('sede-ministerio')) return 'sede-ministerio';
  if (unidade.tipo === 'setor' || unidade.funcoes.includes('sede-setorial')) return 'sede-setorial';
  return 'igreja';
}

export function capacidadesDaConcessao(papel: PapelSoftware, unidadeId: string): Capability[] {
  const role = PAPEL_PARA_ROLE[papel];
  if (!role) return ['inicio'];
  const unidade = UNITS.find(item => item.id === unidadeId);
  const nivel = nivelDaUnidade(unidade);
  const preset = MOCK_ROLES.find(item => item.id === role);
  return preset?.capabilities[nivel] ?? ['inicio'];
}

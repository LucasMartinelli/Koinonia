import { Capability, Unit } from './domain';
import { UNITS } from './estrutura';

/**
 * Sistema de perfis de demonstração: combinações papel × nível que definem capacidades,
 * escopo e unidade de vínculo da navegação simulada. Na versão conectada, capacidades
 * e escopo são calculados pelo servidor a partir das concessões reais da pessoa.
 */
export type ChurchLevel = 'sede-ministerio' | 'sede-setorial' | 'igreja';
export type MockRole = 'administrador' | 'pastor' | 'secretaria' | 'tesouraria' | 'coordenador' | 'lider';

export interface ProfilePreset {
  id: string;
  label: string;
  papel: string;
  role: MockRole;
  nivel: ChurchLevel;
  nivelLabel: string;
  escopo: string;
  homeUnitId: string;
  scopeRootId: string;
  allowedUnitRootIds: string[];
  departamentoId?: string;
  departamento?: string;
  descricao: string;
  capabilities: Capability[];
}

export interface ChurchLevelPreset {
  id: ChurchLevel;
  label: string;
  defaultScopeRootId: string;
}

export interface MockRolePreset {
  id: MockRole;
  label: string;
  descricao: string;
  departamentoId?: string;
  departamento?: string;
  capabilities: Record<ChurchLevel, Capability[]>;
}

export const CHURCH_LEVELS: ChurchLevelPreset[] = [
  { id: 'sede-ministerio', label: 'Sede do Ministério', defaultScopeRootId: 'ministerio' },
  { id: 'sede-setorial', label: 'Sede Setorial', defaultScopeRootId: 'setor-norte' },
  { id: 'igreja', label: 'Igreja', defaultScopeRootId: 'cong-esperanca' }
];

const ADMINISTRACAO_READ: Capability[] = ['inicio','pessoas','solicitacoes','documentos','agenda','batismo','grupos','grupos:gerenciar','escalas','avisos','ebd','tesouraria','relatorios','acolhimento'];
// 'tesouraria' sem ':lancar/:confirmar/:homologar/:estornar' = supervisão somente leitura do módulo financeiro.
const PASTORAL_BASE: Capability[] = ['inicio','pessoas','solicitacoes','documentos','agenda','agenda:gerir','batismo','grupos','grupos:gerenciar','grupos:nomear','escalas','avisos','ebd','tesouraria','relatorios','solicitacoes:aprovar','documentos:emitir','acessos','acessos:conceder','acessos:revogar','acolhimento'];
const SECRETARIA_LOCAL: Capability[] = ['inicio','pessoas','solicitacoes','documentos','agenda','agenda:gerir','batismo','grupos','grupos:gerenciar','avisos','ebd','relatorios','acessos','acessos:conceder','acessos:revogar','acolhimento'];
const SECRETARIA_SUPERIOR: Capability[] = [...SECRETARIA_LOCAL,'estrutura','relatorios','solicitacoes:aprovar','documentos:emitir'];
const TESOURARIA_LOCAL: Capability[] = ['inicio','tesouraria','relatorios','tesouraria:lancar','tesouraria:confirmar'];
const TESOURARIA_SUPERIOR: Capability[] = [...TESOURARIA_LOCAL,'tesouraria:estornar','tesouraria:homologar'];
const OPERACAO_GRUPO: Capability[] = ['inicio','agenda','grupos','escalas','avisos','acolhimento'];
// Coordenador de ensino representa a superintendência no mock: a gestão de salas/professores
// fica com a liderança do departamento, não com a secretaria.
const OPERACAO_ENSINO: Capability[] = [...OPERACAO_GRUPO,'ebd','ebd:gerir'];

export const MOCK_ROLES: MockRolePreset[] = [
  {
    id: 'administrador', label: 'Administração geral',
    descricao: 'Leitura operacional ampla para demonstração, sem autoridade automática para atos pastorais ou financeiros.',
    capabilities: {
      'sede-ministerio': [...ADMINISTRACAO_READ,'estrutura','acessos','acessos:conceder','acessos:revogar'],
      'sede-setorial': [...ADMINISTRACAO_READ,'estrutura'],
      igreja: ADMINISTRACAO_READ
    }
  },
  {
    id: 'pastor', label: 'Pastor / dirigente',
    descricao: 'Resumo, pendências e decisões pastorais do recorte, com documentos e aprovações autorizadas.',
    capabilities: {
      'sede-ministerio': [...PASTORAL_BASE,'estrutura'],
      'sede-setorial': [...PASTORAL_BASE,'estrutura'],
      igreja: PASTORAL_BASE
    }
  },
  {
    id: 'secretaria', label: 'Secretaria',
    descricao: 'Pessoas, solicitações, documentos e rotina administrativa do recorte.',
    capabilities: {
      'sede-ministerio': [...SECRETARIA_SUPERIOR,'acessos','acessos:conceder','acessos:revogar'],
      'sede-setorial': SECRETARIA_SUPERIOR,
      igreja: SECRETARIA_LOCAL
    }
  },
  {
    id: 'tesouraria', label: 'Tesouraria',
    descricao: 'Painel financeiro, lançamentos, conciliação e prestação de contas do recorte.',
    capabilities: {
      'sede-ministerio': TESOURARIA_SUPERIOR,
      'sede-setorial': TESOURARIA_SUPERIOR,
      igreja: TESOURARIA_LOCAL
    }
  },
  {
    id: 'coordenador', label: 'Coordenador de departamento',
    descricao: 'Agenda, grupos, escalas, avisos e indicadores do departamento no recorte.',
    departamentoId: 'dep-ensino', departamento: 'Departamento de Ensino',
    capabilities: {
      'sede-ministerio': [...OPERACAO_ENSINO,'relatorios'],
      'sede-setorial': [...OPERACAO_ENSINO,'relatorios'],
      igreja: OPERACAO_ENSINO
    }
  },
  {
    id: 'lider', label: 'Líder de grupo',
    descricao: 'Compromissos, escalas e avisos do grupo no recorte.',
    departamentoId: 'dep-jovens', departamento: 'Grupo de jovens',
    capabilities: {
      'sede-ministerio': OPERACAO_GRUPO,
      'sede-setorial': OPERACAO_GRUPO,
      igreja: OPERACAO_GRUPO
    }
  }
];

const DEFAULT_SCOPE_BY_LEVEL = Object.fromEntries(
  CHURCH_LEVELS.map(level => [level.id, level.defaultScopeRootId])
) as Record<ChurchLevel, string>;

const SECTOR_HOME_BY_SCOPE: Record<string, string> = {
  'setor-central': 'sede',
  'setor-norte': 'sede-norte',
  'setor-sul': 'sede-sul'
};

const LEGACY_PROFILE_IDS: Record<string, string> = {
  'admin-instancia': 'administrador:sede-ministerio',
  'secretaria-principal': 'secretaria:sede-ministerio',
  'secretaria-setorial': 'secretaria:sede-setorial',
  'secretaria-setorial-sul': 'secretaria:sede-setorial:setor-sul',
  'secretaria-local': 'secretaria:igreja',
  'pastor-dirigente': 'pastor:igreja',
  'tesouraria-local': 'tesouraria:igreja',
  'tesouraria-setorial': 'tesouraria:sede-setorial',
  'coordenador-departamento': 'coordenador:sede-setorial',
  'lider-ministerio': 'lider:igreja',
  multiplo: 'secretaria:igreja'
};

function unitById(unitId: string): Unit | undefined {
  return UNITS.find(unit => unit.id === unitId);
}

function validScopeRoot(nivel: ChurchLevel, scopeRootId: string): boolean {
  const unit = unitById(scopeRootId);
  if (!unit) return false;
  if (nivel === 'sede-ministerio') return scopeRootId === 'ministerio';
  if (nivel === 'sede-setorial') return unit.tipo === 'setor';
  return unit.tipo === 'igreja' && unit.operacional;
}

function normalizeScopeRoot(nivel: ChurchLevel, scopeRootId?: string): string {
  const fallback = DEFAULT_SCOPE_BY_LEVEL[nivel];
  return scopeRootId && validScopeRoot(nivel, scopeRootId) ? scopeRootId : fallback;
}

function homeUnitFor(nivel: ChurchLevel, scopeRootId: string): string {
  if (nivel === 'sede-ministerio') return 'sede';
  if (nivel === 'sede-setorial') {
    if (SECTOR_HOME_BY_SCOPE[scopeRootId]) return SECTOR_HOME_BY_SCOPE[scopeRootId];
    const child = UNITS.find(unit => unit.parentId === scopeRootId && unit.funcoes.includes('sede-setorial'));
    return child?.id ?? scopeRootId;
  }
  return scopeRootId;
}

function scopeLabel(nivel: ChurchLevel, scopeRootId: string): string {
  const nome = unitById(scopeRootId)?.nome ?? scopeRootId;
  if (nivel === 'sede-ministerio') return 'Ministério inteiro';
  if (nivel === 'sede-setorial') return `${nome} e igrejas vinculadas`;
  return nome;
}

export function mockProfileId(role: MockRole, nivel: ChurchLevel, scopeRootId?: string): string {
  const scope = normalizeScopeRoot(nivel, scopeRootId);
  const base = `${role}:${nivel}`;
  return scope === DEFAULT_SCOPE_BY_LEVEL[nivel] ? base : `${base}:${scope}`;
}

export function composeProfilePreset(roleId: MockRole, nivel: ChurchLevel, scopeRootId?: string): ProfilePreset {
  const role = MOCK_ROLES.find(item => item.id === roleId) ?? MOCK_ROLES[0];
  const level = CHURCH_LEVELS.find(item => item.id === nivel) ?? CHURCH_LEVELS[0];
  const scope = normalizeScopeRoot(level.id, scopeRootId);
  const escopo = scopeLabel(level.id, scope);
  return {
    id: mockProfileId(role.id, level.id, scope),
    label: `${role.label} · ${level.label}`,
    papel: role.label,
    role: role.id,
    nivel: level.id,
    nivelLabel: level.label,
    escopo,
    homeUnitId: homeUnitFor(level.id, scope),
    scopeRootId: scope,
    allowedUnitRootIds: [scope],
    departamentoId: role.departamentoId,
    departamento: role.departamento,
    descricao: `${role.descricao} Abrangência: ${escopo}.`,
    capabilities: role.capabilities[level.id]
  };
}

export function resolveProfilePreset(profileId: string): ProfilePreset | undefined {
  const normalized = LEGACY_PROFILE_IDS[profileId] ?? profileId;
  const [role, nivel, scope] = normalized.split(':');
  if (!MOCK_ROLES.some(item => item.id === role) || !CHURCH_LEVELS.some(item => item.id === nivel)) return undefined;
  if (scope && !validScopeRoot(nivel as ChurchLevel, scope)) return undefined;
  return composeProfilePreset(role as MockRole, nivel as ChurchLevel, scope);
}

export const DEFAULT_PROFILE_ID = 'administrador:sede-ministerio';

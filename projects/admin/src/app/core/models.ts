export type Capability =
  | 'inicio' | 'pessoas' | 'solicitacoes' | 'documentos' | 'agenda' | 'grupos' | 'escalas'
  | 'avisos' | 'tesouraria' | 'estrutura' | 'acessos' | 'relatorios' | 'configuracoes';

export interface ProfilePreset {
  id: string;
  label: string;
  papel: string;
  escopo: string;
  departamento?: string;
  descricao: string;
  capabilities: Capability[];
}

export interface Unit {
  id: string;
  nome: string;
  tipo: 'sede' | 'setor' | 'congregacao';
  parentId?: string;
  responsavel: string;
}

export const MOCK_TODAY = '2026-12-03';

export type SimulacaoMode = 'normal' | 'lento' | 'erro' | 'vazio';

export interface Person {
  id: string;
  nome: string;
  unidadeId: string;
  papel: string;
  situacao: 'ativo' | 'afastado' | 'em-revisao';
  telefone: string;
  atualizadoEm: string;
}

export interface RequestItem {
  id: string;
  tipo: string;
  pessoa: string;
  unidadeId: string;
  status: 'pendente' | 'aprovada' | 'devolvida';
  abertura: string;
  detalhe: string;
  devolucao?: string;
  destinoId?: string;
}

export interface DocumentItem {
  id: string;
  tipo: string;
  referencia: string;
  unidadeId: string;
  status: 'modelo' | 'emitido' | 'pendente';
  data: string;
}

export interface EventItem {
  id: string;
  titulo: string;
  unidadeId: string;
  data: string;
  horario: string;
  local: string;
  publico: string;
}

export interface GroupItem {
  id: string;
  nome: string;
  unidadeId: string;
  lider: string;
  participantes: number;
  dia: string;
}

export interface ScaleItem {
  id: string;
  evento: string;
  funcao: string;
  pessoa: string;
  unidadeId: string;
  data: string;
  status: 'pendente' | 'confirmada' | 'substituicao';
  publicada: boolean;
}

export interface NoticeItem {
  id: string;
  titulo: string;
  audiencia: string;
  unidadeId: string;
  data: string;
  ciencia: number;
}

export interface TransactionItem {
  id: string;
  descricao: string;
  unidadeId: string;
  categoria: string;
  tipo: 'entrada' | 'saida';
  valor: number;
  data: string;
  status: 'conciliado' | 'pendente' | 'estornado';
}

export interface AccessGrant {
  id: string;
  pessoa: string;
  papel: string;
  unidadeId: string;
  vigencia: string;
  sensibilidade: 'normal' | 'restrita';
}

export const PROFILE_PRESETS: ProfilePreset[] = [
  {
    id: 'admin-instancia', label: 'Administração da instância', papel: 'Administrador', escopo: 'Ministério inteiro',
    descricao: 'Visão completa da estrutura, acessos, configurações e indicadores.',
    capabilities: ['inicio','pessoas','solicitacoes','documentos','agenda','grupos','escalas','avisos','tesouraria','estrutura','acessos','relatorios','configuracoes']
  },
  {
    id: 'secretaria-principal', label: 'Secretaria principal/sede', papel: 'Secretaria', escopo: 'Sede e consolidação',
    descricao: 'Cadastro, documentos, solicitações e acompanhamento das unidades.',
    capabilities: ['inicio','pessoas','solicitacoes','documentos','agenda','grupos','escalas','avisos','relatorios']
  },
  {
    id: 'secretaria-setorial', label: 'Secretaria setorial', papel: 'Secretaria', escopo: 'Setor',
    descricao: 'Aprova trâmites e acompanha congregações do setor.',
    capabilities: ['inicio','pessoas','solicitacoes','documentos','agenda','grupos','escalas','avisos','relatorios']
  },
  {
    id: 'secretaria-local', label: 'Secretaria local', papel: 'Secretaria', escopo: 'Congregação',
    descricao: 'Operação cadastral e documental da unidade local.',
    capabilities: ['inicio','pessoas','solicitacoes','documentos','agenda','grupos','escalas','avisos']
  },
  {
    id: 'pastor-dirigente', label: 'Pastor/dirigente', papel: 'Pastor', escopo: 'Unidade e aprovações',
    descricao: 'Acompanha pessoas, agenda, solicitações e pendências pastorais.',
    capabilities: ['inicio','pessoas','solicitacoes','documentos','agenda','grupos','escalas','avisos','relatorios']
  },
  {
    id: 'tesouraria-local', label: 'Tesouraria local', papel: 'Tesoureiro', escopo: 'Congregação',
    descricao: 'Painel, lançamentos e prestação de contas fictícios da unidade.',
    capabilities: ['inicio','tesouraria','agenda','avisos']
  },
  {
    id: 'tesouraria-setorial', label: 'Tesouraria setorial/principal', papel: 'Tesouraria', escopo: 'Consolidação',
    descricao: 'Consolidação fictícia por unidade e revisão de prestações.',
    capabilities: ['inicio','tesouraria','relatorios','avisos']
  },
  {
    id: 'coordenador-departamento', label: 'Coordenador setorial de departamento', papel: 'Coordenador', escopo: 'Departamento no setor', departamento: 'Departamento fictício de Ensino',
    descricao: 'Grupos, escalas, agenda e avisos do departamento.',
    capabilities: ['inicio','agenda','grupos','escalas','avisos','relatorios']
  },
  {
    id: 'lider-professor', label: 'Líder/professor local', papel: 'Líder', escopo: 'Equipe local',
    descricao: 'Confirma escalas, consulta grupo e acompanha avisos.',
    capabilities: ['inicio','agenda','grupos','escalas','avisos']
  },
  {
    id: 'multiplo', label: 'Pessoa com múltiplos papéis', papel: 'Secretária + líder', escopo: 'Local e equipe', departamento: 'Ensino — em acúmulo com secretaria',
    descricao: 'Exercita troca de contexto e acúmulo de concessões.',
    capabilities: ['inicio','pessoas','solicitacoes','documentos','agenda','grupos','escalas','avisos']
  }
];

export const UNITS: Unit[] = [
  { id: 'sede', nome: 'Sede Central — fictícia', tipo: 'sede', responsavel: 'Pr. Exemplo Central' },
  { id: 'setor-norte', nome: 'Sede Regional Norte — fictícia', tipo: 'setor', parentId: 'sede', responsavel: 'Pr. Setorial Exemplo' },
  { id: 'cong-esperanca', nome: 'Congregação Esperança — fictícia', tipo: 'congregacao', parentId: 'setor-norte', responsavel: 'Pb. Dirigente Exemplo' },
  { id: 'cong-horebe', nome: 'Congregação Monte Horebe — fictícia', tipo: 'congregacao', parentId: 'setor-norte', responsavel: 'Pb. Local Exemplo' },
  { id: 'cong-betel', nome: 'Congregação Betel — fictícia', tipo: 'congregacao', parentId: 'setor-norte', responsavel: 'Pb. Regional Exemplo' },
  { id: 'setor-sul', nome: 'Sede Regional Sul — fictícia', tipo: 'setor', parentId: 'sede', responsavel: 'Pr. Exemplo do Sul' },
  { id: 'cong-nova', nome: 'Congregação Nova Aliança — fictícia', tipo: 'congregacao', parentId: 'setor-sul', responsavel: 'Pb. Demonstração do Sul' }
];

export interface PrestacaoContas {
  id: string;
  unidadeId: string;
  periodo: string;
  status: 'aberta' | 'enviada' | 'homologada';
  fechadaEm?: string;
}

export interface AuditEvent {
  id: string;
  data: string;
  ator: string;
  acao: string;
  detalhe: string;
}

export const REQUEST_TYPES = [
  'Carta de transferência',
  'Declaração de vínculo',
  'Carta de recomendação',
  'Atualização cadastral'
] as const;

export const DOCUMENTAL_REQUEST_TYPES: readonly string[] = [
  'Carta de transferência',
  'Declaração de vínculo',
  'Carta de recomendação'
];

export const CAPABILITY_LABELS: Record<Capability, string> = {
  inicio: 'Início',
  pessoas: 'Pessoas',
  solicitacoes: 'Solicitações',
  documentos: 'Documentos',
  agenda: 'Agenda',
  grupos: 'Grupos',
  escalas: 'Escalas',
  avisos: 'Avisos',
  tesouraria: 'Tesouraria',
  estrutura: 'Unidades',
  acessos: 'Acessos',
  relatorios: 'Relatórios',
  configuracoes: 'Configuração do ministério'
};

/** Mapeamento fictício de papel de software para o menu que ele destrava. Na API real, isso vem de concessões calculadas no servidor. */
export const ROLE_CAPABILITIES: Record<string, Capability[]> = {
  'Secretaria local': ['inicio','pessoas','solicitacoes','documentos','agenda','grupos','escalas','avisos'],
  'Secretaria setorial': ['inicio','pessoas','solicitacoes','documentos','agenda','grupos','escalas','avisos','relatorios'],
  'Tesouraria local': ['inicio','tesouraria','agenda','avisos'],
  'Tesouraria setorial': ['inicio','tesouraria','relatorios','avisos'],
  'Pastor/dirigente': ['inicio','pessoas','solicitacoes','documentos','agenda','grupos','escalas','avisos','relatorios'],
  'Coordenador de departamento': ['inicio','agenda','grupos','escalas','avisos','relatorios'],
  'Professor/líder': ['inicio','agenda','grupos','escalas','avisos']
};

export const SOFTWARE_ROLES = Object.keys(ROLE_CAPABILITIES);

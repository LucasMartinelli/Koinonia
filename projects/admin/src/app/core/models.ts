export type SessionState = 'anon' | 'autenticado' | 'expirada';
export type SimulacaoRede = 'normal' | 'lento' | 'erro' | 'vazio';

export type UnitTipo = 'ministerio' | 'setor' | 'campo' | 'congregacao' | 'ponto-pregacao';
export type UnitFuncao = 'administracao-principal' | 'templo-principal' | 'sede-setorial';
export type UnitSituacao = 'ativa' | 'em-implantacao' | 'inativa';

export interface Unit {
  id: string;
  nome: string;
  tipo: UnitTipo;
  parentId?: string;
  funcoes: UnitFuncao[];
  operacional: boolean;
  responsavel?: string;
  codigoInstitucional?: string;
  situacao: UnitSituacao;
}

export interface Department {
  id: string;
  nome: string;
  tipo: 'departamento' | 'ensino' | 'grupo-musical' | 'social' | 'outro';
}

export type VinculoPessoa = 'membro' | 'congregado' | 'visitante' | 'candidato-batismo';
export type SituacaoPessoa = 'ativo' | 'afastado' | 'em-revisao' | 'transferido' | 'falecido' | 'excluido';

export interface Person {
  id: string;
  nome: string;
  telefone: string;
  papel: string;
  vinculo: VinculoPessoa;
  situacao: SituacaoPessoa;
  unidadeId: string;
  formaAdmissao?: 'batismo' | 'carta' | 'aclamacao' | 'registro-inicial';
  dataAdmissao?: string;
  nascimento?: string;
  codigoLegado?: string;
  responsavelNome?: string;
  atualizadoEm: string;
}

export interface RolMovement {
  id: string;
  pessoaId: string;
  tipo: 'admissao' | 'transferencia' | 'afastamento' | 'retorno' | 'exclusao' | 'obito' | 'correcao';
  deUnidadeId?: string;
  paraUnidadeId?: string;
  data: string;
  autoridade: string;
  observacao?: string;
}

export type RequestEtapa = 'triagem-origem' | 'aceite-destino' | 'concluida';

export interface RequestItem {
  id: string;
  tipo: string;
  pessoaId: string;
  pessoa: string;
  unidadeId: string;
  destinoId?: string;
  status: 'pendente' | 'aprovada' | 'devolvida';
  etapa: RequestEtapa;
  abertura: string;
  detalhe: string;
  devolucao?: string;
  criadoEm?: string;
  origemAprovadaEm?: string;
  origemAprovadaPor?: string;
  origemAprovadaUnidadeId?: string;
  aceiteEm?: string;
  aceitePor?: string;
  aceiteUnidadeId?: string;
}

export interface DocumentItem {
  id: string;
  tipo: string;
  referenciaId?: string;
  referencia: string;
  solicitacaoId?: string;
  unidadeId: string;
  status: 'modelo' | 'pendente' | 'emitido' | 'revogado';
  data: string;
  numero?: string;
  autoridadeEmissora?: string;
  modeloVersao?: string;
  emitidoEm?: string;
  validade?: string;
}

export interface EventItem {
  id: string;
  titulo: string;
  unidadeId: string;
  anfitriaoUnidadeId?: string;
  departamentoId?: string;
  data: string;
  dataFim?: string;
  horario: string;
  horarioFim?: string;
  local: string;
  publico: string;
  status: 'agendado' | 'cancelado' | 'realizado';
}

export interface GroupItem {
  id: string;
  nome: string;
  departamentoId: string;
  lider: string;
  unidadeId: string;
  dia: string;
  participantes: number;
}

export interface ScaleItem {
  id: string;
  eventoId: string;
  evento: string;
  unidadeId: string;
  data: string;
  pessoaId: string;
  pessoa: string;
  funcao: string;
  departamentoId?: string;
  status: 'pendente' | 'confirmada' | 'substituicao' | 'cancelada';
  publicada: boolean;
}

export interface NoticeItem {
  id: string;
  titulo: string;
  audiencia: string;
  unidadeId: string;
  departamentoId?: string;
  data: string;
  ciencia: number;
}

export type PrestacaoStatus = 'aberta' | 'enviada' | 'devolvida' | 'reaberta' | 'homologada';

export interface TransactionItem {
  id: string;
  tipo: 'entrada' | 'saida';
  categoria: string;
  descricao: string;
  valorCentavos: number;
  unidadeId: string;
  data: string;
  status: 'pendente' | 'conciliado' | 'estornado';
  movimentoInterno?: boolean;
  parLancamentoId?: string;
}

export interface PrestacaoItem {
  id: string;
  unidadeId: string;
  periodo: string;
  competencia?: string;
  fechadaEm?: string;
  status: PrestacaoStatus;
  pendencias: number;
  valorEsperadoCentavos?: number;
  valorRecebidoCentavos?: number;
  motivoDevolucao?: string;
}

export interface AccessGrant {
  id: string;
  pessoaId: string;
  pessoa: string;
  papel: string;
  unidadeId: string;
  departamentoId?: string;
  vigenciaInicio: string;
  vigenciaFim?: string;
  sensibilidade: 'normal' | 'restrita';
}

export interface AuditEvent {
  id: string;
  acao: string;
  detalhe: string;
  ator: string;
  data: string;
}

export interface Nomeacao {
  id: string;
  pessoaId: string;
  pessoa: string;
  funcao: string;
  unidadeId: string;
  departamentoId?: string;
  inicio: string;
  fim?: string;
  autoridade: string;
  interina?: boolean;
}

export type Capability =
  | 'inicio' | 'pessoas' | 'solicitacoes' | 'documentos' | 'agenda' | 'grupos' | 'escalas'
  | 'avisos' | 'tesouraria' | 'estrutura' | 'acessos' | 'relatorios' | 'configuracoes'
  | 'solicitacoes:aprovar' | 'documentos:emitir' | 'tesouraria:lancar' | 'tesouraria:confirmar'
  | 'tesouraria:estornar' | 'tesouraria:homologar' | 'acessos:conceder' | 'acessos:revogar';

export interface ProfilePreset {
  id: string;
  label: string;
  papel: string;
  escopo: string;
  homeUnitId: string;
  allowedUnitRootIds: string[];
  departamentoId?: string;
  departamento?: string;
  descricao: string;
  capabilities: Capability[];
}

export const UNITS: Unit[] = [
  { id: 'ministerio', nome: 'Administração principal — fictícia', tipo: 'ministerio', funcoes: ['administracao-principal'], operacional: false, responsavel: 'Pr. Presbítero Central', codigoInstitucional: 'MIN-FIC', situacao: 'ativa' },
  { id: 'setor-central', nome: 'Setor 01 — Central (fictício)', tipo: 'setor', parentId: 'ministerio', funcoes: [], operacional: false, responsavel: 'Pr. Setorial Central', codigoInstitucional: 'SET-01', situacao: 'ativa' },
  { id: 'sede', nome: 'Templo Central — fictício', tipo: 'congregacao', parentId: 'setor-central', funcoes: ['templo-principal', 'sede-setorial'], operacional: true, responsavel: 'Pr. Dirigente Central', codigoInstitucional: 'CONG-001', situacao: 'ativa' },
  { id: 'setor-norte', nome: 'Setor 12 — Norte (fictício)', tipo: 'setor', parentId: 'ministerio', funcoes: [], operacional: false, responsavel: 'Pr. Setorial Norte', codigoInstitucional: 'SET-12', situacao: 'ativa' },
  { id: 'sede-norte', nome: 'Cong. Sede Setorial Norte — fictícia', tipo: 'congregacao', parentId: 'setor-norte', funcoes: ['sede-setorial'], operacional: true, responsavel: 'Pr. Dirigente Norte', codigoInstitucional: 'CONG-120', situacao: 'ativa' },
  { id: 'cong-esperanca', nome: 'Cong. Esperança — fictícia', tipo: 'congregacao', parentId: 'setor-norte', funcoes: [], operacional: true, responsavel: 'Pr. Auxiliar Esperança', codigoInstitucional: 'CONG-121', situacao: 'ativa' },
  { id: 'cong-horebe', nome: 'Cong. Monte Horebe — fictícia', tipo: 'congregacao', parentId: 'setor-norte', funcoes: [], operacional: true, responsavel: 'Pb. Dirigente Horebe', codigoInstitucional: 'CONG-122', situacao: 'ativa' },
  { id: 'cong-betel', nome: 'Cong. Betel — fictícia', tipo: 'congregacao', parentId: 'setor-norte', funcoes: [], operacional: true, responsavel: 'Ev. Dirigente Betel', codigoInstitucional: 'CONG-123', situacao: 'ativa' },
  { id: 'setor-sul', nome: 'Setor 18 — Sul (fictício)', tipo: 'setor', parentId: 'ministerio', funcoes: [], operacional: false, responsavel: 'Pr. Setorial Sul', codigoInstitucional: 'SET-18', situacao: 'ativa' },
  { id: 'sede-sul', nome: 'Cong. Sede Setorial Sul — fictícia', tipo: 'congregacao', parentId: 'setor-sul', funcoes: ['sede-setorial'], operacional: true, responsavel: 'Pr. Dirigente Sul', codigoInstitucional: 'CONG-180', situacao: 'ativa' },
  { id: 'cong-nova', nome: 'Cong. Nova Aliança — fictícia', tipo: 'congregacao', parentId: 'setor-sul', funcoes: [], operacional: true, responsavel: 'Dc. Dirigente Nova Aliança', codigoInstitucional: 'CONG-181', situacao: 'ativa' },
  { id: 'pp-jardim', nome: 'Ponto de pregação Jardim — fictício', tipo: 'ponto-pregacao', parentId: 'cong-betel', funcoes: [], operacional: true, responsavel: 'Coop. responsável fictício', codigoInstitucional: 'PP-123-01', situacao: 'em-implantacao' }
];

export const DEPARTMENTS: Department[] = [
  { id: 'dep-ensino', nome: 'Departamento fictício de Ensino', tipo: 'ensino' },
  { id: 'dep-louvor', nome: 'Departamento fictício de Louvor', tipo: 'grupo-musical' },
  { id: 'dep-oracao', nome: 'Círculo de oração fictício', tipo: 'departamento' },
  { id: 'dep-social', nome: 'Ação social fictícia', tipo: 'social' }
];

export const PROFILE_PRESETS: ProfilePreset[] = [
  {
    id: 'admin-instancia', label: 'Administração da instância', papel: 'Administrador', escopo: 'Ministério inteiro',
    homeUnitId: 'ministerio', allowedUnitRootIds: ['ministerio'],
    descricao: 'Visão completa da estrutura, acessos, configurações e indicadores — sem autoridade automática para atos pastorais ou financeiros.',
    capabilities: ['inicio','pessoas','solicitacoes','documentos','agenda','grupos','escalas','avisos','tesouraria','estrutura','acessos','relatorios','configuracoes','acessos:conceder','acessos:revogar']
  },
  {
    id: 'secretaria-principal', label: 'Secretaria principal / sede', papel: 'Secretaria', escopo: 'Administração principal',
    homeUnitId: 'ministerio', allowedUnitRootIds: ['ministerio'],
    descricao: 'Fila institucional, documentos e rol consolidado da administração principal.',
    capabilities: ['inicio','pessoas','solicitacoes','documentos','avisos','relatorios','solicitacoes:aprovar','documentos:emitir']
  },
  {
    id: 'secretaria-setorial', label: 'Secretaria setorial', papel: 'Secretaria', escopo: 'Setor e congregações vinculadas',
    homeUnitId: 'setor-norte', allowedUnitRootIds: ['setor-norte'],
    descricao: 'Solicitações, cartas e documentos do recorte setorial fictício.',
    capabilities: ['inicio','pessoas','solicitacoes','documentos','avisos','relatorios','solicitacoes:aprovar','documentos:emitir']
  },
  {
    id: 'secretaria-setorial-sul', label: 'Secretaria setorial Sul', papel: 'Secretaria', escopo: 'Setor e congregações vinculadas',
    homeUnitId: 'setor-sul', allowedUnitRootIds: ['setor-sul'],
    descricao: 'Recorte setorial fictício independente para validar aceite entre setores.',
    capabilities: ['inicio','pessoas','solicitacoes','documentos','avisos','relatorios','solicitacoes:aprovar','documentos:emitir']
  },
  {
    id: 'secretaria-local', label: 'Secretaria local', papel: 'Secretaria', escopo: 'Congregação local',
    homeUnitId: 'cong-esperanca', allowedUnitRootIds: ['cong-esperanca'],
    descricao: 'Pessoas, solicitações iniciais e documentos da congregação fictícia.',
    capabilities: ['inicio','pessoas','solicitacoes','documentos','agenda','grupos']
  },
  {
    id: 'pastor-dirigente', label: 'Pastor / dirigente local', papel: 'Dirigente', escopo: 'Congregação local',
    homeUnitId: 'cong-esperanca', allowedUnitRootIds: ['cong-esperanca'],
    descricao: 'Rotina local com aprovações delegadas na congregação fictícia.',
    capabilities: ['inicio','pessoas','solicitacoes','documentos','agenda','grupos','escalas','avisos','relatorios','solicitacoes:aprovar','documentos:emitir']
  },
  {
    id: 'tesouraria-local', label: 'Tesouraria local', papel: 'Tesouraria', escopo: 'Congregação local',
    homeUnitId: 'cong-esperanca', allowedUnitRootIds: ['cong-esperanca'],
    descricao: 'Lançamentos e prestação de contas da congregação fictícia.',
    capabilities: ['inicio','tesouraria','relatorios','tesouraria:lancar','tesouraria:confirmar']
  },
  {
    id: 'tesouraria-setorial', label: 'Tesouraria setorial', papel: 'Tesouraria', escopo: 'Setor',
    homeUnitId: 'setor-norte', allowedUnitRootIds: ['setor-norte'],
    descricao: 'Consolidação financeira, repasses internos e homologação do setor fictício.',
    capabilities: ['inicio','tesouraria','relatorios','tesouraria:lancar','tesouraria:confirmar','tesouraria:estornar','tesouraria:homologar']
  },
  {
    id: 'coordenador-departamento', label: 'Coordenador setorial de departamento', papel: 'Coordenador', escopo: 'Departamento no setor', departamentoId: 'dep-ensino', departamento: 'Departamento fictício de Ensino',
    homeUnitId: 'setor-norte', allowedUnitRootIds: ['setor-norte'],
    descricao: 'Grupos, escalas, agenda e avisos apenas do departamento fictício.',
    capabilities: ['inicio','agenda','grupos','escalas','avisos','relatorios']
  },
  {
    id: 'lider-ministerio', label: 'Líder de ministério / equipe', papel: 'Líder', escopo: 'Equipe local', departamentoId: 'dep-louvor', departamento: 'Departamento fictício de Louvor',
    homeUnitId: 'cong-esperanca', allowedUnitRootIds: ['cong-esperanca'],
    descricao: 'Escalas e avisos da equipe fictícia.',
    capabilities: ['inicio','agenda','grupos','escalas','avisos']
  },
  {
    id: 'multiplo', label: 'Pessoa com múltiplos papéis', papel: 'Secretária + líder', escopo: 'Contextos separados', departamentoId: 'dep-ensino', departamento: 'Ensino — em acúmulo com secretaria',
    homeUnitId: 'cong-esperanca', allowedUnitRootIds: ['cong-esperanca','setor-norte'],
    descricao: 'Simula acúmulo de funções; ainda depende do recorte escolhido e de ações delegadas.',
    capabilities: ['inicio','pessoas','solicitacoes','documentos','agenda','grupos','escalas','avisos','relatorios']
  }
];

export type SimulacaoMode = SimulacaoRede;
export type PrestacaoContas = PrestacaoItem;

export const MOCK_TODAY = '2026-12-03';

export const REQUEST_TYPES = [
  'Carta de transferência',
  'Carta de mudança',
  'Declaração de vínculo',
  'Carta de recomendação',
  'Atualização cadastral',
  'Ata de batismo'
] as const;

export const DOCUMENTAL_REQUEST_TYPES: readonly string[] = [
  'Carta de transferência',
  'Carta de mudança',
  'Declaração de vínculo',
  'Carta de recomendação',
  'Ata de batismo'
];

export const CAPABILITY_LABELS: Record<Capability, string> = {
  inicio: 'Início', pessoas: 'Pessoas', solicitacoes: 'Solicitações', documentos: 'Documentos',
  agenda: 'Agenda', grupos: 'Grupos', escalas: 'Escalas', avisos: 'Avisos', tesouraria: 'Tesouraria',
  estrutura: 'Unidades', acessos: 'Acessos', relatorios: 'Relatórios', configuracoes: 'Ministério',
  'solicitacoes:aprovar': 'Aprovar solicitações', 'documentos:emitir': 'Emitir documentos',
  'tesouraria:lancar': 'Lançar valores', 'tesouraria:confirmar': 'Conciliar lançamentos',
  'tesouraria:estornar': 'Estornar lançamentos', 'tesouraria:homologar': 'Homologar prestações',
  'acessos:conceder': 'Conceder acessos', 'acessos:revogar': 'Revogar acessos'
};

export const SOFTWARE_ROLES = [
  'Secretaria principal',
  'Secretaria setorial',
  'Secretaria local',
  'Tesouraria setorial',
  'Tesouraria local',
  'Coordenador de departamento',
  'Líder de equipe'
] as const;

export const ROLE_CAPABILITIES: Record<string, Capability[]> = {
  'Secretaria principal': ['inicio','pessoas','solicitacoes','documentos','avisos','relatorios','solicitacoes:aprovar','documentos:emitir'],
  'Secretaria setorial': ['inicio','pessoas','solicitacoes','documentos','avisos','relatorios','solicitacoes:aprovar','documentos:emitir'],
  'Secretaria local': ['inicio','pessoas','solicitacoes','documentos'],
  'Tesouraria setorial': ['inicio','tesouraria','relatorios','tesouraria:lancar','tesouraria:confirmar','tesouraria:estornar','tesouraria:homologar'],
  'Tesouraria local': ['inicio','tesouraria','tesouraria:lancar','tesouraria:confirmar'],
  'Coordenador de departamento': ['inicio','agenda','grupos','escalas','avisos','relatorios'],
  'Líder de equipe': ['inicio','agenda','grupos','escalas','avisos']
};

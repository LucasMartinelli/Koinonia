export type SessionState = 'anon' | 'autenticado' | 'expirada';
export type SimulacaoRede = 'normal' | 'lento' | 'erro' | 'vazio';

export type UnitTipo = 'ministerio' | 'setor' | 'campo' | 'igreja' | 'ponto-pregacao';
export type UnitFuncao = 'administracao-principal' | 'sede-ministerio' | 'sede-setorial';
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
  tipo: 'departamento' | 'ensino' | 'grupo' | 'grupo-musical' | 'social' | 'outro';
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
  cpf?: string;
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
  unidadeId: string;
  /** 1 a 3 líderes — também chamados de coordenadores ou conselheiros conforme o grupo. */
  lideres: string[];
  /** 1 a 3 regentes nos grupos que cantam; vazio quando não se aplica (ensino, oração, social). */
  regentes: string[];
  dia: string;
}

/**
 * Vínculo de pessoa com coletivo (SPEC-F09): participação em grupo congregacional ou,
 * futuramente, matrícula em sala de ensino. As populações são independentes — sala não
 * é grupo. Liderança/regência de coletivo são nomeações organizacionais (Nomeacao);
 * o regente costuma ser também participante, por isso a função aparece aqui.
 */
export interface Participacao {
  id: string;
  pessoaId: string;
  grupoId: string;
  funcao: 'participante' | 'regente';
  inicio: string;
  fim?: string;
}

/** Registro de trilha da escala — quem saiu, quem entrou, por quê (F10/SPEC-F09). */
export interface ScaleTrilhaItem {
  data: string;
  tipo: 'atribuicao' | 'substituicao' | 'confirmacao' | 'publicacao';
  dePessoaId?: string;
  dePessoa?: string;
  paraPessoaId?: string;
  paraPessoa?: string;
  motivo?: string;
  autor: string;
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
  trilha?: ScaleTrilhaItem[];
}

export interface NoticeItem {
  id: string;
  titulo: string;
  /** 'Toda a igreja' | 'Liderança' | 'Regentes' | 'Grupos específicos' | 'Departamento' */
  audiencia: string;
  unidadeId: string;
  departamentoId?: string;
  /** Grupos escolhidos quando a audiência é 'Grupos específicos'. */
  grupoIds?: string[];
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

export type PapelSoftware = 'LIDER' | 'SECRETARIA' | 'DIRIGENTE' | 'TESOUREIRO' | 'ADMINISTRACAO' | 'SUPORTE';
export type AbrangenciaConcessao = 'SOMENTE_UNIDADE' | 'UNIDADE_E_SUBORDINADAS';

export const PAPEL_SOFTWARE_LABELS: Record<PapelSoftware, string> = {
  LIDER: 'Líder',
  SECRETARIA: 'Secretaria',
  DIRIGENTE: 'Dirigente',
  TESOUREIRO: 'Tesouraria',
  ADMINISTRACAO: 'Administração geral',
  SUPORTE: 'Suporte operacional'
};

export const PAPEIS_PRIVILEGIADOS: readonly PapelSoftware[] = ['SECRETARIA', 'DIRIGENTE', 'TESOUREIRO', 'ADMINISTRACAO', 'SUPORTE'];

export interface AccessGrant {
  id: string;
  pessoaId: string;
  pessoa: string;
  papel: PapelSoftware;
  unidadeId: string;
  abrangencia: AbrangenciaConcessao;
  departamentoId?: string;
  vigenciaInicio: string;
  vigenciaFim?: string;
}

export type EstadoContaAcesso = 'pendente' | 'ativa';

export interface ContaAcesso {
  id: string;
  pessoaId: string;
  cpf: string;
  estado: EstadoContaAcesso;
  criadaEm: string;
  ativadaEm?: string;
  mfaConfigurado: boolean;
  privilegiada: boolean;
  profileId?: string;
}

export type EstadoCodigoAtivacao = 'vigente' | 'consumido' | 'expirado' | 'invalidado' | 'bloqueado';

export interface CodigoAtivacao {
  id: string;
  contaId: string;
  codigo: string;
  criadoEm: string;
  expiraEm: string;
  tentativasRestantes: number;
  estado: EstadoCodigoAtivacao;
  emitidoPor: string;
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
  | 'avisos' | 'tesouraria' | 'estrutura' | 'acessos' | 'relatorios'
  | 'solicitacoes:aprovar' | 'documentos:emitir' | 'tesouraria:lancar' | 'tesouraria:confirmar'
  | 'tesouraria:estornar' | 'tesouraria:homologar' | 'acessos:conceder' | 'acessos:revogar'
  | 'grupos:gerenciar' | 'grupos:nomear';

export type SimulacaoMode = SimulacaoRede;
export type PrestacaoContas = PrestacaoItem;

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
  estrutura: 'Unidades', acessos: 'Acessos', relatorios: 'Relatórios', 'grupos:gerenciar': 'Gestão de vínculos de grupos', 'grupos:nomear': 'Instituição de líderes e regentes',
  'solicitacoes:aprovar': 'Aprovar solicitações', 'documentos:emitir': 'Emitir documentos',
  'tesouraria:lancar': 'Lançar valores', 'tesouraria:confirmar': 'Conciliar lançamentos',
  'tesouraria:estornar': 'Estornar lançamentos', 'tesouraria:homologar': 'Homologar prestações',
  'acessos:conceder': 'Conceder acessos', 'acessos:revogar': 'Revogar acessos'
};

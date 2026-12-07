export type SessionState = 'anon' | 'autenticado' | 'expirada';
export type SimulacaoRede = 'normal' | 'lento' | 'erro' | 'vazio';

export type UnitTipo = 'ministerio' | 'setor' | 'campo' | 'igreja' | 'ponto-pregacao';
export type UnitFuncao = 'administracao-principal' | 'sede-ministerio' | 'sede-setorial';
export type UnitSituacao = 'ativa' | 'em-implantacao' | 'inativa';

export interface UnitHorarioCulto {
  dia: string;
  titulo: string;
  horario: string;
}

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
  endereco?: string;
  horariosCulto?: UnitHorarioCulto[];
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
  email?: string;
  foto?: string;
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

export type RequestEtapa = 'triagem-origem' | 'analise-setorial' | 'analise-ministerio' | 'aceite-destino' | 'concluida';

/** Nível que detém a custódia decisória de um trâmite ou prestação — escopo amplo não é alçada automática. */
export type NivelCustodia = 'igreja-local' | 'sede-setorial' | 'sede-ministerio' | 'colegiado-ministerio';

export interface CustodiaDecisoria {
  nivel: NivelCustodia;
  /** Unidade usada para checar visibilidade operacional; em custódia de nível pode ser o agrupamento institucional. */
  unidadeId: string;
  rotulo: string;
}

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
  devolvidaEm?: string;
  devolvidaPor?: string;
  devolvidaUnidadeId?: string;
  criadoEm?: string;
  origemAprovadaEm?: string;
  origemAprovadaPor?: string;
  origemAprovadaUnidadeId?: string;
  aceiteEm?: string;
  aceitePor?: string;
  aceiteUnidadeId?: string;
  /** Pareceres da cadeia institucional em trâmites que sobem ao setor e ao ministério. */
  setorParecerEm?: string;
  setorParecerPor?: string;
  setorParecerUnidadeId?: string;
  ministerioAprovadoEm?: string;
  ministerioAprovadoPor?: string;
  ministerioAprovadoUnidadeId?: string;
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
  emitidoPor?: string;
  validade?: string;
  /** 1 = via original; 2+ = segundas vias, sempre ligadas ao documento de origem. */
  via?: number;
  viaDeId?: string;
}

/**
 * Matriz documental (F06/F8): tipo documental → quem emite, se numera, se admite
 * segunda via. No mock é proposta de produto a validar em D-0003 — o certificado
 * de batismo é o primeiro caso concreto de competência da secretaria da igreja local
 * (correção de domínio de 2026-12-05). Na versão conectada, vem da configuração
 * ministerial — nunca de regra de código.
 */
export type NivelEmissorDocumental = 'igreja-local' | 'sede-setorial' | 'administracao-principal';

export interface TipoDocumental {
  id: string;
  nome: string;
  emissor: NivelEmissorDocumental;
  prefixo: string;
  numerado: boolean;
  validadeMeses?: number;
  segundaVia: boolean;
  /** Quando verdadeiro, o documento só pode nascer de uma solicitação concluída — nunca de emissão manual direta. */
  exigeSolicitacao: boolean;
  /** Quando falso, a peça original nasce de um processo operacional próprio (batismo/reconciliação ou solicitação), ainda que a segunda via possa ser manual. */
  emissaoDireta: boolean;
  observacao?: string;
}

export const NIVEL_EMISSOR_LABELS: Record<NivelEmissorDocumental, string> = {
  'igreja-local': 'Secretaria da igreja local',
  'sede-setorial': 'Secretaria da Sede Setorial',
  'administracao-principal': 'Administração principal'
};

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
  status: 'agendado' | 'cancelado' | 'realizado' | 'remanejado';
  /** Classificação configurável da programação (SPEC-F14) — rótulo não carrega regra implícita. */
  tipoId?: string;
  /** De onde a ocorrência nasceu: lançamento manual, item de grade, série ou publicação setorial. */
  origem?: 'manual' | 'grade' | 'serie' | 'setorial';
  gradeItemId?: string;
  /** Série/campanha/propósito de origem, quando a ocorrência pertence a uma sequência temática. */
  serieId?: string;
  /** Tema e pregadores da ocorrência; pregador externo pode ser apenas nome de exibição no MVP. */
  tema?: string;
  pregadores?: string;
  /** Ocorrência substituta criada por remanejamento — a original preserva o vínculo e o histórico. */
  remanejadaParaId?: string;
  /** Ajuste pontual da ocorrência; nunca é sobrescrita/removida em lote pela grade de origem. */
  excecao?: boolean;
  observacao?: string;
}

/** Catálogo configurável de tipos de programação (SPEC-F14) — instância/ministério como dados, nunca regra de código. */
export interface TipoProgramacao {
  id: string;
  nome: string;
  categoria?: string;
}

/** Recorrência de um item de grade (SPEC-F14 §4.3). Domingo = 0, conforme Date.getDay(). */
export type RecorrenciaGrade =
  | { tipo: 'semanal'; diaSemana: number }
  | { tipo: 'mensal-posicao'; posicao: 1 | 2 | 3 | 4; diaSemana: number }
  | { tipo: 'mensal-dia'; diaMes: number }
  | { tipo: 'diaria' };

/**
 * Item de grade: o elemento recorrente que expressa o ritmo normal da Igreja.
 * Ocorrências são materializadas com horizonte limitado e ligadas por `gradeItemId`;
 * exceções (cancelamento/remanejamento) editam a ocorrência sem quebrar a grade.
 */
export interface ItemGrade {
  id: string;
  unidadeId: string;
  tipoId: string;
  titulo: string;
  recorrencia: RecorrenciaGrade;
  horario: string;
  horarioFim?: string;
  local: string;
  publico: string;
  departamentoId?: string;
  vigenciaInicio: string;
  vigenciaFim?: string;
  status: 'ativo' | 'suspenso' | 'encerrado';
}

/**
 * Série temática de programação — campanha ou propósito (SPEC-F14). Não é grade:
 * a grade expressa o ritmo normal; a série agrupa ocorrências de uma ênfase temporária.
 * `quantidadeOcorrencias` ausente significa duração indefinida; mesmo assim o mock
 * materializa apenas o horizonte de demonstração, como já faz na grade.
 */
export interface SerieProgramacao {
  id: string;
  unidadeId: string;
  natureza: 'campanha' | 'proposito';
  tema: string;
  pregadores?: string;
  tipoId: string;
  recorrencia: RecorrenciaGrade;
  dataInicio: string;
  quantidadeOcorrencias?: number;
  horario: string;
  horarioFim?: string;
  local: string;
  publico: string;
  departamentoId?: string;
  status: 'ativa' | 'encerrada';
}

// ---------- Pipeline de batismo (F10) ----------

export type EtapaCandidatoBatismo = 'levantado' | 'em-preparacao' | 'apto' | 'encaminhado' | 'batizado' | 'nao-batizado';

export const ETAPA_BATISMO_LABELS: Record<EtapaCandidatoBatismo, string> = {
  'levantado': 'Levantado',
  'em-preparacao': 'Em preparação',
  'apto': 'Apto (validado)',
  'encaminhado': 'Encaminhado',
  'batizado': 'Batizado',
  'nao-batizado': 'Não batizado'
};

export interface EncontroPreparacao {
  data: string;
  tema: string;
  presente: boolean;
}

/**
 * Candidatura local ao batismo: a Igreja levanta, prepara (curso com pastor ou obreiro
 * designado), valida pastoralmente — a conclusão do curso não autoriza sozinha — e
 * encaminha para uma edição batismal do organizador territorial.
 */
export interface BatismoCandidatura {
  id: string;
  pessoaId: string;
  pessoa: string;
  unidadeId: string;
  etapa: EtapaCandidatoBatismo;
  levantadoEm: string;
  responsavelPreparacao?: string;
  encontros: EncontroPreparacao[];
  validadoPor?: string;
  validadoEm?: string;
  edicaoId?: string;
  observacao?: string;
}

export type DesfechoBatismo = 'batizado' | 'ausente' | 'desistiu';

/**
 * Edição batismal do organizador territorial (no mock, a Sede do Ministério;
 * fora de SP seria a estrutura regional/campo — decisão D-0001). As igrejas locais
 * encaminham candidatos e reconciliam inscritos × presentes × batizados.
 */
export interface BatismoEdicao {
  id: string;
  organizadorId: string;
  anfitriaoUnidadeId?: string;
  eventoId?: string;
  data: string;
  horario: string;
  local: string;
  status: 'planejada' | 'realizada';
  reconciliacao: { candidaturaId: string; desfecho?: DesfechoBatismo }[];
}

/** Preset ministerial de grade — configuração inicial opcional, copiada para a Igreja sem vínculo de sincronização. */
export interface PresetGrade {
  id: string;
  nome: string;
  itens: (Pick<ItemGrade, 'tipoId' | 'titulo' | 'recorrencia' | 'horario' | 'horarioFim' | 'publico'> & { departamentoId?: string })[];
}

export interface GroupItem {
  id: string;
  nome: string;
  departamentoId: string;
  unidadeId: string;
  dia: string;
  /** Tipo de revista usado pela sala de EBD; irrelevante/vazio nos demais coletivos. */
  tipoRevista?: string;
  /** Data de dissolução/encerramento do coletivo; histórico nunca é apagado. */
  encerradoEm?: string;
}

/** Catálogo inicial de tipos de revista — dado de configuração do ministério, não regra de código. */
export const TIPOS_REVISTA_EBD = [
  { id: 'adultos', nome: 'Adultos' },
  { id: 'jovens', nome: 'Jovens' },
  { id: 'adolescentes', nome: 'Adolescentes' },
  { id: 'criancas', nome: 'Crianças' },
  { id: 'outra', nome: 'Outra revista' }
] as const;

/**
 * Vínculo de pessoa com coletivo (SPEC-F09): participação em grupo congregacional ou
 * matrícula em sala de ensino. As populações são independentes — sala não é grupo.
 * Liderança, regência e professorado são nomeações organizacionais (Nomeacao), nunca
 * função duplicada no vínculo de participação.
 */
export interface Participacao {
  id: string;
  pessoaId: string;
  grupoId: string;
  inicio: string;
  fim?: string;
}

/** Registro individual de presença numa chamada de EBD (SPEC-F11). */
export interface ChamadaRegistro {
  pessoaId: string;
  pessoa: string;
  presente: boolean;
  /** Visitante avulso presente sem matrícula — não gera cadastro implícito. */
  visitante?: boolean;
}

/** Chamada de uma sala de EBD num domingo — o ato central do professor (SPEC-F11). */
export interface ChamadaItem {
  id: string;
  salaId: string;
  unidadeId: string;
  data: string;
  registros: ChamadaRegistro[];
  professor: string;
}

/** Domingo sem EBD configurado pela superintendência — não conta como falta nem quebra frequência. */
export interface RecessoEbd {
  id: string;
  unidadeId: string;
  data: string;
  motivo: string;
}

/** Item auditável do pedido de revistas; ajustes manuais coexistem com o fechamento automático no envio. */
export interface AjustePedidoRevista {
  salaId: string;
  sugerida: number;
  quantidade: number;
  origem: 'manual' | 'automatica';
  editadoEm: string;
  editadoPor: string;
}

/** Pedido trimestral de revistas da igreja local. */
export interface PedidoRevistas {
  id: string;
  unidadeId: string;
  trimestre: string;
  status: 'em-elaboracao' | 'enviado';
  itens: AjustePedidoRevista[];
  enviadoEm?: string;
  enviadoPor?: string;
}

/** Linha derivada do pedido: sugestão pelas matrículas ativas + eventual ajuste manual. */
export interface LinhaPedidoRevistas {
  salaId: string;
  sala: string;
  tipoRevista: string;
  matriculados: number;
  sugerida: number;
  quantidade: number;
  editadaManualmente: boolean;
  origem?: 'manual' | 'automatica';
  editadoEm?: string;
  editadoPor?: string;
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

/** Ciência individual de um aviso — quem tomou conhecimento e quando (M14). */
export interface NoticeCiencia {
  pessoaId: string;
  pessoa: string;
  data: string;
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
  /** Percentual consolidado — usado só para audiência 'Toda a igreja'; audiências dirigidas derivam de `ciencias`. */
  ciencia: number;
  /** Ciência individual por destinatário — a resposta a "os líderes viram?". */
  ciencias?: NoticeCiencia[];
}

export type PrestacaoStatus = 'aberta' | 'enviada' | 'em-conferencia' | 'devolvida' | 'reaberta' | 'homologada';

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
  comprovanteNome?: string;
  motivoEstorno?: string;
  /** Conta fictícia movimentada — caixa físico ou conta bancária da unidade. */
  conta?: ContaFinanceira;
}

/** Contas fictícias da demonstração financeira. Na versão conectada, cada unidade nomeia as próprias contas. */
export type ContaFinanceira = 'Caixa físico' | 'Conta bancária';
export const CONTAS_FINANCEIRAS: ContaFinanceira[] = ['Caixa físico', 'Conta bancária'];

export interface PrestacaoItem {
  id: string;
  unidadeId: string;
  periodo: string;
  competencia?: string;
  fechadaEm?: string;
  status: PrestacaoStatus;
  valorEsperadoCentavos?: number;
  valorRecebidoCentavos?: number;
  motivoDevolucao?: string;
  recebidaEm?: string;
  recebidaPor?: string;
  homologadaEm?: string;
  homologadaPor?: string;
}

/** Relatório ou peça formal que circula da igreja para o nível superior. */
export type ReportSubmissionStatus = 'enviado' | 'em-conferencia' | 'recebido' | 'devolvido';
export type ReportDominio = 'secretaria' | 'tesouraria' | 'governo';

export interface ReportSubmission {
  id: string;
  tipo: string;
  dominio: ReportDominio;
  unidadeId: string;
  competencia: string;
  destinoNivel: Extract<NivelCustodia, 'sede-setorial' | 'sede-ministerio'>;
  status: ReportSubmissionStatus;
  enviadoEm: string;
  resumo: string;
  linhas: number;
  recebidoEm?: string;
  recebidoPor?: string;
  devolucao?: string;
}

export interface ReportCoverageItem {
  unidadeId: string;
  esperados: number;
  enviados: number;
  emConferencia: number;
  recebidos: number;
  devolvidos: number;
  pendentes: number;
  cobertura: number;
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

export type TipoNomeacao =
  | 'lider-coletivo'
  | 'regente-coletivo'
  | 'professor-ebd'
  | 'superintendente-ebd'
  | 'coordenador-departamento'
  | 'secretaria-local'
  | 'tesoureiro-local'
  | 'outra';

export type TipoNomeacaoColetivo = Extract<TipoNomeacao, 'lider-coletivo' | 'regente-coletivo' | 'professor-ebd'>;

export interface Nomeacao {
  id: string;
  pessoaId: string;
  pessoa: string;
  tipo: TipoNomeacao;
  /** Rótulo institucional de exibição — o tipo estrutural é `tipo`, nunca o texto livre. */
  funcao: string;
  unidadeId: string;
  departamentoId?: string;
  /** Coletivo ao qual a nomeação se aplica; vazio em nomeações de unidade ou de departamento inteiro. */
  grupoId?: string;
  inicio: string;
  fim?: string;
  autoridade: string;
  interina?: boolean;
}

/** Origem da visita relatada pela própria pessoa (SPEC-F22) — catálogo curto, nunca texto livre na categoria. */
export type ComoChegouVisita = 'convite' | 'passou-em-frente' | 'redes-sociais' | 'evento' | 'outra';

export const COMO_CHEGOU_LABELS: Record<ComoChegouVisita, string> = {
  convite: 'Convite de alguém',
  'passou-em-frente': 'Passou em frente',
  'redes-sociais': 'Redes sociais',
  evento: 'Evento',
  outra: 'Outra'
};

/** Faixa etária percebida pela recepção — apoia a sugestão de encaminhamento, sem exigir documento nem data de nascimento. */
export type FaixaEtariaVisita = 'crianca' | 'adolescente' | 'jovem' | 'adulto' | 'idoso';

export const FAIXA_ETARIA_LABELS: Record<FaixaEtariaVisita, string> = {
  crianca: 'Criança',
  adolescente: 'Adolescente',
  jovem: 'Jovem',
  adulto: 'Adulto',
  idoso: 'Idoso'
};

/**
 * Desfecho padronizado de um contato de acolhimento (SPEC-F22). `nao-contatar` encerra
 * o acompanhamento na hora; os demais apenas informam a continuidade da fila.
 */
export type DesfechoContato = 'conversou-interesse' | 'pretende-vir' | 'relatou-que-veio' | 'sem-resposta' | 'nao-contatar' | 'contato-invalido';

export const DESFECHO_CONTATO_LABELS: Record<DesfechoContato, string> = {
  'conversou-interesse': 'Conversou e demonstrou interesse',
  'pretende-vir': 'Disse que pretende vir',
  'relatou-que-veio': 'Relatou que veio ao culto',
  'sem-resposta': 'Não respondeu',
  'nao-contatar': 'Pediu para não ser contatada',
  'contato-invalido': 'Contato inválido'
};

/**
 * Situação da pessoa no acolhimento (SPEC-F22). Não é funil de vendas: existe para o sistema
 * saber quem cuida de quem — a recepção até o aceite, o líder da área depois dele.
 */
export type SituacaoAcolhimento = 'em-acompanhamento' | 'encaminhado' | 'integrado' | 'encerrado-pedido' | 'arquivado';

/**
 * Registro leve de quem visitou (SPEC-F22): contato consentido pré-cadastral, deliberadamente
 * fora do rol e do cadastro de pessoas. A linha do tempo de contatos e as passagens contam a história.
 */
export interface PessoaAcolhida {
  id: string;
  nome: string;
  telefone: string;
  unidadeId: string;
  comoChegou: ComoChegouVisita;
  quemConvidou?: string;
  faixaEtaria?: FaixaEtariaVisita;
  novoConvertido: boolean;
  aceitaAvisos: boolean;
  /** Datas das passagens pela igreja — a primeira é o registro inicial; retornos unidos por telefone entram aqui. */
  passagens: string[];
  registradoPor: string;
  observacao?: string;
  situacao: SituacaoAcolhimento;
  kitBoasVindasEntregueEm?: string;
  kitConvertidoEntregueEm?: string;
  encerradoEm?: string;
}

/** Uma conversa real em uma frase — a sequência forma a linha do tempo da pessoa acolhida. */
export interface ContatoAcolhimento {
  id: string;
  acolhidoId: string;
  unidadeId: string;
  data: string;
  autor: string;
  canal: 'whatsapp' | 'ligacao' | 'presencial' | 'outro';
  resumo: string;
  desfecho: DesfechoContato;
}

/**
 * Entrega da pessoa ao líder de um coletivo (SPEC-F22): no aceite, o dono do acompanhamento
 * passa a ser o líder e a recepção sai de cena. Devolução volta ao coordenador para redirecionar.
 */
export interface EncaminhamentoAcolhimento {
  id: string;
  acolhidoId: string;
  unidadeId: string;
  grupoId: string;
  propostoEm: string;
  propostoPor: string;
  status: 'pendente' | 'aceito' | 'devolvido';
  respostaEm?: string;
  motivoDevolucao?: string;
  integradoEm?: string;
}

/** Consolidado anonimizado de acolhimento para supervisão pastoral — números por igreja, nunca fila nominal. */
export interface AcolhimentoResumoUnidade {
  unidadeId: string;
  emAcompanhamento: number;
  encaminhados: number;
  integrados: number;
  encaminhamentosPendentes: number;
  novosConvertidos: number;
  optIns: number;
}

export type Capability =
  | 'inicio' | 'pessoas' | 'solicitacoes' | 'documentos' | 'agenda' | 'grupos' | 'escalas'
  | 'avisos' | 'tesouraria' | 'estrutura' | 'acessos' | 'relatorios' | 'acolhimento'
  | 'solicitacoes:aprovar' | 'documentos:emitir' | 'relatorios:revisar' | 'relatorios:drilldown' | 'tesouraria:lancar' | 'tesouraria:confirmar'
  | 'tesouraria:estornar' | 'tesouraria:homologar' | 'acessos:conceder' | 'acessos:revogar'
  | 'grupos:gerenciar' | 'grupos:nomear' | 'ebd' | 'ebd:gerir' | 'batismo' | 'agenda:gerir'
  | 'batismo:gerir' | 'batismo:validar' | 'batismo:organizar';

export type SimulacaoMode = SimulacaoRede;
export type PrestacaoContas = PrestacaoItem;

export const REQUEST_TYPES = [
  'Carta de transferência',
  'Carta de mudança',
  'Declaração de vínculo',
  'Carta de recomendação',
  'Atualização cadastral',
  'Ata de batismo',
  'Indicação ao ministério'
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
  agenda: 'Agenda', 'agenda:gerir': 'Gestão da programação local', grupos: 'Grupos', escalas: 'Escalas', avisos: 'Avisos', tesouraria: 'Tesouraria', batismo: 'Batismo',
  'batismo:gerir': 'Gestão local de candidaturas ao batismo', 'batismo:validar': 'Validação pastoral de candidatos', 'batismo:organizar': 'Organização de edições batismais',
  estrutura: 'Unidades', acessos: 'Acessos', relatorios: 'Relatórios', acolhimento: 'Acolhimento', 'relatorios:revisar': 'Receber e conferir relatórios', 'relatorios:drilldown': 'Detalhar relatórios consolidados', 'grupos:gerenciar': 'Gestão de vínculos de grupos', 'grupos:nomear': 'Instituição de líderes e regentes', ebd: 'Escola bíblica dominical', 'ebd:gerir': 'Gestão de salas e professores da EBD',
  'solicitacoes:aprovar': 'Aprovar solicitações', 'documentos:emitir': 'Emitir documentos',
  'tesouraria:lancar': 'Lançar valores', 'tesouraria:confirmar': 'Conciliar lançamentos',
  'tesouraria:estornar': 'Estornar lançamentos', 'tesouraria:homologar': 'Homologar prestações',
  'acessos:conceder': 'Conceder acessos', 'acessos:revogar': 'Revogar acessos'
};

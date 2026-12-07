import { TransactionItem } from '../../core/models';

export type PainelPeriodoId = 'atual' | 'anterior' | 'ultimos3' | 'ano' | 'todos' | (string & {});

export interface PeriodoFinanceiro {
  id: PainelPeriodoId;
  tipo: 'mes' | 'intervalo' | 'tudo';
  inicio: string | null;
  fim: string | null;
  competenciaFim: string;
  label: string;
  detalhe: string;
}

export interface TotaisPainel {
  saldoInicial: number;
  entradas: number;
  saidas: number;
  resultadoOperacional: number;
  repassesRecebidos: number;
  repassesEnviados: number;
  repassesLiquidos: number;
  resultadoCaixa: number;
  saldoFinal: number;
  movimentos: number;
}

export interface CategoriaPainel {
  categoria: string;
  total: number;
  participacao: number;
  quantidade: number;
}

export interface MesPainel {
  competencia: string;
  rotulo: string;
  entradas: number;
  saidas: number;
  saldoFinal: number;
  movimentos: number;
}

export interface ConciliacaoPainel {
  total: number;
  conciliados: number;
  pendentes: number;
  percentual: number | null;
  valorPendente: number;
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MESES_EXTENSO = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export function competenciaDeslocada(competencia: string, delta: number): string {
  const ano = Number(competencia.slice(0, 4));
  const mes = Number(competencia.slice(5, 7)) - 1;
  const data = new Date(Date.UTC(ano, mes + delta, 1));
  return `${data.getUTCFullYear()}-${String(data.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function fimDaCompetencia(competencia: string): string {
  const ano = Number(competencia.slice(0, 4));
  const mes = Number(competencia.slice(5, 7));
  const ultimo = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  return `${competencia}-${String(ultimo).padStart(2, '0')}`;
}

export function competenciaLabelCurta(competencia: string): string {
  const mes = Number(competencia.slice(5, 7)) - 1;
  return `${MESES[mes]}/${competencia.slice(0, 4)}`;
}

export function competenciaLabelLonga(competencia: string): string {
  const mes = Number(competencia.slice(5, 7)) - 1;
  return `${MESES_EXTENSO[mes]} de ${competencia.slice(0, 4)}`;
}

function dataLabel(data: string): string {
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

export function resolverPeriodo(id: PainelPeriodoId, hoje: string): PeriodoFinanceiro {
  const atual = hoje.slice(0, 7);
  if (/^\d{4}-\d{2}$/.test(id)) {
    const fimNatural = fimDaCompetencia(id);
    const fim = id === atual && hoje < fimNatural ? hoje : fimNatural;
    return {
      id,
      tipo: 'mes',
      inicio: `${id}-01`,
      fim,
      competenciaFim: id,
      label: competenciaLabelLonga(id),
      detalhe: `${dataLabel(`${id}-01`)} — ${dataLabel(fim)}`
    };
  }
  if (id === 'anterior') {
    const anterior = competenciaDeslocada(atual, -1);
    return resolverPeriodo(anterior, hoje);
  }
  if (id === 'ultimos3') {
    const inicioCompetencia = competenciaDeslocada(atual, -2);
    const inicio = `${inicioCompetencia}-01`;
    const fim = hoje;
    return {
      id,
      tipo: 'intervalo',
      inicio,
      fim,
      competenciaFim: atual,
      label: 'Últimos 3 meses',
      detalhe: `${dataLabel(inicio)} — ${dataLabel(fim)}`
    };
  }
  if (id === 'ano') {
    const ano = atual.slice(0, 4);
    return {
      id,
      tipo: 'intervalo',
      inicio: `${ano}-01-01`,
      fim: hoje,
      competenciaFim: atual,
      label: `Ano de ${ano}`,
      detalhe: `01/01/${ano} — ${dataLabel(hoje)}`
    };
  }
  if (id === 'todos') {
    return {
      id,
      tipo: 'tudo',
      inicio: null,
      fim: null,
      competenciaFim: atual,
      label: 'Todo o histórico',
      detalhe: 'todos os lançamentos disponíveis'
    };
  }
  return {
    id: 'atual',
    tipo: 'mes',
    inicio: `${atual}-01`,
    fim: hoje,
    competenciaFim: atual,
    label: competenciaLabelLonga(atual),
    detalhe: `${dataLabel(`${atual}-01`)} — ${dataLabel(hoje)}`
  };
}

export function opcoesPeriodoPainel(hoje: string): { label: string; value: PainelPeriodoId }[] {
  return [
    { label: 'Mês atual', value: 'atual' },
    { label: 'Mês anterior', value: 'anterior' },
    { label: 'Últimos 3 meses', value: 'ultimos3' },
    { label: `Ano de ${hoje.slice(0, 4)}`, value: 'ano' },
    { label: 'Todo o histórico', value: 'todos' }
  ];
}

export function dentroDoPeriodo(data: string, periodo: PeriodoFinanceiro): boolean {
  return (!periodo.inicio || data >= periodo.inicio) && (!periodo.fim || data <= periodo.fim);
}

function valorAssinado(tx: TransactionItem, incluirInternos: boolean): number {
  if (!incluirInternos && tx.movimentoInterno) return 0;
  return tx.tipo === 'entrada' ? tx.valorCentavos : -tx.valorCentavos;
}

function somar(txs: TransactionItem[], tipo: 'entrada' | 'saida', interno: boolean): number {
  return txs.filter(tx => tx.tipo === tipo && Boolean(tx.movimentoInterno) === interno).reduce((total, tx) => total + tx.valorCentavos, 0);
}

export function calcularTotaisPainel(transactions: TransactionItem[], periodo: PeriodoFinanceiro, incluirInternosNoSaldo: boolean): TotaisPainel {
  const validas = transactions.filter(tx => tx.status !== 'estornado');
  const noPeriodo = validas.filter(tx => dentroDoPeriodo(tx.data, periodo));
  const antes = validas.filter(tx => periodo.inicio !== null && tx.data < periodo.inicio);
  const ateFim = validas.filter(tx => !periodo.fim || tx.data <= periodo.fim);
  const entradas = somar(noPeriodo, 'entrada', false);
  const saidas = somar(noPeriodo, 'saida', false);
  const repassesRecebidos = somar(noPeriodo, 'entrada', true);
  const repassesEnviados = somar(noPeriodo, 'saida', true);
  const repassesLiquidos = repassesRecebidos - repassesEnviados;
  const resultadoOperacional = entradas - saidas;
  const resultadoCaixa = resultadoOperacional + (incluirInternosNoSaldo ? repassesLiquidos : 0);
  const saldoInicial = antes.reduce((total, tx) => total + valorAssinado(tx, incluirInternosNoSaldo), 0);
  const saldoFinal = ateFim.reduce((total, tx) => total + valorAssinado(tx, incluirInternosNoSaldo), 0);
  return { saldoInicial, entradas, saidas, resultadoOperacional, repassesRecebidos, repassesEnviados, repassesLiquidos, resultadoCaixa, saldoFinal, movimentos: noPeriodo.length };
}

export function categoriasPainel(transactions: TransactionItem[], periodo: PeriodoFinanceiro, tipo: 'entrada' | 'saida'): CategoriaPainel[] {
  const validas = transactions.filter(tx => tx.status !== 'estornado' && !tx.movimentoInterno && tx.tipo === tipo && dentroDoPeriodo(tx.data, periodo));
  const totalGeral = validas.reduce((total, tx) => total + tx.valorCentavos, 0);
  const agrupado = new Map<string, { total: number; quantidade: number }>();
  for (const tx of validas) {
    const atual = agrupado.get(tx.categoria) ?? { total: 0, quantidade: 0 };
    atual.total += tx.valorCentavos;
    atual.quantidade += 1;
    agrupado.set(tx.categoria, atual);
  }
  return [...agrupado.entries()]
    .map(([categoria, valor]) => ({ categoria, total: valor.total, quantidade: valor.quantidade, participacao: totalGeral === 0 ? 0 : valor.total / totalGeral }))
    .sort((a, b) => b.total - a.total || a.categoria.localeCompare(b.categoria));
}

export function serieMensalPainel(transactions: TransactionItem[], periodo: PeriodoFinanceiro, incluirInternosNoSaldo: boolean): MesPainel[] {
  const validas = transactions.filter(tx => tx.status !== 'estornado');
  const noPeriodo = validas.filter(tx => dentroDoPeriodo(tx.data, periodo));
  const competencias = [...new Set(noPeriodo.map(tx => tx.data.slice(0, 7)))].sort();
  return competencias.map(competencia => {
    const txsMes = noPeriodo.filter(tx => tx.data.startsWith(competencia));
    const fimMes = periodo.fim && periodo.fim < fimDaCompetencia(competencia) ? periodo.fim : fimDaCompetencia(competencia);
    const saldoFinal = validas
      .filter(tx => tx.data <= fimMes)
      .reduce((total, tx) => total + valorAssinado(tx, incluirInternosNoSaldo), 0);
    return {
      competencia,
      rotulo: competenciaLabelCurta(competencia),
      entradas: somar(txsMes, 'entrada', false),
      saidas: somar(txsMes, 'saida', false),
      saldoFinal,
      movimentos: txsMes.filter(tx => !tx.movimentoInterno).length
    };
  });
}

export function conciliacaoPainel(transactions: TransactionItem[], periodo: PeriodoFinanceiro): ConciliacaoPainel {
  const elegiveis = transactions.filter(tx => tx.status !== 'estornado' && dentroDoPeriodo(tx.data, periodo));
  const conciliados = elegiveis.filter(tx => tx.status === 'conciliado');
  const pendentes = elegiveis.filter(tx => tx.status === 'pendente');
  return {
    total: elegiveis.length,
    conciliados: conciliados.length,
    pendentes: pendentes.length,
    percentual: elegiveis.length === 0 ? null : conciliados.length / elegiveis.length,
    valorPendente: pendentes.reduce((total, tx) => total + tx.valorCentavos, 0)
  };
}

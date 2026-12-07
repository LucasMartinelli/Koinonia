import { TransactionItem } from '../../core/models';
import { calcularTotaisPainel, categoriasPainel, conciliacaoPainel, resolverPeriodo, serieMensalPainel } from './painel-financeiro';

function tx(partial: Partial<TransactionItem>): TransactionItem {
  return {
    id: partial.id ?? 'L-1',
    tipo: partial.tipo ?? 'entrada',
    categoria: partial.categoria ?? 'Dízimos e ofertas',
    descricao: partial.descricao ?? 'Lançamento fictício',
    valorCentavos: partial.valorCentavos ?? 10000,
    unidadeId: partial.unidadeId ?? 'cong-vila-constancia',
    data: partial.data ?? '2026-12-01',
    status: partial.status ?? 'conciliado',
    movimentoInterno: partial.movimentoInterno,
    parLancamentoId: partial.parLancamentoId,
    comprovanteNome: partial.comprovanteNome,
    motivoEstorno: partial.motivoEstorno,
    conta: partial.conta
  };
}

const HOJE = '2026-12-03';

describe('painel financeiro — cálculos', () => {
  it('compõe o saldo local com saldo anterior, operação e repasses líquidos', () => {
    const periodo = resolverPeriodo('2026-12', HOJE);
    const itens = [
      tx({ id: 'A', data: '2026-11-20', valorCentavos: 100000 }),
      tx({ id: 'B', data: '2026-11-21', tipo: 'saida', valorCentavos: 20000 }),
      tx({ id: 'C', data: '2026-12-01', valorCentavos: 50000 }),
      tx({ id: 'D', data: '2026-12-02', tipo: 'saida', valorCentavos: 10000 }),
      tx({ id: 'E', data: '2026-12-02', categoria: 'Repasse interno', valorCentavos: 30000, movimentoInterno: true }),
      tx({ id: 'F', data: '2026-12-02', valorCentavos: 99999, status: 'estornado' })
    ];

    const totais = calcularTotaisPainel(itens, periodo, true);

    expect(totais.saldoInicial).toBe(80000);
    expect(totais.entradas).toBe(50000);
    expect(totais.saidas).toBe(10000);
    expect(totais.resultadoOperacional).toBe(40000);
    expect(totais.repassesLiquidos).toBe(30000);
    expect(totais.resultadoCaixa).toBe(70000);
    expect(totais.saldoFinal).toBe(150000);
  });

  it('exclui movimentos internos do saldo consolidado sem apagar seus totais analíticos', () => {
    const periodo = resolverPeriodo('ultimos3', HOJE);
    const itens = [
      tx({ id: 'A', valorCentavos: 50000 }),
      tx({ id: 'B', categoria: 'Repasse interno', valorCentavos: 30000, movimentoInterno: true }),
      tx({ id: 'C', categoria: 'Repasse interno', tipo: 'saida', valorCentavos: 30000, movimentoInterno: true })
    ];

    const totais = calcularTotaisPainel(itens, periodo, false);

    expect(totais.saldoFinal).toBe(50000);
    expect(totais.resultadoCaixa).toBe(50000);
    expect(totais.repassesRecebidos).toBe(30000);
    expect(totais.repassesEnviados).toBe(30000);
  });

  it('agrupa categorias somente com movimentos operacionais válidos', () => {
    const periodo = resolverPeriodo('2026-12', HOJE);
    const itens = [
      tx({ id: 'A', categoria: 'Dízimos e ofertas', valorCentavos: 30000 }),
      tx({ id: 'B', categoria: 'Dízimos e ofertas', valorCentavos: 10000 }),
      tx({ id: 'C', categoria: 'Ofertas destinadas', valorCentavos: 10000 }),
      tx({ id: 'D', categoria: 'Repasse interno', valorCentavos: 90000, movimentoInterno: true }),
      tx({ id: 'E', categoria: 'Dízimos e ofertas', valorCentavos: 90000, status: 'estornado' })
    ];

    const categorias = categoriasPainel(itens, periodo, 'entrada');

    expect(categorias.map(item => item.categoria)).toEqual(['Dízimos e ofertas', 'Ofertas destinadas']);
    expect(categorias[0].total).toBe(40000);
    expect(categorias[0].participacao).toBeCloseTo(.8);
  });

  it('não fabrica percentual de conciliação quando não há lançamentos elegíveis', () => {
    const resumo = conciliacaoPainel([], resolverPeriodo('2026-12', HOJE));
    expect(resumo.total).toBe(0);
    expect(resumo.percentual).toBeNull();
  });

  it('monta a série mensal somente com meses que possuem movimento real', () => {
    const periodo = resolverPeriodo('ultimos3', HOJE);
    const itens = [
      tx({ id: 'A', data: '2026-11-10', valorCentavos: 10000 }),
      tx({ id: 'B', data: '2026-12-01', tipo: 'saida', valorCentavos: 4000 })
    ];

    const serie = serieMensalPainel(itens, periodo, false);

    expect(serie.map(item => item.competencia)).toEqual(['2026-11', '2026-12']);
    expect(serie[0].saldoFinal).toBe(10000);
    expect(serie[1].saldoFinal).toBe(6000);
  });
});

import { Unit } from '../models';

/**
 * Caminhadas na hierarquia de unidades — única implementação, usada tanto pelo
 * contexto de sessão quanto pela camada de dados. As unidades formam uma árvore
 * (ministério → setores → igrejas → pontos de pregação) ligada por parentId.
 */

/** Ids da unidade raiz e de todas as subordinadas, diretas ou não. */
export function subtreeIds(units: readonly Unit[], rootId: string): Set<string> {
  const visible = new Set([rootId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const unit of units) {
      if (unit.parentId && visible.has(unit.parentId) && !visible.has(unit.id)) {
        visible.add(unit.id);
        changed = true;
      }
    }
  }
  return visible;
}

/** Verdadeiro quando ancestorId é a própria unidade ou um ascendente dela. */
export function isSelfOrAncestor(units: readonly Unit[], unitId: string, ancestorId: string): boolean {
  let current: string | undefined = unitId;
  while (current) {
    if (current === ancestorId) return true;
    current = units.find(unit => unit.id === current)?.parentId;
  }
  return false;
}

/** Igreja com rol próprio: apenas igrejas operacionais admitem vínculo de rol. */
export function isRolUnit(units: readonly Unit[], unitId: string): boolean {
  const unit = units.find(item => item.id === unitId);
  return unit?.tipo === 'igreja' && unit.operacional;
}

/** Unidade com livro financeiro próprio: igrejas operacionais — agrupamentos administrativos e pontos de pregação não têm caixa. */
export function isFinancialUnit(units: readonly Unit[], unitId: string): boolean {
  const unit = units.find(item => item.id === unitId);
  return unit?.tipo === 'igreja' && unit.operacional;
}

/** Setor ao qual a unidade pertence, subindo a cadeia de parentesco. */
export function setorDaUnidade(units: readonly Unit[], unitId: string): Unit | undefined {
  let current: string | undefined = unitId;
  while (current) {
    const unit: Unit | undefined = units.find(item => item.id === current);
    if (!unit) return undefined;
    if (unit.tipo === 'setor') return unit;
    current = unit.parentId;
  }
  return undefined;
}

/**
 * Repasses eclesiásticos seguem a hierarquia operacional, nunca laterais entre
 * igrejas irmãs: igreja ↔ sede setorial do próprio setor (nos dois sentidos) e
 * sede setorial ↔ sede do ministério. A sede do ministério acumula a função de
 * sede setorial do setor central, então a regra da função cobre também o topo.
 */
export function repasseValidoEntre(units: readonly Unit[], origemId: string, destinoId: string): boolean {
  if (origemId === destinoId) return false;
  const origem = units.find(item => item.id === origemId);
  const destino = units.find(item => item.id === destinoId);
  if (!origem || !destino) return false;
  if (!isFinancialUnit(units, origemId) || !isFinancialUnit(units, destinoId)) return false;
  const sedeSetorial = (unit: Unit) => unit.funcoes.includes('sede-setorial');
  const sedeMinisterio = (unit: Unit) => unit.funcoes.includes('sede-ministerio');
  const mesmoSetor = setorDaUnidade(units, origemId)?.id === setorDaUnidade(units, destinoId)?.id;
  if (mesmoSetor && sedeSetorial(origem) !== sedeSetorial(destino)) return true;
  return (sedeMinisterio(origem) && sedeSetorial(destino) && !sedeMinisterio(destino))
      || (sedeMinisterio(destino) && sedeSetorial(origem) && !sedeMinisterio(origem));
}

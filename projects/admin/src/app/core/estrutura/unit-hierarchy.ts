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

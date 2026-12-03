import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { UNITS, Unit } from '../../core/models';
import { GestaoDataRepository } from '../../core/data/gestao-data.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';

interface UnitRow {
  unit: Unit;
  depth: number;
  pessoas: number;
  eventos: number;
  lancamentos: number;
  pessoasSubarvore: number;
}

const TIPO_LABEL: Record<Unit['tipo'], string> = {
  ministerio: 'Administração principal',
  setor: 'Setor administrativo',
  campo: 'Campo',
  congregacao: 'Congregação / igreja local',
  'ponto-pregacao': 'Ponto de pregação'
};

function subtreeOf(rootId: string): Set<string> {
  const visible = new Set([rootId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const unit of UNITS) {
      if (unit.parentId && visible.has(unit.parentId) && !visible.has(unit.id)) {
        visible.add(unit.id);
        changed = true;
      }
    }
  }
  return visible;
}

@Component({
  selector: 'app-unidades-page',
  imports: [KoTagComponent],
  template: `
    <div class="page-header"><div><h1>Unidades</h1><p>Hierarquia fictícia que separa administração, setores e igrejas locais — inclusive sedes setoriais operacionais.</p></div></div>
    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>Unidade</th><th>Tipo / funções</th><th>Responsável por nomeação</th><th class="num">Pessoas</th><th class="num">Na subárvore</th><th class="num">Eventos</th><th class="num">Lançamentos</th><th>Recorte atual</th></tr></thead>
        <tbody>
          @for (row of rows(); track row.unit.id) {
            <tr>
              <td><span class="unit-name" [style.padding-left.px]="row.depth * 22">@if (row.depth > 0) { <span class="unit-branch">└</span> }<strong>{{ row.unit.nome }}</strong></span></td>
              <td><ko-tag [value]="tipoLabel(row.unit)" [severity]="row.unit.tipo === 'ministerio' ? 'info' : row.unit.tipo === 'setor' || row.unit.tipo === 'campo' ? 'warn' : 'secondary'" /><br><small class="muted">{{ funcoesLabel(row.unit) }}</small></td>
              <td>{{ leadershipLabel(row.unit.id) }}<br><small class="muted mono">{{ row.unit.codigoInstitucional ?? 'sem código' }}</small></td>
              @if (inScope(row.unit.id)) {
                <td class="num">{{ row.pessoas }}</td>
                <td class="num">{{ row.pessoasSubarvore }}</td>
                <td class="num">{{ row.eventos }}</td>
                <td class="num">{{ row.lancamentos }}</td>
              } @else {
                <td class="num muted">—</td><td class="num muted">—</td><td class="num muted">—</td><td class="num muted">—</td>
              }
              <td>
                @if (row.unit.id === context.unitId()) { <ko-tag value="selecionada" severity="info" /> }
                @else if (inScope(row.unit.id)) { <ko-tag value="visível" severity="success" /> }
                @else { <span class="muted">fora do recorte</span> }
              </td>
            </tr>
          }
        </tbody>
      </table>
      <p class="units-hint muted">A administração consolida a rede; setores agrupam unidades sem confundir o agrupamento com a sede setorial operacional. É esse parentesco que o seletor de unidade do shell usa para filtrar os dados.</p>
    </section>
  `,
  styles: [`
    .unit-name{display:inline-flex;gap:6px;align-items:center;white-space:nowrap}
    .unit-branch{color:var(--color-text-secondary)}
    .units-hint{padding:0 var(--space-4) var(--space-3);margin:0;font-size:12px}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UnidadesPage {
  private readonly data = inject(GestaoDataRepository);
  readonly context = inject(AppContextService);

  readonly rows = computed<UnitRow[]>(() => {
    const result: UnitRow[] = [];
    const walk = (parentId: string | undefined, depth: number) => {
      for (const unit of UNITS.filter(u => u.parentId === parentId)) {
        result.push({
          unit,
          depth,
          pessoas: this.data.people().filter(p => p.unidadeId === unit.id).length,
          pessoasSubarvore: this.data.people().filter(p => subtreeOf(unit.id).has(p.unidadeId)).length,
          eventos: this.data.events().filter(e => e.unidadeId === unit.id).length,
          lancamentos: this.data.transactions().filter(t => t.unidadeId === unit.id).length
        });
        walk(unit.id, depth + 1);
      }
    };
    walk(undefined, 0);
    return result;
  });

  leadershipLabel(unitId: string): string {
    const ativa = this.data.nomeacoes().find(item => item.unidadeId === unitId && !item.fim);
    if (ativa) return `${ativa.pessoa} — ${ativa.funcao}${ativa.interina ? ' (interina)' : ''}`;
    const nominal = UNITS.find(unit => unit.id === unitId)?.responsavel;
    return nominal ? `${nominal} — referência nominal, sem nomeação ativa` : 'sem nomeação ativa fictícia';
  }

  funcoesLabel(unit: Unit): string {
    const labels: Record<string, string> = {
      'administracao-principal': 'administração principal',
      'templo-principal': 'templo principal',
      'sede-setorial': 'sede setorial operacional'
    };
    return unit.funcoes.map(funcao => labels[funcao] ?? funcao).join(' · ') || (unit.operacional ? 'unidade operacional' : 'agrupamento administrativo');
  }

  tipoLabel(unit: Unit): string {
    return TIPO_LABEL[unit.tipo];
  }

  inScope(id: string): boolean {
    return subtreeOf(this.context.unitId()).has(id);
  }
}

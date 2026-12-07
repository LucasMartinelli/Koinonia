import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AcessosRepository } from '../../core/data/acessos.repository';
import { AgendaRepository } from '../../core/data/agenda.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { TesourariaRepository } from '../../core/data/tesouraria.repository';
import { UNITS, Unit } from '../../core/models';
import { AppContextService } from '../../core/context/app-context.service';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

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
  igreja: 'Igreja',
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
  imports: [KoStatusIndicatorComponent, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Unidades" />
    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>Unidade</th><th>Tipo / funções</th><th>Responsável</th><th class="num">Pessoas</th><th class="num">Total na hierarquia</th><th class="num">Eventos</th><th class="num">Lançamentos</th><th>Abrangência</th></tr></thead>
        <tbody>
          @for (row of rows(); track row.unit.id) {
            <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
              <td><span class="unit-name" [style.padding-left.px]="row.depth * 22">@if (row.depth > 0) { <span class="unit-branch">└</span> }<strong>{{ row.unit.nome }}</strong></span></td>
              <td><strong class="unit-type">{{ tipoLabel(row.unit) }}</strong><br><small class="muted">{{ funcoesLabel(row.unit) }}</small></td>
              <td>{{ leadershipLabel(row.unit.id) }}<br><small class="muted meta">{{ row.unit.codigoInstitucional ?? 'sem código' }}</small></td>
              @if (inScope(row.unit.id)) {
                <td class="num">{{ row.pessoas }}</td>
                <td class="num">{{ row.pessoasSubarvore }}</td>
                <td class="num">{{ row.eventos }}</td>
                <td class="num">{{ row.lancamentos }}</td>
              } @else {
                <td class="num muted">—</td><td class="num muted">—</td><td class="num muted">—</td><td class="num muted">—</td>
              }
              <td>
                @if (row.unit.id === context.unitId()) { <ko-status-indicator label="Selecionada" tone="progress" /> }
                @else if (inScope(row.unit.id)) { <ko-status-indicator label="Incluída" tone="neutral" /> }
                @else { <ko-status-indicator label="Fora da abrangência" tone="inactive" /> }
              </td>
            </tr>
          }
        </tbody>
      </table>
      <p class="units-hint muted">A administração consolida a rede; setores agrupam as igrejas vinculadas.</p>
    </section>
  `,
  styles: [`
    .unit-name{display:inline-flex;gap:6px;align-items:center;white-space:nowrap}
    .unit-type{font-size:12px;font-weight:700;color:var(--color-text-primary)}
    .unit-branch{color:var(--color-text-secondary)}
    .units-hint{padding:0 var(--space-4) var(--space-3);margin:0;font-size:12px}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UnidadesPage {
  readonly acessos = inject(AcessosRepository);
  readonly agenda = inject(AgendaRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly tesouraria = inject(TesourariaRepository);
  readonly context = inject(AppContextService);

  readonly rows = computed<UnitRow[]>(() => {
    const result: UnitRow[] = [];
    const walk = (parentId: string | undefined, depth: number) => {
      for (const unit of UNITS.filter(u => u.parentId === parentId)) {
        result.push({
          unit,
          depth,
          pessoas: this.pessoas.people().filter(p => p.unidadeId === unit.id).length,
          pessoasSubarvore: this.pessoas.people().filter(p => subtreeOf(unit.id).has(p.unidadeId)).length,
          eventos: this.agenda.events().filter(e => e.unidadeId === unit.id).length,
          lancamentos: this.tesouraria.transactions().filter(t => t.unidadeId === unit.id).length
        });
        walk(unit.id, depth + 1);
      }
    };
    walk(undefined, 0);
    return result;
  });

  leadershipLabel(unitId: string): string {
    const administrativa = new Set(['secretaria-local', 'tesoureiro-local', 'coordenador-departamento']);
    const ativa = this.acessos.nomeacoes().find(item => item.unidadeId === unitId && !item.fim && administrativa.has(item.tipo));
    if (ativa) return `${ativa.pessoa} — ${ativa.funcao}${ativa.interina ? ' (interina)' : ''}`;
    const nominal = UNITS.find(unit => unit.id === unitId)?.responsavel;
    return nominal ?? 'Sem responsável nomeado';
  }

  funcoesLabel(unit: Unit): string {
    const labels: Record<string, string> = {
      'administracao-principal': 'administração principal',
      'sede-ministerio': 'Sede do Ministério',
      'sede-setorial': 'Sede Setorial'
    };
    return unit.funcoes.map(funcao => labels[funcao] ?? funcao).join(' · ') || (unit.operacional ? 'igreja com rol próprio' : 'agrupamento administrativo');
  }

  tipoLabel(unit: Unit): string {
    return TIPO_LABEL[unit.tipo];
  }

  inScope(id: string): boolean {
    return subtreeOf(this.context.unitId()).has(id);
  }
}

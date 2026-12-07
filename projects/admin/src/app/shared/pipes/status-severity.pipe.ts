import { Pipe, PipeTransform } from '@angular/core';

export type Severity = 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast';

const SEVERITY_POR_STATUS: Record<string, Severity> = {
  aprovada: 'success',
  ativo: 'success',
  emitido: 'success',
  confirmada: 'success',
  conciliado: 'success',
  concluida: 'success',
  homologada: 'success',
  valida: 'success',
  enviada: 'info',
  enviado: 'info',
  recebido: 'success',
  'em-conferencia': 'info',
  estornado: 'secondary',
  devolvida: 'danger',
  devolvido: 'danger',
  substituicao: 'danger',
  invalido: 'danger',
  vencido: 'danger',
  afastado: 'secondary',
  cancelada: 'secondary',
  inativo: 'secondary',
  modelo: 'info',
  revisada: 'info',
};

/** Mapeia o vocabulário de status dos domínios para a severity do ko-tag/p-tag. */
export function statusSeverity(status: string): Severity {
  const chave = status.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return SEVERITY_POR_STATUS[chave] ?? 'warn';
}

@Pipe({ name: 'statusSeverity', standalone: true })
export class StatusSeverityPipe implements PipeTransform {
  transform(status: string): Severity {
    return statusSeverity(status);
  }
}

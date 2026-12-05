import { Pipe, PipeTransform } from '@angular/core';

const FORMATTER = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Converte centavos para reais em texto de apresentação. Recebe o valor inteiro em centavos. */
export function reaisDeCentavos(centavos: number): number {
  return centavos / 100;
}

export function formatarBrlCentavos(centavos: number): string {
  return FORMATTER.format(reaisDeCentavos(centavos));
}

@Pipe({ name: 'brlCentavos', standalone: true })
export class BrlCentavosPipe implements PipeTransform {
  transform(centavos: number | null | undefined): string {
    if (centavos === null || centavos === undefined) return '';
    return formatarBrlCentavos(centavos);
  }
}

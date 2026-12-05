import { Injectable } from '@angular/core';

/** Ponto único de telemetria de erros. Hoje registra no console; a integração externa deve ser ligada aqui. */
@Injectable({ providedIn: 'root' })
export class ErrorReporter {
  capture(error: unknown, contexto: string, referencia?: string): void {
    console.error(`[${contexto}]${referencia ? ` ${referencia}` : ''}`, error);
  }
}

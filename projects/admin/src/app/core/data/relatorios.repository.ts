import { Signal } from '@angular/core';
import { ReportCoverageItem, ReportSubmission } from '../models';

export abstract class RelatoriosRepository {
  /** Peças formais recebidas do nível imediatamente inferior, no recorte autorizado. */
  abstract readonly reportSubmissions: Signal<ReportSubmission[]>;
  /** Completude de envio por igreja operacional do recorte. */
  abstract readonly reportCoverage: Signal<ReportCoverageItem[]>;

  abstract receiveReport(id: string): void;
  abstract concludeReport(id: string): void;
  abstract returnReport(id: string, motivo: string): void;
  abstract canReviewReport(item: ReportSubmission): boolean;
}

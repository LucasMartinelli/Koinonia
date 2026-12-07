import { DatePipe, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
registerLocaleData(localePt, 'pt-BR');
const pipe = new DatePipe('pt-BR');
console.log('2026-12-06 ->', pipe.transform('2026-12-06', 'dd/MM/yyyy'));
console.log('2026-12-01 ->', pipe.transform('2026-12-01', 'dd/MM/yyyy'));

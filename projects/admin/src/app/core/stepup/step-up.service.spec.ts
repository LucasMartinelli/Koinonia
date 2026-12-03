import { TestBed } from '@angular/core/testing';
import { StepUpService } from './step-up.service';

describe('StepUpService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('guarda a ação pendente, executa ao confirmar e descarta ao cancelar', () => {
    const stepup = TestBed.inject(StepUpService);
    let executed = 0;
    stepup.require('Ação sensível fictícia', () => { executed += 1; });
    expect(stepup.pending()?.label).toBe('Ação sensível fictícia');
    expect(executed).toBe(0);

    stepup.confirm();
    expect(executed).toBe(1);
    expect(stepup.pending()).toBeNull();

    stepup.require('Outra ação', () => { executed += 10; });
    stepup.cancel();
    expect(executed).toBe(1);
    expect(stepup.pending()).toBeNull();
  });
});

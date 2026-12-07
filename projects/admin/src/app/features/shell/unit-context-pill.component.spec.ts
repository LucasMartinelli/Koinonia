import { TestBed } from '@angular/core/testing';
import { UnitContextPillComponent } from './unit-context-pill.component';

describe('UnitContextPillComponent', () => {
  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({ imports: [UnitContextPillComponent] }).compileComponents();
  });

  it('apresenta a igreja de vínculo e o setor sem a frase de escopo', () => {
    const fixture = TestBed.createComponent(UnitContextPillComponent);
    fixture.componentInstance.context.setProfile('secretaria:igreja');
    fixture.detectChanges();

    const pill = fixture.nativeElement.querySelector('.unit-context-pill') as HTMLButtonElement;
    expect(pill.textContent).toContain('Igreja de Vila Constância');
    expect(pill.textContent).toContain('Setor 8');
    expect(pill.textContent).not.toContain('Somente esta igreja');
    expect(fixture.nativeElement.querySelector('.unit-context-popover')).toBeNull();
  });

  it('abre o popover com endereço e horários no clique', () => {
    const fixture = TestBed.createComponent(UnitContextPillComponent);
    fixture.componentInstance.context.setProfile('secretaria:igreja');
    fixture.detectChanges();

    const pill = fixture.nativeElement.querySelector('.unit-context-pill') as HTMLButtonElement;
    pill.click();
    fixture.detectChanges();

    const popover = fixture.nativeElement.querySelector('.unit-context-popover') as HTMLElement;
    expect(popover).not.toBeNull();
    expect(popover.textContent).toContain('Setor 8 — Cidade Ademar');
    expect(popover.textContent).toContain('Rua Tomás Teixeira, 443');
    expect(popover.textContent).toContain('Escola bíblica dominical');
    expect(popover.textContent).toContain('Santa Ceia');
    expect(pill.getAttribute('aria-expanded')).toBe('true');
  });
});

import { TestBed } from '@angular/core/testing';
import { AppContextService } from './app-context.service';

describe('AppContextService — sessão simulada', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('começa autenticada, sai, expira e entra com novo perfil', () => {
    const context = TestBed.inject(AppContextService);
    expect(context.session()).toBe('autenticado');

    context.sair();
    expect(context.session()).toBe('anon');

    context.entrar('tesouraria-local');
    expect(context.session()).toBe('autenticado');
    expect(context.profileId()).toBe('tesouraria-local');

    context.expirarSessao();
    expect(context.session()).toBe('expirada');

    context.entrar('admin-instancia');
    expect(context.session()).toBe('autenticado');
  });
});

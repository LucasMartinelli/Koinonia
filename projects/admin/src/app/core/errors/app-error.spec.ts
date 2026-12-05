import { HttpErrorResponse } from '@angular/common/http';
import { firstFieldMessage, isInfrastructureError, normalizeApiError } from './app-error';

describe('normalizeApiError', () => {
  it('normaliza o envelope erro.codigo/mensagem/campos do backend', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: {
        erro: {
          codigo: 'VALIDACAO',
          mensagem: 'Os dados informados não são válidos.',
          campos: { cpf: ['Informe um CPF válido.'] }
        }
      }
    });

    const parsed = normalizeApiError(error);
    expect(parsed.kind).toBe('validation');
    expect(parsed.codigo).toBe('VALIDACAO');
    expect(parsed.message).toBe('Os dados informados não são válidos.');
    expect(parsed.campos['cpf']).toEqual(['Informe um CPF válido.']);
    expect(firstFieldMessage(parsed.campos)).toBe('Informe um CPF válido.');
  });

  it('também aceita envelope em inglês para compatibilidade futura', () => {
    const parsed = normalizeApiError(new HttpErrorResponse({
      status: 422,
      error: { error: { code: 'VALIDATION_ERROR', message: 'Validation failed', details: { nome: 'Required' } } }
    }));

    expect(parsed.kind).toBe('validation');
    expect(parsed.codigo).toBe('VALIDATION_ERROR');
    expect(parsed.campos['nome']).toEqual(['Required']);
  });

  it('classifica rede e servidor como infraestrutura com referência operacional', () => {
    const network = normalizeApiError(new HttpErrorResponse({ status: 0, error: null }));
    const server = normalizeApiError(new HttpErrorResponse({ status: 503, error: { erro: { mensagem: 'Indisponível' } } }));

    expect(network.kind).toBe('network');
    expect(server.kind).toBe('server');
    expect(isInfrastructureError(network)).toBe(true);
    expect(isInfrastructureError(server)).toBe(true);
    expect(network.referencia).toMatch(/^KOI-/);
    expect(server.message).toBe('Indisponível');
  });

  it('usa fallback seguro quando o corpo não traz mensagem de usuário', () => {
    const parsed = normalizeApiError(new HttpErrorResponse({ status: 403, error: null }));
    expect(parsed.kind).toBe('forbidden');
    expect(parsed.message).toBe('Você não tem permissão para executar esta ação.');
    expect(parsed.referencia).toBeUndefined();
  });
});

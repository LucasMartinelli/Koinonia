import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { FeedbackService } from './feedback.service';

describe('FeedbackService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));
  afterEach(() => vi.useRealTimers());

  it('cria toast estruturado e dispensa automaticamente', () => {
    vi.useFakeTimers();
    const feedback = TestBed.inject(FeedbackService);
    const id = feedback.success('Registro salvo.');
    expect(id).toBeDefined();
    expect(feedback.toasts()[0]).toMatchObject({ kind: 'success', title: 'Concluído', message: 'Registro salvo.' });

    vi.advanceTimersByTime(4300);
    expect(feedback.toasts()).toHaveLength(0);
  });

  it('deduplica feedback idêntico dentro da janela configurada', () => {
    vi.useFakeTimers();
    const feedback = TestBed.inject(FeedbackService);
    const first = feedback.error('Falha ao salvar.');
    const duplicate = feedback.error('Falha ao salvar.');
    expect(first).toBeDefined();
    expect(duplicate).toBeUndefined();
    expect(feedback.toasts()).toHaveLength(1);

    vi.advanceTimersByTime(3100);
    expect(feedback.error('Falha ao salvar.')).toBeDefined();
  });

  it('pausa e retoma o fechamento automático', () => {
    vi.useFakeTimers();
    const feedback = TestBed.inject(FeedbackService);
    const id = feedback.success('Registro salvo.')!;
    vi.advanceTimersByTime(2000);
    feedback.pause(id);
    vi.advanceTimersByTime(10000);
    expect(feedback.toasts()).toHaveLength(1);

    feedback.resume(id);
    vi.advanceTimersByTime(2300);
    expect(feedback.toasts()).toHaveLength(0);
  });

  it('apiError prioriza o primeiro erro de campo em validação', () => {
    const feedback = TestBed.inject(FeedbackService);
    const error = new HttpErrorResponse({
      status: 400,
      error: { erro: { codigo: 'VALIDACAO', mensagem: 'Dados inválidos', campos: { cpf: ['Informe um CPF válido.'] } } }
    });

    feedback.apiError(error, 'Não foi possível salvar.');
    expect(feedback.toasts()[0].message).toBe('Informe um CPF válido.');
    expect(feedback.toasts()[0].title).toBe('Revise os dados');
  });

  it('apiError não duplica falha de infraestrutura já tratada pelo interceptor', () => {
    const feedback = TestBed.inject(FeedbackService);
    const result = feedback.apiError(new HttpErrorResponse({ status: 503, error: null }), 'Fallback');
    expect(result).toBeUndefined();
    expect(feedback.toasts()).toHaveLength(0);
  });

  it('mantém toast persistente até ação manual', () => {
    vi.useFakeTimers();
    const feedback = TestBed.inject(FeedbackService);
    const id = feedback.warn('Atenção.', { sticky: true })!;
    vi.advanceTimersByTime(20000);
    expect(feedback.toasts()).toHaveLength(1);
    feedback.dismiss(id);
    expect(feedback.toasts()).toHaveLength(0);
  });
});

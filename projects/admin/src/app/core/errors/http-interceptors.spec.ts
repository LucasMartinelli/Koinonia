import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { FeedbackService } from '../feedback/feedback.service';
import { httpErrorInterceptor, SKIP_ERROR_FEEDBACK } from './http-error.interceptor';
import { httpSuccessInterceptor } from './http-success.interceptor';

describe('interceptors HTTP de feedback', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpSuccessInterceptor, httpErrorInterceptor])),
        provideHttpClientTesting()
      ]
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  function request(method: string, status: number, body: unknown, context = new HttpContext()): void {
    const http = TestBed.inject(HttpClient);
    const testing = TestBed.inject(HttpTestingController);
    http.request(method, '/api/v1/teste', { body: method === 'GET' ? undefined : {}, context }).subscribe({ error: () => undefined });
    testing.expectOne('/api/v1/teste').flush(body as object | null, { status, statusText: 'teste' });
  }

  it('mostra toast global para erro de servidor e propaga o erro original', () => {
    request('POST', 503, { erro: { mensagem: 'Servidor indisponível.' } });
    const toast = TestBed.inject(FeedbackService).toasts()[0];
    expect(toast.kind).toBe('error');
    expect(toast.title).toBe('Falha de comunicação');
    expect(toast.message).toBe('Servidor indisponível.');
    expect(toast.reference).toMatch(/^KOI-/);
  });

  it('não mostra toast global para erro de negócio 4xx', () => {
    request('POST', 422, { erro: { codigo: 'VALIDACAO', mensagem: 'Revise os dados.' } });
    expect(TestBed.inject(FeedbackService).toasts()).toHaveLength(0);
  });

  it('respeita SKIP_ERROR_FEEDBACK para fluxos totalmente contextuais', () => {
    const context = new HttpContext().set(SKIP_ERROR_FEEDBACK, true);
    request('POST', 503, null, context);
    expect(TestBed.inject(FeedbackService).toasts()).toHaveLength(0);
  });

  it('mostra confirmação automática quando a mutação retorna meta.mensagem', () => {
    request('POST', 200, { dados: {}, meta: { mensagem: 'Registro salvo com sucesso.' } });
    const toast = TestBed.inject(FeedbackService).toasts()[0];
    expect(toast.kind).toBe('success');
    expect(toast.message).toBe('Registro salvo com sucesso.');
  });

  it('não transforma respostas de leitura em toast de sucesso', () => {
    request('GET', 200, { dados: [], meta: { mensagem: 'Consulta concluída.' } });
    expect(TestBed.inject(FeedbackService).toasts()).toHaveLength(0);
  });
});

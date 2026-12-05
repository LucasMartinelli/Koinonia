import { HttpErrorResponse } from '@angular/common/http';

export type AppErrorKind = 'network' | 'server' | 'validation' | 'unauthorized' | 'forbidden' | 'not-found' | 'conflict' | 'business' | 'unknown';

export interface AppError {
  kind: AppErrorKind;
  status: number;
  codigo?: string;
  message: string;
  campos: Record<string, string[]>;
  referencia?: string;
  original: unknown;
}

interface ErrorEnvelope {
  erro?: unknown;
  error?: unknown;
  mensagem?: unknown;
  message?: unknown;
  codigo?: unknown;
  code?: unknown;
  campos?: unknown;
  details?: unknown;
  detalhes?: unknown;
}

const FALLBACK_MESSAGE = 'Não foi possível concluir a ação. Tente novamente.';

export function createErrorReference(): string {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `KOI-${Date.now().toString(36).toUpperCase()}-${random}`;
}

export function normalizeApiError(error: unknown, fallback = FALLBACK_MESSAGE): AppError {
  const referencia = createErrorReference();
  if (error instanceof HttpErrorResponse) {
    const body = readBody(error.error);
    const envelopeError = readRecord(body?.erro) ?? readRecord(body?.error) ?? body;
    const codigo = readString(envelopeError?.codigo) ?? readString(envelopeError?.code);
    const backendMessage = readString(envelopeError?.mensagem) ?? readString(envelopeError?.message);
    const campos = normalizeFields(envelopeError?.campos ?? envelopeError?.details ?? envelopeError?.detalhes);
    const kind = kindFromStatus(error.status, codigo);
    return {
      kind,
      status: error.status,
      codigo,
      message: backendMessage || fallbackForKind(kind, fallback),
      campos,
      referencia: kind === 'network' || kind === 'server' ? referencia : undefined,
      original: error
    };
  }

  if (isTimeoutError(error)) {
    return {
      kind: 'network',
      status: 0,
      message: 'A conexão demorou para responder. Verifique sua internet e tente novamente.',
      campos: {},
      referencia,
      original: error
    };
  }

  if (error instanceof Error) {
    return { kind: 'unknown', status: 0, message: fallback, campos: {}, referencia, original: error };
  }

  return { kind: 'unknown', status: 0, message: fallback, campos: {}, referencia, original: error };
}

export function isInfrastructureError(error: AppError): boolean {
  return error.kind === 'network' || error.kind === 'server';
}

export function firstFieldMessage(campos: Record<string, string[]>): string | undefined {
  for (const messages of Object.values(campos)) {
    const first = messages.find(message => message.trim().length > 0);
    if (first) return first;
  }
  return undefined;
}

function kindFromStatus(status: number, codigo?: string): AppErrorKind {
  if (status === 0) return 'network';
  if (status === 400 || status === 422 || codigo === 'VALIDACAO' || codigo === 'VALIDATION_ERROR') return 'validation';
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not-found';
  if (status === 409) return 'conflict';
  if (status >= 500) return 'server';
  if (status >= 400) return 'business';
  return 'unknown';
}

function fallbackForKind(kind: AppErrorKind, fallback: string): string {
  switch (kind) {
    case 'network': return 'Não foi possível comunicar com o servidor. Verifique sua conexão e tente novamente.';
    case 'server': return 'O servidor não conseguiu concluir a ação. Tente novamente em instantes.';
    case 'unauthorized': return 'Sua sessão expirou. Entre novamente para continuar.';
    case 'forbidden': return 'Você não tem permissão para executar esta ação.';
    case 'not-found': return 'O registro solicitado não foi encontrado.';
    case 'conflict': return 'Os dados foram alterados por outra operação. Atualize e tente novamente.';
    default: return fallback;
  }
}

function readBody(value: unknown): ErrorEnvelope | undefined {
  return readRecord(value) as ErrorEnvelope | undefined;
}

function readRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function normalizeFields(value: unknown): Record<string, string[]> {
  const source = readRecord(value);
  if (!source) return {};
  const fields: Record<string, string[]> = {};
  for (const [field, raw] of Object.entries(source)) {
    if (Array.isArray(raw)) {
      const messages = raw.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
      if (messages.length > 0) fields[field] = messages;
    } else if (typeof raw === 'string' && raw.trim().length > 0) {
      fields[field] = [raw.trim()];
    }
  }
  return fields;
}

function isTimeoutError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { name?: unknown }).name === 'TimeoutError';
}

import { Signal } from '@angular/core';
import { AccessGrant, Nomeacao } from '../models';

export abstract class AcessosRepository {
  abstract readonly accesses: Signal<AccessGrant[]>;
  abstract readonly nomeacoes: Signal<Nomeacao[]>;

  abstract grantAccess(input: Pick<AccessGrant, 'pessoaId' | 'papel' | 'unidadeId' | 'abrangencia' | 'vigenciaInicio'> & Partial<Pick<AccessGrant, 'departamentoId' | 'vigenciaFim'>>): void;
  abstract revokeAccess(id: string): void;
}

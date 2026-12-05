import { Signal } from '@angular/core';
import { Person, RolMovement } from '../models';

export abstract class PessoasRepository {
  abstract readonly people: Signal<Person[]>;
  abstract readonly rolMovements: Signal<RolMovement[]>;

  abstract personById(id: string): Person | undefined;
  abstract buscarPessoaPorCpf(cpfDigitos: string): Person | undefined;
  abstract createPerson(input: Pick<Person, 'nome' | 'telefone' | 'papel' | 'unidadeId'> & Partial<Pick<Person, 'vinculo' | 'formaAdmissao' | 'dataAdmissao' | 'codigoLegado' | 'cpf'>>): string | undefined;
  abstract importPeople(rows: Pick<Person, 'nome' | 'telefone' | 'papel' | 'unidadeId'>[]): void;
}

import { Signal } from '@angular/core';
import { Person, RolMovement } from '../models';

export abstract class PessoasRepository {
  abstract readonly people: Signal<Person[]>;
  abstract readonly rolMovements: Signal<RolMovement[]>;

  abstract personById(id: string): Person | undefined;
  abstract buscarPessoaPorCpf(cpfDigitos: string): Person | undefined;
  abstract createPerson(input: Pick<Person, 'nome' | 'unidadeId'> & Partial<Pick<Person, 'telefone' | 'papel' | 'vinculo' | 'formaAdmissao' | 'dataAdmissao' | 'codigoLegado' | 'cpf' | 'email' | 'nascimento' | 'foto'>>): string | undefined;
  abstract updatePerson(id: string, input: Partial<Pick<Person, 'nome' | 'telefone' | 'email' | 'cpf' | 'nascimento' | 'foto' | 'vinculo' | 'dataAdmissao'>>): void;
  abstract importPeople(rows: Pick<Person, 'nome' | 'telefone' | 'papel' | 'unidadeId'>[]): void;
}

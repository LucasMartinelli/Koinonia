import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { GestaoDataRepository } from './core/data/gestao-data.repository';
import { MockDataService } from './core/data/mock-data.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), MockDataService, { provide: GestaoDataRepository, useExisting: MockDataService }]
    }).compileComponents();
  });

  it('creates the shell host', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });
});

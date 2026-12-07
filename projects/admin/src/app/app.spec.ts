import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { provideMockDataRepositories } from './core/data/mock-data.providers';
import { IdentityService } from './core/identity/identity.service';
import { MockIdentityService } from './core/identity/mock-identity.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), ...provideMockDataRepositories(), MockIdentityService, { provide: IdentityService, useExisting: MockIdentityService }]
    }).compileComponents();
  });

  it('creates the shell host', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });
});

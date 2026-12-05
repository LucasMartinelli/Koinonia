import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MockContextDockComponent } from './features/shell/mock-context-dock.component';
import { ToastOutletComponent } from './features/shell/toast-outlet.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MockContextDockComponent, ToastOutletComponent],
  template: '<router-outlet /><app-toast-outlet />@defer (on immediate) { <app-mock-context-dock /> }',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {}

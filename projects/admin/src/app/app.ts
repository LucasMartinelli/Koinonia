import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MockContextDockComponent } from './features/shell/mock-context-dock.component';
import { DemoResetDialogComponent } from './features/shell/demo-reset-dialog.component';
import { ToastOutletComponent } from './features/shell/toast-outlet.component';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MockContextDockComponent, ToastOutletComponent, DemoResetDialogComponent],
  template: `<router-outlet /><app-toast-outlet />
    @if (!production) {
      <app-demo-reset-dialog />@defer (on immediate) { <app-mock-context-dock /> }
    }`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  readonly production = environment.production;
}

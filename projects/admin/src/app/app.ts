import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MockContextDockComponent } from './features/shell/mock-context-dock.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MockContextDockComponent],
  template: '<router-outlet /><app-mock-context-dock />',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {}

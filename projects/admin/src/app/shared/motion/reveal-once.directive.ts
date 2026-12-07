import { AfterViewInit, Directive, ElementRef, inject, input } from '@angular/core';

/**
 * Marca uma superfície para revelação de primeira chegada na sessão.
 * Retornos posteriores à mesma página não repetem coreografia decorativa.
 */
@Directive({ selector: '[koRevealOnce]' })
export class KoRevealOnceDirective implements AfterViewInit {
  readonly key = input.required<string>({ alias: 'koRevealOnce' });
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  ngAfterViewInit(): void {
    if (typeof sessionStorage === 'undefined') return;
    const storageKey = `ko-reveal:${this.key()}`;
    if (sessionStorage.getItem(storageKey)) return;
    this.element.nativeElement.classList.add('ko-reveal-once');
    setTimeout(() => sessionStorage.setItem(storageKey, '1'), 700);
  }
}

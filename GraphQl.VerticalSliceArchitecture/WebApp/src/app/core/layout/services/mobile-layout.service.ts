import { BreakpointObserver } from '@angular/cdk/layout';
import { inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

/** Abaixo do breakpoint `xl` (1280px) o sidebar vira off-canvas, como no TailAdmin. */
@Injectable({
  providedIn: 'root',
})
export class MobileLayoutService {
  private readonly breakpointObserver = inject(BreakpointObserver);

  readonly isMobile = toSignal(
    this.breakpointObserver.observe('(max-width: 1279.98px)').pipe(map((state) => state.matches)),
    { initialValue: this.breakpointObserver.isMatched('(max-width: 1279.98px)') },
  );
}

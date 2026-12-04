import { Signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';

/** Signal que acompanha `source` com atraso — evita uma query por tecla digitada. */
export function debouncedSignal<T>(source: Signal<T>, delay = 400): Signal<T> {
  const debounced = toObservable(source).pipe(debounceTime(delay), distinctUntilChanged());
  return toSignal(debounced, { initialValue: source() });
}

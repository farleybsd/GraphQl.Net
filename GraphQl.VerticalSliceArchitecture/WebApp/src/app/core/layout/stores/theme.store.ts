import { computed, DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';

/**
 * Tema claro/escuro. A classe `.dark` no <html> ativa o variant `dark:` do Tailwind
 * e o `color-scheme: dark` do tema do Angular Material.
 */
@Injectable({
  providedIn: 'root',
})
export class ThemeStore {
  private readonly document = inject(DOCUMENT);
  private readonly state = signal<Theme>(this.initialTheme());

  readonly theme = computed(() => this.state());
  readonly isDark = computed(() => this.state() === 'dark');

  constructor() {
    effect(() => {
      const theme = this.state();
      this.document.documentElement.classList.toggle('dark', theme === 'dark');
      localStorage.setItem(STORAGE_KEY, theme);
    });
  }

  toggle() {
    this.state.update((theme) => (theme === 'light' ? 'dark' : 'light'));
  }

  private initialTheme(): Theme {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    return this.document.defaultView?.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}

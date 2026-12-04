import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import ptBr from '@angular/common/locales/pt';
import { inject, LOCALE_ID, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS, MatFormFieldDefaultOptions } from '@angular/material/form-field';
import { MatIconRegistry } from '@angular/material/icon';
import { MAT_SNACK_BAR_DEFAULT_OPTIONS, MatSnackBarConfig } from '@angular/material/snack-bar';
import { httpErrorInterceptor } from './graphql/interceptors/http-error-interceptor';
import { ThemeStore } from './layout/stores/theme.store';

registerLocaleData(ptBr);

export function provideCore() {
  return makeEnvironmentProviders([
    provideHttpClient(withFetch(), withInterceptors([httpErrorInterceptor])),
    provideAppInitializer(() => {
      // <mat-icon> usa a fonte Material Symbols (carregada no index.html).
      inject(MatIconRegistry).setDefaultFontSetClass('material-symbols-outlined');
      // Aplica o tema salvo antes da primeira renderização.
      inject(ThemeStore);
    }),
    {
      provide: MAT_SNACK_BAR_DEFAULT_OPTIONS,
      useValue: {
        horizontalPosition: 'end',
        verticalPosition: 'top',
        duration: 3500,
      } as MatSnackBarConfig,
    },
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: { appearance: 'outline', subscriptSizing: 'dynamic' } as MatFormFieldDefaultOptions,
    },
    { provide: LOCALE_ID, useValue: 'pt-BR' },
  ]);
}

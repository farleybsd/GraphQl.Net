import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Página 404 no estilo do NotFound do TailAdmin. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="relative z-1 flex min-h-screen flex-col items-center justify-center overflow-hidden p-6">
      <div class="mx-auto w-full max-w-[472px] text-center">
        <h1 class="mb-8 text-title-md font-bold text-gray-800 xl:text-title-2xl dark:text-white/90">404</h1>
        <p class="mt-10 mb-6 text-base text-gray-700 sm:text-lg dark:text-gray-400">
          Não encontramos a página que você procura.
        </p>
        <a routerLink="/" class="btn btn-outline px-5 py-3.5">Voltar para o início</a>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundComponent {}

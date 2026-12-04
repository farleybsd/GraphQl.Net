import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { FeedbackService } from '@shared/feedback/services/feedback.service';

function describeHttpError(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'Não foi possível conectar à API GraphQL. Verifique se a WebApi está em execução.';
  }

  // Com Accept application/graphql-response+json o Hot Chocolate responde 4xx com { errors: [...] }.
  const graphQLErrors = (error.error as { errors?: { message: string }[] } | null)?.errors;
  if (graphQLErrors?.length) {
    return graphQLErrors.map((item) => item.message).join('\n');
  }

  return `Erro ${error.status} ao chamar a API.`;
}

export const httpErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const feedbackService = inject(FeedbackService);

  return next(request).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        feedbackService.error(describeHttpError(error));
      }
      return throwError(() => error);
    }),
  );
};

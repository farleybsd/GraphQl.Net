import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root',
})
export class FeedbackService {
  private readonly snackBar = inject(MatSnackBar);

  success(message: string) {
    this.snackBar.open(message, 'Ok', { panelClass: 'snack-bar-success' });
  }

  error(message: string) {
    this.snackBar.open(message, 'Fechar', { panelClass: 'snack-bar-error', duration: 6000 });
  }
}

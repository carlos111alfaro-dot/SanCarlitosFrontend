import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';

@Component({
   selector: 'app-confirmar-dialog',
   standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule

  ],
  templateUrl: './confirmar-dialog.html',
  styleUrl: './confirmar-dialog.css'
})
export class ConfirmarDialog {
    private dialogRef = inject(MatDialogRef<ConfirmarDialog>);

  confirmar(): void {
    this.dialogRef.close(true);
  }

  cancelar(): void {
    this.dialogRef.close(false);
  }

}

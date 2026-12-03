
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';

import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { MatButtonModule } from '@angular/material/button';

interface ConfirmarDialogData {
  titulo: string;
  mensaje: string;
}

@Component({
  selector: 'app-confirmar-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule
  ],
  templateUrl: './confirmar-dialog.html',
  styleUrl: './confirmar-dialog.css'
})
export class ConfirmarDialog {

  private dialogRef = inject(MatDialogRef<ConfirmarDialog>);

  data = inject<ConfirmarDialogData>(MAT_DIALOG_DATA);

  // CONFIRMAR ACCIÓN
  confirmar(): void {
    this.dialogRef.close(true);
  }

  // CANCELAR ACCIÓN
  cancelar(): void {
    this.dialogRef.close(false);
  }
}

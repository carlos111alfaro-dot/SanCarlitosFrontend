
import { CommonModule } from '@angular/common';
import {
  Component,
  Inject,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';

import { Tratamiento } from '../../models/tratamiento';
import { TratamientoService } from '../../service/tratamiento';

interface DialogData {
  consultaId: number;
  motivo: string;
  diagnostico?: string | null;
  mascotaNombre?: string;
}

@Component({
  selector: 'app-tratamientos-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDividerModule
  ],
  templateUrl: './tratamientos-dialog.html',
  styleUrl: './tratamientos-dialog.css'
})
export class TratamientosDialog implements OnInit {

  private tratamientoService = inject(TratamientoService);
  private cdr = inject(ChangeDetectorRef);

  tratamientos: Tratamiento[] = [];

  cargando = false;

  error = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {}

  ngOnInit(): void {
    this.obtenerTratamientos();
  }

  obtenerTratamientos(): void {

    this.cargando = true;
    this.error = false;
    this.tratamientos = [];

    this.tratamientoService
      .obtenerPorConsulta(this.data.consultaId)
      .subscribe({

        next: (respuesta: Tratamiento[]) => {

          console.log('Tratamientos recibidos:', respuesta);

          this.tratamientos = respuesta;

          this.cargando = false;

          this.cdr.detectChanges();

        },

        error: (error) => {

          console.error('Error al obtener tratamientos:', error);

          this.error = true;
          this.cargando = false;

          this.cdr.detectChanges();

        }

      });

  }

}

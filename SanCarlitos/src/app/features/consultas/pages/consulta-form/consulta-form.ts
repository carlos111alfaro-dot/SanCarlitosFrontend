
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA
} from '@angular/material/dialog';

import { MascotasService } from '../../../mascotas/service/mascotas';
import { VeterinariosService } from '../../../veterinarios/service/veterinarios';

import { Consulta } from '../../models/consulta';
import { Mascota } from '../../../mascotas/models/mascota';
import { Veterinario } from '../../../veterinarios/models/veterinario';

@Component({
  selector: 'app-consulta-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './consulta-form.html',
  styleUrl: './consulta-form.css'
})
export class ConsultaForm implements OnInit {

  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<ConsultaForm>);

  private mascotasService = inject(MascotasService);
  private veterinariosService = inject(VeterinariosService);

  consulta = inject<Consulta | null>(MAT_DIALOG_DATA);

  mascotas: Mascota[] = [];
  veterinarios: Veterinario[] = [];

  titulo = 'Registrar consulta';

  formulario = this.fb.group({
    mascotaId: [
      null as number | null,
      Validators.required
    ],
    veterinarioId: [
      null as number | null,
      Validators.required
    ],
    fechaConsulta: [
      '',
      Validators.required
    ],
    motivo: [
      '',
      [
        Validators.required,
        Validators.maxLength(200)
      ]
    ],
    diagnostico: [
      '',
      Validators.maxLength(500)
    ],
    costo: [
      0,
      [
        Validators.required,
        Validators.min(0),
        Validators.max(1000000)
      ]
    ]
  });

  ngOnInit(): void {
  
    this.cargarVeterinarios();

    if (this.consulta) {
      this.titulo = 'Editar consulta';

      this.formulario.patchValue({
        mascotaId: this.consulta.mascotaId,
        veterinarioId: this.consulta.veterinarioId,
        fechaConsulta: this.consulta.fechaConsulta.substring(0, 16),
        motivo: this.consulta.motivo,
        diagnostico: this.consulta.diagnostico ?? '',
        costo: this.consulta.costo
      });
    }
  }

  
  // CARGAR VETERINARIOS
  private cargarVeterinarios(): void {
    this.veterinariosService.listar().subscribe({
      next: (respuesta: Veterinario[]) => {
        this.veterinarios = respuesta;
      },
      error: (error: unknown) => {
        console.error('Error al cargar los veterinarios:', error);
      }
    });
  }

  // GUARDAR CONSULTA
  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const datos = this.formulario.getRawValue();

    this.dialogRef.close({
      ...datos,
      fechaConsulta: datos.fechaConsulta
        ? new Date(datos.fechaConsulta).toISOString()
        : ''
    });
  }

  // CANCELAR
  cancelar(): void {
    this.dialogRef.close();
  }
}


import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA
} from '@angular/material/dialog';
import { Mascota } from '../../models/mascota';

@Component({
  selector: 'app-mascota-form',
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
  templateUrl: './mascota-form.html',
  styleUrl: './mascota-form.css'
})
export class MascotaForm implements OnInit {

  private fb = inject(FormBuilder);

  private dialogRef = inject(MatDialogRef<MascotaForm>);

  mascota = inject<Mascota | null>(MAT_DIALOG_DATA);

  titulo = 'Registrar mascota';

  formulario = this.fb.group({
    nombre: ['', Validators.required],
    especie: ['', Validators.required],
    raza: ['', Validators.required],
    sexo: ['', Validators.required],
    fechaNacimiento: ['', Validators.required],
    propietarioId: [null as number | null, Validators.required]
  });

  ngOnInit(): void {
    if (this.mascota) {
      this.titulo = 'Editar mascota';

      this.formulario.patchValue({
        nombre: this.mascota.nombre,
        especie: this.mascota.especie,
        raza: this.mascota.raza,
        sexo: this.mascota.sexo,
        fechaNacimiento: this.mascota.fechaNacimiento,
        propietarioId: this.mascota.propietarioId
      });
    }
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.dialogRef.close(this.formulario.getRawValue());
  }

  cancelar(): void {
    this.dialogRef.close();
  }

}
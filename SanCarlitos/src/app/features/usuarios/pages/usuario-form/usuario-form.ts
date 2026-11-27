
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA
} from '@angular/material/dialog';

import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { Usuario } from '../../models/usuario';

@Component({
  selector: 'app-usuario-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './usuario-form.html',
  styleUrl: './usuario-form.css'
})
export class UsuarioForm implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<UsuarioForm>);

  usuario = inject<Usuario | null>(MAT_DIALOG_DATA);

  titulo = 'Registrar usuario';

  formulario = this.fb.group({
    nombreUsuario: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100)
      ]
    ],
    correo: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.maxLength(150)
      ]
    ],
    password: [
      '',
      [
        Validators.minLength(8),
        Validators.maxLength(100)
      ]
    ]
  });

  ngOnInit(): void {
    if (this.usuario) {
      this.titulo = 'Editar usuario';

      // Admite propiedades en mayúscula inicial o minúscula.
      const datos = this.usuario as Usuario & {
        nombreUsuario?: string;
        correo?: string;
      };

      this.formulario.patchValue({
        nombreUsuario:
          datos.nombreUsuario ?? datos.NombreUsuario ?? '',
        correo:
          datos.correo ?? datos.Correo ?? '',
        password: ''
      });

      // La contraseña no se modifica al editar.
      this.formulario.controls.password.clearValidators();
      this.formulario.controls.password.updateValueAndValidity();
    } else {
      // La contraseña es obligatoria al registrar.
      this.formulario.controls.password.setValidators([
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(100)
      ]);

      this.formulario.controls.password.updateValueAndValidity();
    }
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const datos = this.formulario.getRawValue();

    if (this.usuario) {
      this.dialogRef.close({
        nombreUsuario: datos.nombreUsuario,
        correo: datos.correo
      });
    } else {
      this.dialogRef.close({
        nombreUsuario: datos.nombreUsuario,
        correo: datos.correo,
        password: datos.password
      });
    }
  }

  cancelar(): void {
    this.dialogRef.close();
  }
}

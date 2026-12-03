
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';

import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA
} from '@angular/material/dialog';

import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';

import { Usuario } from '../../models/usuario';

const contrasenasCoinciden: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const password = control.get('password')?.value;
  const confirmarPassword = control.get('confirmarPassword')?.value;

  // Si ambos están vacíos, no se valida la coincidencia.
  // Esto permite editar sin cambiar la contraseña.
  if (!password && !confirmarPassword) {
    return null;
  }

  return password === confirmarPassword
    ? null
    : { contrasenasNoCoinciden: true };
};

@Component({
  selector: 'app-usuario-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule
  ],
  templateUrl: './usuario-form.html',
  styleUrl: './usuario-form.css'
})
export class UsuarioForm implements OnInit {

  private fb = inject(FormBuilder);

  private dialogRef = inject(MatDialogRef<UsuarioForm>);

  usuario = inject<Usuario | null>(MAT_DIALOG_DATA);

  titulo = 'Registrar usuario';

  mostrarPassword = false;
  mostrarConfirmarPassword = false;

  // Roles disponibles en el formulario.
  // Agrega aquí otros roles que existan en tu backend.
  roles: string[] = [
    'Administrador',
    'Usuario'
  ];

  formulario = this.fb.group(
    {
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

      rol: [
        'Usuario',
        [
          Validators.required,
          Validators.maxLength(50)
        ]
      ],

      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(100)
        ]
      ],

      confirmarPassword: [
        '',
        Validators.required
      ]
    },
    {
      validators: contrasenasCoinciden
    }
  );

  ngOnInit(): void {
    if (this.usuario) {
      this.titulo = 'Editar usuario';

      const datos = this.usuario as Usuario & {
        nombreUsuario?: string;
        NombreUsuario?: string;
        correo?: string;
        Correo?: string;
        rol?: string;
        Rol?: string;
      };

      const rolActual =
        datos.rol ?? datos.Rol ?? 'Usuario';

      // Si el usuario tiene un rol que no está en la lista,
      // se agrega para que aparezca seleccionado al editar.
      if (!this.roles.includes(rolActual)) {
        this.roles = [...this.roles, rolActual];
      }

      this.formulario.patchValue({
        nombreUsuario:
          datos.nombreUsuario ?? datos.NombreUsuario ?? '',

        correo:
          datos.correo ?? datos.Correo ?? '',

        rol: rolActual,

        password: '',
        confirmarPassword: ''
      });

      // La contraseña no se modifica al editar.
      this.formulario.controls.password.clearValidators();

      this.formulario.controls.confirmarPassword.clearValidators();

      this.formulario.controls.password.updateValueAndValidity();

      this.formulario.controls.confirmarPassword.updateValueAndValidity();

    } else {
      // La contraseña es obligatoria al registrar.
      this.formulario.controls.password.setValidators([
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(100)
      ]);

      this.formulario.controls.confirmarPassword.setValidators([
        Validators.required
      ]);

      this.formulario.controls.password.updateValueAndValidity();

      this.formulario.controls.confirmarPassword.updateValueAndValidity();
    }
  }

  // MOSTRAR U OCULTAR CONTRASEÑA
  alternarPassword(): void {
    this.mostrarPassword = !this.mostrarPassword;
  }

  alternarConfirmarPassword(): void {
    this.mostrarConfirmarPassword = !this.mostrarConfirmarPassword;
  }

  // GUARDAR USUARIO
  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const datos = this.formulario.getRawValue();

    const nombreUsuario = datos.nombreUsuario?.trim() ?? '';
    const correo = datos.correo?.trim() ?? '';
    const rol = datos.rol?.trim() ?? '';

    if (!nombreUsuario || !correo || !rol) {
      this.formulario.markAllAsTouched();
      return;
    }

    if (this.usuario) {
      // Al editar, enviar los datos sin cambiar la contraseña.
      this.dialogRef.close({
        nombreUsuario,
        correo,
        rol
      });

      return;
    }

    // Al registrar, enviar también la contraseña.
    this.dialogRef.close({
      nombreUsuario,
      correo,
      password: datos.password,
      rol
    });
  }

  // CANCELAR
  cancelar(): void {
    this.dialogRef.close();
  }
}

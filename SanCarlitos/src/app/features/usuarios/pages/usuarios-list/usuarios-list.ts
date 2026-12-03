
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';

import {
  MatTableDataSource,
  MatTableModule
} from '@angular/material/table';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import {
  MatSnackBar,
  MatSnackBarModule
} from '@angular/material/snack-bar';

import {
  MatDialog,
  MatDialogModule
} from '@angular/material/dialog';

import {
  MatPaginatorModule,
  PageEvent
} from '@angular/material/paginator';

import {
  MatSortModule,
  Sort
} from '@angular/material/sort';

import { MatTooltipModule } from '@angular/material/tooltip';

import { Usuario } from '../../models/usuario';
import { UsuarioCreate } from '../../models/usuario-create';
import { UsuarioQuery } from '../../models/usuario-query';
import { UsuarioUpdape } from '../../models/usuario-updape';

import { UsuarioForm } from '../usuario-form/usuario-form';
import { ConfirmarDialog } from '../confirmar-dialog/confirmar-dialog';

import { UsuariosService } from '../../services/usuario-services';
import { Paginacion } from '../../../../core/models/paginacion';

interface UsuarioVista extends Usuario {
  nombreUsuario: string;
  correo: string;
  rol: string;
  activo: boolean;
  fechaRegistro: Date;
}

@Component({
  selector: 'app-usuarios-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatSortModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatDialogModule
  ],
  templateUrl: './usuarios-list.html',
  styleUrl: './usuarios-list.css'
})
export class UsuariosList implements OnInit {

  private usuarioService = inject(UsuariosService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  columnas: string[] = [
    'id',
    'nombreUsuario',
    'correo',
    'rol',
    'activo',
    'fechaRegistro',
    'acciones'
  ];

  dataSource = new MatTableDataSource<UsuarioVista>([]);

  totalRegistros = 0;
  paginaActual = 0;
  tamanioPagina = 5;

  textoBusqueda = '';

  ordenarPor = 'Id';
  descendente = false;

  ngOnInit(): void {
    this.listar();
  }

  // LISTAR USUARIOS CON BÚSQUEDA, PAGINACIÓN Y ORDENAMIENTO
  listar(): void {

    const consulta: UsuarioQuery = {
      pageNumber: this.paginaActual + 1,
      pageSize: this.tamanioPagina,
      busqueda: this.textoBusqueda.trim() || undefined,
      ordenarPor: this.ordenarPor,
      descendente: this.descendente
    };

    this.usuarioService.listarPaginado(consulta).subscribe({

      next: (respuesta: Paginacion<Usuario>) => {

        this.totalRegistros = respuesta.totalCount ?? 0;

        const totalPaginas = respuesta.totalPages ?? 0;

        // Si la página actual ya no existe, ir a la última disponible.
        if (
          totalPaginas > 0 &&
          this.paginaActual >= totalPaginas
        ) {
          this.paginaActual = totalPaginas - 1;
          this.listar();
          return;
        }

        // Convertir los usuarios al formato que utiliza la tabla.
        this.dataSource.data = (respuesta.items ?? []).map(
          usuario => this.normalizarUsuario(usuario)
        );

        // Si no hay resultados, dejar la tabla vacía.
        if (this.totalRegistros === 0) {
          this.dataSource.data = [];
          this.paginaActual = 0;
        }
      },

      error: error => {
        console.error('Error al cargar usuarios:', error);

        this.mensaje(
          error?.error?.mensaje ??
          error?.error?.message ??
          'Error al cargar los usuarios.'
        );
      }
    });
  }

  // NORMALIZAR LAS PROPIEDADES RECIBIDAS DEL BACKEND
  private normalizarUsuario(usuario: Usuario): UsuarioVista {

    const datos = usuario as Usuario & Record<string, unknown>;

    const nombre =
      datos['nombreUsuario'] ?? datos['NombreUsuario'];

    const correo =
      datos['correo'] ?? datos['Correo'];

    const rol =
      datos['rol'] ?? datos['Rol'];

    const activo =
      datos['activo'] ?? datos['Activo'];

    const fecha =
      datos['fechaRegistro'] ?? datos['FechaRegistro'];

    return {
      ...usuario,

      nombreUsuario: String(nombre ?? ''),
      correo: String(correo ?? ''),
      rol: String(rol ?? ''),

      activo:
        activo === true ||
        activo === 'true' ||
        activo === 1 ||
        activo === '1',

      fechaRegistro: fecha
        ? new Date(String(fecha))
        : new Date(0)
    };
  }

  // BUSCAR POR NOMBRE, CORREO O ROL
  buscar(event: Event): void {

    const elemento = event.target as HTMLInputElement;

    this.textoBusqueda = elemento.value;
    this.paginaActual = 0;

    this.listar();
  }

  // LIMPIAR LA BÚSQUEDA
  limpiarBusqueda(): void {

    this.textoBusqueda = '';
    this.paginaActual = 0;

    this.listar();
  }

  // CAMBIAR PÁGINA O CANTIDAD DE REGISTROS
  cambiarPagina(event: PageEvent): void {

    this.paginaActual = event.pageIndex;
    this.tamanioPagina = event.pageSize;

    this.listar();
  }

  // ORDENAR RESULTADOS
  cambiarOrden(event: Sort): void {

    const columnasPermitidas: Record<string, string> = {
      id: 'Id',
      nombreUsuario: 'NombreUsuario',
      correo: 'Correo',
      rol: 'Rol',
      activo: 'Activo'
    };

    if (event.direction) {
      this.ordenarPor =
        columnasPermitidas[event.active] ?? 'Id';

      this.descendente = event.direction === 'desc';

    } else {
      this.ordenarPor = 'Id';
      this.descendente = false;
    }

    this.paginaActual = 0;

    this.listar();
  }

  // REGISTRAR USUARIO
  nuevo(): void {

    const dialogRef = this.dialog.open(UsuarioForm, {
      width: '500px',
      maxWidth: '95vw',
      disableClose: true,
      data: null
    });

    dialogRef.afterClosed().subscribe(
      (resultado: UsuarioCreate | undefined) => {

        if (!resultado) {
          return;
        }

        this.usuarioService.registrar(resultado).subscribe({

          next: () => {
            this.mensaje('Usuario registrado correctamente.');

            this.paginaActual = 0;
            this.listar();
          },

          error: error => {
            console.error('Error al registrar usuario:', error);

            this.mensaje(
              error?.error?.mensaje ??
              error?.error?.message ??
              'Error al registrar el usuario.'
            );
          }
        });
      }
    );
  }

  // EDITAR USUARIO
  editar(usuario: UsuarioVista): void {

    const dialogRef = this.dialog.open(UsuarioForm, {
      width: '500px',
      maxWidth: '95vw',
      disableClose: true,
      data: usuario
    });

    dialogRef.afterClosed().subscribe(
      (resultado: UsuarioUpdape | undefined) => {

        if (!resultado) {
          return;
        }

        this.usuarioService.actualizar(
          usuario.id,
          resultado
        ).subscribe({

          next: () => {
            this.mensaje('Usuario actualizado correctamente.');
            this.listar();
          },

          error: error => {
            console.error('Error al actualizar usuario:', error);

            this.mensaje(
              error?.error?.mensaje ??
              error?.error?.message ??
              'Error al actualizar el usuario.'
            );
          }
        });
      }
    );
  }

  // ACTIVAR O DESACTIVAR USUARIO
  cambiarEstado(usuario: UsuarioVista): void {

    const nuevoEstado = !usuario.activo;
    const accion = nuevoEstado ? 'activar' : 'desactivar';

    const dialogRef = this.dialog.open(ConfirmarDialog, {
      width: '400px',
      maxWidth: '95vw',
      disableClose: true,
      data: {
        titulo: nuevoEstado
          ? 'Activar usuario'
          : 'Desactivar usuario',

        mensaje: `¿Está seguro de ${accion} al usuario "${usuario.nombreUsuario}"?`
      }
    });

    dialogRef.afterClosed().subscribe(
      (confirmado: boolean | undefined) => {

        if (!confirmado) {
          return;
        }

        this.usuarioService.cambiarEstado(
          usuario.id,
          nuevoEstado
        ).subscribe({

          next: () => {
            this.mensaje(
              nuevoEstado
                ? 'Usuario activado correctamente.'
                : 'Usuario desactivado correctamente.'
            );

            this.listar();
          },

          error: error => {
            console.error(
              'Error al cambiar el estado del usuario:',
              error
            );

            this.mensaje(
              error?.error?.mensaje ??
              error?.error?.message ??
              'No se pudo cambiar el estado del usuario.'
            );
          }
        });
      }
    );
  }

  // ELIMINAR USUARIO
  eliminar(usuario: UsuarioVista): void {

    const dialogRef = this.dialog.open(ConfirmarDialog, {
      width: '400px',
      maxWidth: '95vw',
      disableClose: true,
      data: {
        titulo: 'Eliminar usuario',
        mensaje: `¿Está seguro de eliminar al usuario "${usuario.nombreUsuario}"?`
      }
    });

    dialogRef.afterClosed().subscribe(
      (confirmado: boolean | undefined) => {

        if (!confirmado) {
          return;
        }

        this.usuarioService.eliminar(usuario.id).subscribe({

          next: () => {
            this.mensaje('Usuario eliminado correctamente.');

            // Si se elimina el último registro de la página,
            // regresar a la página anterior.
            if (
              this.paginaActual > 0 &&
              this.dataSource.data.length === 1
            ) {
              this.paginaActual--;
            }

            this.listar();
          },

          error: error => {
            console.error('Error al eliminar usuario:', error);

            this.mensaje(
              error?.error?.mensaje ??
              error?.error?.message ??
              'Error al eliminar el usuario.'
            );
          }
        });
      }
    );
  }

  // MOSTRAR MENSAJES
  private mensaje(texto: string): void {

    this.snackBar.open(texto, 'Cerrar', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }
}

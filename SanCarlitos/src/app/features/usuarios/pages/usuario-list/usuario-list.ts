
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
import { UsuarioUpdate } from '../../models/usuario-updape';

import { UsuarioForm } from '../usuario-form/usuario-form';
import { ConfirmarDialog } from '../confirmar-dialog/confirmar-dialog';

import { UsuariosService } from '../../service/usuarios';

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
  templateUrl: './usuario-list.html',
  styleUrl: './usuario-list.css'
})
export class UsuariosList implements OnInit {

  private usuarioService = inject(UsuariosService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  // COLUMNAS DE LA TABLA
  columnas: string[] = [
    'id',
    'nombreUsuario',
    'correo',
    'rol',
    'activo',
    'fechaRegistro',
    'acciones'
  ];

  dataSource = new MatTableDataSource<Usuario>([]);

  // PAGINACIÓN
  totalRegistros = 0;
  paginaActual = 0;
  tamanioPagina = 10;

  // BÚSQUEDA
  textoBusqueda = '';

  // ORDENAMIENTO
  ordenarPor = 'Id';
  descendente = false;

  ngOnInit(): void {
    this.listar();
  }

  // LISTAR USUARIOS PAGINADOS Y BUSCAR
  listar(): void {

    const consulta: UsuarioQuery = {
      pageNumber: this.paginaActual + 1,
      pageSize: this.tamanioPagina,
      busqueda: this.textoBusqueda.trim() || undefined,
      ordenarPor: this.ordenarPor,
      descendente: this.descendente
    };

    this.usuarioService.listarPaginado(consulta).subscribe({
      next: respuesta => {
        this.dataSource.data = respuesta.items;
        this.totalRegistros = respuesta.totalCount;

        // Actualizar la página si quedó fuera del rango.
        if (
          this.totalRegistros > 0 &&
          this.paginaActual >= respuesta.totalPages
        ) {
          this.paginaActual = Math.max(
            0,
            respuesta.totalPages - 1
          );

          this.listar();
        }
      },
      error: error => {
        console.error('Error al cargar usuarios:', error);
        this.mensaje('Error al cargar los usuarios');
      }
    });
  }

  // BUSCAR POR NOMBRE DE USUARIO O CORREO
  buscar(event: Event): void {

    const valor = (event.target as HTMLInputElement).value;

    this.textoBusqueda = valor;
    this.paginaActual = 0;

    this.listar();
  }

  // CAMBIAR PÁGINA
  cambiarPagina(event: PageEvent): void {

    this.paginaActual = event.pageIndex;
    this.tamanioPagina = event.pageSize;

    this.listar();
  }

  // ORDENAR COLUMNAS
  cambiarOrden(event: Sort): void {

    const columnasPermitidas: Record<string, string> = {
      id: 'Id',
      nombreUsuario: 'NombreUsuario',
      correo: 'Correo',
      rol: 'Rol',
      activo: 'Activo'
    };

    if (event.direction) {
      this.ordenarPor = columnasPermitidas[event.active] ?? 'Id';
      this.descendente = event.direction === 'desc';
    } else {
      this.ordenarPor = 'Id';
      this.descendente = false;
    }

    this.paginaActual = 0;

    this.listar();
  }

  // NUEVO USUARIO
  nuevo(): void {

    const dialogRef = this.dialog.open(UsuarioForm, {
      width: '500px',
      disableClose: true,
      data: null
    });

    dialogRef.afterClosed().subscribe(resultado => {

      if (resultado) {
        const usuario: UsuarioCreate = resultado;

        this.usuarioService.registrar(usuario).subscribe({
          next: () => {
            this.mensaje('Usuario registrado correctamente');

            this.paginaActual = 0;
            this.listar();
          },
          error: error => {
            this.mensaje(
              error.error?.mensaje ??
              'Error al registrar el usuario'
            );
          }
        });
      }
    });
  }

  // EDITAR USUARIO
  editar(usuario: Usuario): void {

    const dialogRef = this.dialog.open(UsuarioForm, {
      width: '500px',
      disableClose: true,
      data: usuario
    });

    dialogRef.afterClosed().subscribe(resultado => {

      if (resultado) {
        const datos: UsuarioUpdate = resultado;

        this.usuarioService.actualizar(
          usuario.id,
          datos
        ).subscribe({
          next: () => {
            this.mensaje('Usuario actualizado correctamente');
            this.listar();
          },
          error: error => {
            this.mensaje(
              error.error?.mensaje ??
              'Error al actualizar el usuario'
            );
          }
        });
      }
    });
  }

  // ELIMINAR USUARIO
  eliminar(usuario: Usuario): void {

    const dialogRef = this.dialog.open(ConfirmarDialog, {
      width: '400px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(confirmado => {

      if (confirmado) {
        this.usuarioService.eliminar(usuario.id).subscribe({
          next: () => {
            this.mensaje('Usuario eliminado correctamente');

            // Volver a la página anterior si se eliminó
            // el último registro de la página actual.
            if (
              this.paginaActual > 0 &&
              this.dataSource.data.length === 1
            ) {
              this.paginaActual--;
            }

            this.listar();
          },
          error: error => {
            this.mensaje(
              error.error?.mensaje ??
              'Error al eliminar el usuario'
            );
          }
        });
      }
    });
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

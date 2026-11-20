
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';

import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Usuario } from '../../models/usuario';
import { UsuarioCreate } from '../../models/usuario-create';

import { UsuarioQuery } from '../../models/usuario-query';

import { UsuarioForm } from '../usuario-form/usuario-form';
import { ConfirmarDialog } from '../confirmar-dialog/confirmar-dialog';
import { UsuariosService } from '../../service/usuarios';
import { UsuarioUpdate } from '../../models/usuario-updape';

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

  columnas = [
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

  // BÚSQUEDA Y ORDENAMIENTO
  textoBusqueda = '';
  ordenarPor = 'Id';
  descendente = false;

  ngOnInit(): void {
    this.listar();
  }

  // LISTAR USUARIOS PAGINADOS
  listar(): void {

    const consulta: UsuarioQuery = {
      pageNumber: this.paginaActual + 1,
      pageSize: this.tamanioPagina,
      nombreUsuario: this.textoBusqueda || undefined,
      correo: this.textoBusqueda || undefined,
      rol: this.textoBusqueda || undefined,
      ordenarPor: this.ordenarPor,
      descendente: this.descendente
    };

    this.usuarioService.listarPaginado(consulta).subscribe({
      next: respuesta => {
        this.dataSource.data = respuesta.items;
        this.totalRegistros = respuesta.totalCount;
      },
      error: () => {
        this.mensaje('Error al cargar los usuarios');
      }
    });
  }

  // BUSCAR
  buscar(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;

    this.textoBusqueda = valor.trim();
    this.paginaActual = 0;

    this.listar();
  }

  // CAMBIAR PÁGINA
  cambiarPagina(event: PageEvent): void {
    this.paginaActual = event.pageIndex;
    this.tamanioPagina = event.pageSize;

    this.listar();
  }

  // ORDENAR
  cambiarOrden(event: Sort): void {

    if (event.direction) {
      this.ordenarPor = event.active;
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
            this.listar();
          },
          error: error => {
            this.mensaje(
              error.error?.mensaje ?? 'Error al registrar el usuario'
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

        this.usuarioService.actualizar(usuario.id, datos).subscribe({
          next: () => {
            this.mensaje('Usuario actualizado correctamente');
            this.listar();
          },
          error: error => {
            this.mensaje(
              error.error?.mensaje ?? 'Error al actualizar el usuario'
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
            this.listar();
          },
          error: error => {
            this.mensaje(
              error.error?.mensaje ?? 'Error al eliminar el usuario'
            );
          }
        });
      }
    });
  }

  // MENSAJES
  private mensaje(texto: string): void {
    this.snackBar.open(texto, 'Cerrar', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }
}

import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';

import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { PropietariosService } from '../../service/propietarios';
import { Propietario } from '../../models/propietario';
import { PropietarioCreate } from '../../models/propietario-create';
import { PropietarioQuery } from '../../models/propietario-query';
import { PropietarioForm } from '../propietario-form/propietario-form';
import { ConfirmarDialog } from '../confirmar-dialog/confirmar-dialog';

@Component({
  selector: 'app-propietarios',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatSortModule,
    MatSnackBarModule,
    MatTooltipModule
  ],
  templateUrl: './propietarios-list.html',
  styleUrl: './propietarios-list.css'
})
export class Propietarios implements OnInit {

  private propietariosService = inject(PropietariosService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  columnas: string[] = [
    'id',
    'nombre',
    'apellido',
    'celular',
    'direccion',
    'correo',
    'acciones'
  ];

  dataSource = new MatTableDataSource<Propietario>([]);

  totalRegistros = 0;
  paginaActual = 0;
  tamanioPagina = 10;

  textoBusqueda = '';
  ordenarPor = 'Id';
  descendente = false;

  ngOnInit(): void {
    this.listar();
  }

  // LISTAR PROPIETARIOS CON PAGINACIÓN Y BÚSQUEDA GENERAL
  listar(): void {
    const texto = this.textoBusqueda.trim();

    const consulta: PropietarioQuery = {
      pageNumber: this.paginaActual + 1,
      pageSize: this.tamanioPagina,

      // Enviar el mismo texto para activar la búsqueda general.
      nombre: texto || undefined,
      apellido: texto || undefined,
      celular: texto || undefined,

      ordenarPor: this.ordenarPor,
      descendente: this.descendente
    };

    this.propietariosService.listarPaginado(consulta).subscribe({
      next: (respuesta) => {
        this.dataSource.data = respuesta.items;
        this.totalRegistros = respuesta.totalCount;
        this.paginaActual = respuesta.pageNumber - 1;
        this.tamanioPagina = respuesta.pageSize;
      },
      error: (error) => {
        console.error('Error al cargar propietarios:', error);
        this.mensaje('Error al cargar los propietarios');
      }
    });
  }

  // BUSCAR POR NOMBRE, APELLIDO O CELULAR
  buscar(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.textoBusqueda = input.value;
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
    if (!event.direction) {
      this.ordenarPor = 'Id';
      this.descendente = false;
    } else {
      this.ordenarPor =
        event.active.charAt(0).toUpperCase() + event.active.slice(1);

      this.descendente = event.direction === 'desc';
    }

    this.paginaActual = 0;
    this.listar();
  }

  // NUEVO PROPIETARIO
  nuevo(): void {
    const dialogRef = this.dialog.open(PropietarioForm, {
      width: '550px',
      disableClose: true,
      data: null
    });

    dialogRef.afterClosed().subscribe(resultado => {
      if (resultado) {
        const nuevo: PropietarioCreate = resultado;

        this.propietariosService.registrar(nuevo).subscribe({
          next: () => {
            this.mensaje('Propietario registrado correctamente');
            this.paginaActual = 0;
            this.listar();
          },
          error: (error) => {
            console.error('Error al registrar propietario:', error);
            this.mensaje('Error al registrar el propietario');
          }
        });
      }
    });
  }

  // EDITAR PROPIETARIO
  editar(propietario: Propietario): void {
    const dialogRef = this.dialog.open(PropietarioForm, {
      width: '550px',
      disableClose: true,
      data: propietario
    });

    dialogRef.afterClosed().subscribe(resultado => {
      if (resultado) {
        const actualizado: PropietarioCreate = resultado;

        this.propietariosService.actualizar(
          propietario.id,
          actualizado
        ).subscribe({
          next: () => {
            this.mensaje('Propietario actualizado correctamente');
            this.listar();
          },
          error: (error) => {
            console.error('Error al actualizar propietario:', error);
            this.mensaje('Error al actualizar el propietario');
          }
        });
      }
    });
  }

  // ELIMINAR PROPIETARIO
  eliminar(propietario: Propietario): void {
    const dialogRef = this.dialog.open(ConfirmarDialog, {
      width: '400px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.propietariosService.eliminar(propietario.id).subscribe({
          next: () => {
            this.mensaje('Propietario eliminado correctamente');

            if (
              this.dataSource.data.length === 1 &&
              this.paginaActual > 0
            ) {
              this.paginaActual--;
            }

            this.listar();
          },
          error: (error) => {
            console.error('Error al eliminar propietario:', error);

            const mensajeError =
              error.error?.mensaje ||
              error.error?.message ||
              error.error?.title ||
              'Error al eliminar el propietario';

            this.mensaje(mensajeError);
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
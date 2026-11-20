
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';

import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import {
  MatPaginatorModule,
  PageEvent
} from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';

import { MascotasService } from '../../service/mascotas';
import { Mascota } from '../../models/mascota';
import { MascotaQuery } from '../../models/mascota-query';
import { MascotaForm } from '../mascota-form/mascota-form';
import { ConfirmarDialog } from '../confirmar-dialog/confirmar-dialog';

@Component({
  selector: 'app-mascotas-list',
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
  templateUrl: './mascotas-list.html',
  styleUrl: './mascotas-list.css'
})
export class MascotasList implements OnInit {

  private mascotaService = inject(MascotasService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  columnas: string[] = [
    'id',
    'nombre',
    'especie',
    'raza',
    'sexo',
    'fechaNacimiento',
    'propietarioId',
    'acciones'
  ];

  dataSource = new MatTableDataSource<Mascota>([]);

  // CONFIGURACIÓN DE PAGINACIÓN
  totalRegistros = 0;
  paginaActual = 0;
  tamanioPagina = 10;

  ngOnInit(): void {
    this.listar();
  }

  // LISTAR MASCOTAS PAGINADAS
  listar(): void {

    const consulta: MascotaQuery = {
      pageNumber: this.paginaActual + 1,
      pageSize: this.tamanioPagina
    };

    this.mascotaService.listarPaginado(consulta).subscribe({
      next: (respuesta) => {
        this.dataSource.data = respuesta.items;
        this.totalRegistros = respuesta.totalCount;
        this.paginaActual = respuesta.pageNumber - 1;
        this.tamanioPagina = respuesta.pageSize;
      },
      error: () => {
        this.mensaje('Error al cargar las mascotas');
      }
    });
  }

  // CAMBIAR DE PÁGINA O TAMAÑO
  cambiarPagina(event: PageEvent): void {
    this.paginaActual = event.pageIndex;
    this.tamanioPagina = event.pageSize;
    this.listar();
  }

  // BUSCAR EN LOS REGISTROS CARGADOS
  buscar(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.dataSource.filter = valor.trim().toLowerCase();
  }

  // NUEVA MASCOTA
  nuevo(): void {
    const dialogRef = this.dialog.open(MascotaForm, {
      width: '550px',
      disableClose: true,
      data: null
    });

    dialogRef.afterClosed().subscribe(resultado => {
      if (resultado) {
        this.mascotaService.registrar(resultado).subscribe({
          next: () => {
            this.mensaje('Mascota registrada correctamente');
            this.paginaActual = 0;
            this.listar();
          },
          error: () => {
            this.mensaje('Error al registrar la mascota');
          }
        });
      }
    });
  }

  // EDITAR MASCOTA
  editar(mascota: Mascota): void {
    const dialogRef = this.dialog.open(MascotaForm, {
      width: '550px',
      disableClose: true,
      data: mascota
    });

    dialogRef.afterClosed().subscribe(resultado => {
      if (resultado) {
        this.mascotaService.actualizar(
          mascota.id,
          resultado
        ).subscribe({
          next: () => {
            this.mensaje('Mascota actualizada correctamente');
            this.listar();
          },
          error: () => {
            this.mensaje('Error al actualizar la mascota');
          }
        });
      }
    });
  }

  // ELIMINAR MASCOTA
  eliminar(mascota: Mascota): void {

  const dialogRef = this.dialog.open(ConfirmarDialog, {
    width: '400px',
    disableClose: true
  });

  dialogRef.afterClosed().subscribe(confirmado => {

    if (confirmado) {

      this.mascotaService.eliminar(mascota.id).subscribe({

        next: () => {
          this.mensaje('Mascota eliminada correctamente');
          this.listar();
        },

        error: (error) => {
          console.error('Error al eliminar mascota:', error);

          const mensajeError =
            error.error?.mensaje ||
            error.error?.message ||
            error.error?.title ||
            'No se pudo eliminar la mascota';

          this.mensaje(mensajeError);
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

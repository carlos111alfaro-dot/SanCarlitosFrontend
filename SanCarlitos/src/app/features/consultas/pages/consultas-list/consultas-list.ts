
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Consulta } from '../../models/consulta';
import { ConsultaCreate } from '../../models/consulta-create';
import { ConsultasService } from '../../service/consultas';
import { ConsultaForm } from '../consulta-form/consulta-form';
import { ConfirmarDialog } from '../confirmar-dialog/confirmar-dialog';

@Component({
  selector: 'app-consultas-list',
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
  templateUrl: './consultas-list.html',
  styleUrl: './consultas-list.css'
})
export class ConsultasList implements OnInit {

  private consultaService = inject(ConsultasService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  columnas: string[] = [
    'id',
    'mascotaNombre',
    'veterinarioNombre',
    'fechaConsulta',
    'motivo',
    'diagnostico',
    'costo',
    'acciones'
  ];

  dataSource = new MatTableDataSource<Consulta>([]);

  ngOnInit(): void {
    this.listar();
  }

  // LISTAR CONSULTAS
  listar(): void {
    this.consultaService.listar().subscribe({
      next: (respuesta) => {
        this.dataSource.data = respuesta;
      },
      error: () => {
        this.mensaje('Error al cargar las consultas');
      }
    });
  }

  // BUSCAR CONSULTAS
  buscar(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.dataSource.filter = valor.trim().toLowerCase();
  }

  // REGISTRAR CONSULTA
  nuevo(): void {
    const dialogRef = this.dialog.open(ConsultaForm, {
      width: '600px',
      disableClose: true,
      data: null
    });

    dialogRef.afterClosed().subscribe(resultado => {
      if (resultado) {
        const consulta: ConsultaCreate = resultado;

        this.consultaService.registrar(consulta).subscribe({
          next: () => {
            this.mensaje('Consulta registrada correctamente');
            this.listar();
          },
          error: (error) => {
            this.mensaje(
              error.error?.mensaje ?? 'Error al registrar la consulta'
            );
          }
        });
      }
    });
  }

  // EDITAR CONSULTA
  editar(consulta: Consulta): void {
    const dialogRef = this.dialog.open(ConsultaForm, {
      width: '600px',
      disableClose: true,
      data: consulta
    });

    dialogRef.afterClosed().subscribe(resultado => {
      if (resultado) {
        const datos: ConsultaCreate = resultado;

        this.consultaService.actualizar(consulta.id, datos).subscribe({
          next: () => {
            this.mensaje('Consulta actualizada correctamente');
            this.listar();
          },
          error: (error) => {
            this.mensaje(
              error.error?.mensaje ?? 'Error al actualizar la consulta'
            );
          }
        });
      }
    });
  }

  // ELIMINAR CONSULTA
  eliminar(consulta: Consulta): void {
    const dialogRef = this.dialog.open(ConfirmarDialog, {
      width: '400px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.consultaService.eliminar(consulta.id).subscribe({
          next: () => {
            this.mensaje('Consulta eliminada correctamente');
            this.listar();
          },
          error: (error) => {
            this.mensaje(
              error.error?.mensaje ?? 'Error al eliminar la consulta'
            );
          }
        });
      }
    });
  }

  private mensaje(texto: string): void {
    this.snackBar.open(texto, 'Cerrar', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }
}

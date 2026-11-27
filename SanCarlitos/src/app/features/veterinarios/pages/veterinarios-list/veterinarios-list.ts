
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import {
  MatPaginatorModule,
  PageEvent
} from '@angular/material/paginator';
import {
  MatSnackBar,
  MatSnackBarModule
} from '@angular/material/snack-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import {
  MatTableDataSource,
  MatTableModule
} from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { VeterinariosService } from '../../service/veterinarios';
import { Veterinario } from '../../models/veterinario';
import { VeterinarioCreate } from '../../models/veterinario-create';
import { VeterinariosQuery } from '../../models/veterinarios-query';
import { VeterinarioForm } from '../veterinario-form/veterinario-form';
import { ConfirmarDialog } from '../confirmar-dialog/confirmar-dialog';

@Component({
  selector: 'app-veterinarios',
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
  templateUrl: './veterinarios-list.html',
  styleUrl: './veterinarios-list.css'
})
export class Veterinarios implements OnInit {

  private veterinariosService = inject(VeterinariosService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  columnas: string[] = [
    'id',
    'nombre',
    'apellido',
    'especialidad',
    'celular',
    'matriculaProfesional',
    'acciones'
  ];

  dataSource = new MatTableDataSource<Veterinario>([]);

  totalRegistros = 0;
  paginaActual = 0;
  tamanioPagina = 10;

  textoBusqueda = '';
  ordenarPor = 'Id';
  descendente = false;

  ngOnInit(): void {
    this.listar();
  }

  listar(): void {
    const texto = this.textoBusqueda.trim();

    const consulta: VeterinariosQuery = {
      pageNumber: this.paginaActual + 1,
      pageSize: this.tamanioPagina,
      nombre: texto || undefined,
      apellido: texto || undefined,
      especialidad: texto || undefined,
      matriculaProfesional: texto || undefined,
      ordenarPor: this.ordenarPor,
      descendente: this.descendente
    };

    this.veterinariosService.listarPaginado(consulta).subscribe({
      next: (respuesta) => {
        this.dataSource.data = respuesta.items;
        this.totalRegistros = respuesta.totalCount;
      },
      error: (error) => {
        console.error('Error al listar veterinarios:', error);
        this.mensaje('Error al cargar los veterinarios');
      }
    });
  }

  buscar(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.textoBusqueda = input.value;
    this.paginaActual = 0;

    this.listar();
  }

  cambiarPagina(event: PageEvent): void {
    this.paginaActual = event.pageIndex;
    this.tamanioPagina = event.pageSize;

    this.listar();
  }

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

  nuevo(): void {
    const dialogRef = this.dialog.open(VeterinarioForm, {
      width: '550px',
      disableClose: true,
      data: null
    });

    dialogRef.afterClosed().subscribe((resultado) => {
      if (resultado) {
        const nuevo: VeterinarioCreate = resultado;

        this.veterinariosService.registrar(nuevo).subscribe({
          next: () => {
            this.mensaje('Veterinario registrado correctamente');
            this.listar();
          },
          error: (error) => {
            console.error('Error al registrar veterinario:', error);
            this.mensaje('Error al registrar el veterinario');
          }
        });
      }
    });
  }

  
editar(veterinario: Veterinario): void {
  const dialogRef = this.dialog.open(VeterinarioForm, {
    width: '550px',
    disableClose: true,
    data: veterinario
  });

  dialogRef.afterClosed().subscribe((resultado) => {
    if (!resultado) {
      return;
    }

    const actualizado: VeterinarioCreate = resultado;

    this.veterinariosService
      .actualizar(veterinario.id, actualizado)
      .subscribe({
        next: () => {
          this.mensaje('Veterinario actualizado correctamente');
          this.listar();
        },
        error: (error) => {
          console.error('Error al actualizar veterinario:', error);
          this.mensaje('Error al actualizar el veterinario');
        }
      });
  });
}


  eliminar(veterinario: Veterinario): void {
    const dialogRef = this.dialog.open(ConfirmarDialog, {
      width: '400px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe((confirmado) => {
      if (confirmado) {
        this.veterinariosService.eliminar(veterinario.id).subscribe({
          next: () => {
            this.mensaje('Veterinario eliminado correctamente');
            this.listar();
          },
          error: (error) => {
            console.error('Error al eliminar veterinario:', error);
            this.mensaje('Error al eliminar el veterinario');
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

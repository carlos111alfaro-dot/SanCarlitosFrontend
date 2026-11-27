
import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import {
  MatTableModule,
  MatTableDataSource
} from '@angular/material/table';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

import {
  MatDialog,
  MatDialogModule
} from '@angular/material/dialog';

import {
  MatSnackBar,
  MatSnackBarModule
} from '@angular/material/snack-bar';

import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import {
  MatPaginator,
  MatPaginatorModule,
  PageEvent
} from '@angular/material/paginator';

import { MatTooltipModule } from '@angular/material/tooltip';

import { ConsultasService } from '../../service/consultas';
import { Consulta } from '../../models/consulta';
import { TratamientosDialog } from '../tratamientos-dialog/tratamientos-dialog';
import { ConfirmarConsultaDialog } from '../confirmar-dialog/confirmar-dialog';

@Component({
  selector: 'app-consulta-lista',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatTooltipModule
  ],
  templateUrl: './consultas-list.html',
  styleUrl: './consultas-list.css'
})
export class ConsultaListaComponent
  implements OnInit, AfterViewInit {

  private consultaService = inject(ConsultasService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);

  @ViewChild(MatPaginator)
  paginator!: MatPaginator;

  consultas: Consulta[] = [];

  dataSource = new MatTableDataSource<Consulta>([]);

  cargando = false;
  textoBusqueda = '';

  totalRegistros = 0;
  paginaActual = 0;
  tamanioPagina = 10;

  columnas: string[] = [
    'id',
    'mascota',
    'veterinario',
    'fecha',
    'motivo',
    'diagnostico',
    'costo',
    'acciones'
  ];

  ngOnInit(): void {
    this.configurarBusqueda();
    this.obtenerConsultas();
  }

  ngAfterViewInit(): void {
    this.conectarPaginador();
  }

  private conectarPaginador(): void {
    if (!this.paginator) {
      return;
    }

    this.dataSource.paginator = this.paginator;
    this.actualizarTotal();
  }

  private actualizarTotal(): void {
    this.totalRegistros = this.dataSource.filteredData.length;
  }

  private configurarBusqueda(): void {
    this.dataSource.filterPredicate = (
      consulta: Consulta,
      filtro: string
    ): boolean => {
      const texto = [
        consulta.id,
        consulta.mascotaNombre,
        consulta.veterinarioNombre,
        consulta.fechaConsulta,
        consulta.motivo,
        consulta.diagnostico,
        consulta.costo
      ]
        .map(valor => String(valor ?? ''))
        .join(' ')
        .toLowerCase();

      return texto.includes(filtro);
    };
  }

  obtenerConsultas(): void {
    this.cargando = true;

    this.consultaService.obtenerTodas().subscribe({
      next: (respuesta: any) => {
        let lista: Consulta[] = [];

        if (Array.isArray(respuesta)) {
          lista = respuesta;
        } else if (Array.isArray(respuesta?.$values)) {
          lista = respuesta.$values;
        } else if (Array.isArray(respuesta?.data)) {
          lista = respuesta.data;
        } else if (Array.isArray(respuesta?.datos)) {
          lista = respuesta.datos;
        }

        this.consultas = lista;
        this.dataSource.data = [...lista];

        this.dataSource.filter = this.textoBusqueda
          .trim()
          .toLowerCase();

        this.cargando = false;
        this.cdr.detectChanges();

        this.conectarPaginador();

        if (this.paginator) {
          this.paginator.firstPage();
        }

        this.actualizarTotal();

        if (lista.length === 0) {
          this.snackBar.open(
            'No hay consultas registradas.',
            'Cerrar',
            { duration: 3000 }
          );
        } else {
          this.snackBar.open(
            `Se cargaron ${lista.length} consultas correctamente.`,
            'Cerrar',
            { duration: 2500 }
          );
        }
      },

      error: (error) => {
        console.error('Error al cargar las consultas:', error);

        this.cargando = false;
        this.cdr.detectChanges();

        this.snackBar.open(
          'Error al cargar las consultas. Verifica la API.',
          'Cerrar',
          { duration: 4000 }
        );
      }
    });
  }

  buscar(): void {
    this.dataSource.filter = this.textoBusqueda
      .trim()
      .toLowerCase();

    this.actualizarTotal();

    if (this.paginator) {
      this.paginator.firstPage();
    }

    this.cdr.detectChanges();
  }

  cambiarPagina(event: PageEvent): void {
    this.paginaActual = event.pageIndex;
    this.tamanioPagina = event.pageSize;
  }

  verTratamientos(consulta: Consulta): void {
    console.log('Consulta seleccionada:', consulta);

    this.dialog.open(TratamientosDialog, {
      width: '750px',
      maxWidth: '95vw',
      data: {
        consultaId: consulta.id,
        motivo: consulta.motivo,
        mascotaNombre: consulta.mascotaNombre,
        diagnostico: consulta.diagnostico
      }
    });
  }

  eliminarConsulta(consulta: Consulta): void {
    const dialogRef = this.dialog.open(
      ConfirmarConsultaDialog,
      {
        width: '400px',
        maxWidth: '95vw',
        disableClose: true
      }
    );

    dialogRef.afterClosed().subscribe((confirmado: boolean) => {
      if (confirmado !== true) {
        return;
      }

      this.consultaService.eliminar(consulta.id).subscribe({
        next: () => {
          this.consultas = this.consultas.filter(
            c => c.id !== consulta.id
          );

          this.dataSource.data = [...this.consultas];

          this.dataSource.filter = this.textoBusqueda
            .trim()
            .toLowerCase();

          this.actualizarTotal();

          this.cdr.detectChanges();

          if (this.paginator) {
            const ultimaPaginaValida = Math.max(
              0,
              Math.ceil(
                this.totalRegistros / this.paginator.pageSize
              ) - 1
            );

            if (this.paginator.pageIndex > ultimaPaginaValida) {
              this.paginator.pageIndex = ultimaPaginaValida;
            }

            this.paginaActual = this.paginator.pageIndex;
            this.tamanioPagina = this.paginator.pageSize;
          }

          this.snackBar.open(
            'Consulta eliminada correctamente.',
            'Cerrar',
            { duration: 3000 }
          );
        },

        error: (error) => {
          console.error('Error al eliminar la consulta:', error);

          this.snackBar.open(
            error?.error?.mensaje ||
              'No se pudo eliminar la consulta.',
            'Cerrar',
            { duration: 4000 }
          );
        }
      });
    });
  }
}

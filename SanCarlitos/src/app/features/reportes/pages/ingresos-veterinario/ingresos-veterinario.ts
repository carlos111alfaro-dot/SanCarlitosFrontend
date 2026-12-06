
import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { ReporteIngresosVeterinarios } from '../../models/reporte-ingresos-veterinarios';
import { ReporteService } from '../../service/reporte.service';

@Component({
  selector: 'app-ingresos-veterinario',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ingresos-veterinario.html',
  styleUrl: './ingresos-veterinario.css'
})
export class IngresosVeterinario implements OnInit {

  private reporteService = inject(ReporteService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  fechaInicio = this.obtenerFechaLocal();
  fechaFin = this.obtenerFechaLocal();

  reporte: ReporteIngresosVeterinarios | null = null;

  cargando = false;
  mensajeError = '';

  ngOnInit(): void {
    this.buscar();
  }

  private obtenerFechaLocal(): string {
    const fecha = new Date();

    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
  }

  buscar(): void {
    if (!this.fechaInicio || !this.fechaFin) {
      this.mensajeError =
        'Selecciona la fecha de inicio y la fecha de fin.';

      this.reporte = null;
      this.cdr.detectChanges();
      return;
    }

    if (this.fechaInicio > this.fechaFin) {
      this.mensajeError =
        'La fecha de inicio no puede ser posterior a la fecha de fin.';

      this.reporte = null;
      this.cdr.detectChanges();
      return;
    }

    this.cargando = true;
    this.mensajeError = '';
    this.reporte = null;

    this.reporteService
      .obtenerIngresosVeterinarios(
        this.fechaInicio,
        this.fechaFin
      )
      .pipe(
        finalize(() => {
          this.cargando = false;
          this.cdr.detectChanges();

          console.log(
            'Carga de ingresos finalizada. cargando =',
            this.cargando
          );
        })
      )
      .subscribe({
        next: (resultado: ReporteIngresosVeterinarios) => {
          console.log(
            'Respuesta del reporte de ingresos:',
            resultado
          );

          this.reporte = resultado;

          this.cdr.detectChanges();
        },

        error: (error) => {
          console.error(
            'Error al consultar los ingresos:',
            error
          );

          this.mensajeError =
            error?.error?.mensaje ??
            error?.error?.message ??
            'No se pudo cargar el reporte de ingresos. Verifica la conexión con el servidor.';

          this.cdr.detectChanges();
        }
      });
  }

  volverAReportes(): void {
    this.router.navigate(['/reportes']);
  }

  imprimir(): void {
    if (!this.reporte || this.cargando) {
      return;
    }

    this.cdr.detectChanges();

    window.print();
  }

  formatearImporte(
    importe: number | null | undefined
  ): string {
    return (importe ?? 0).toLocaleString('es-BO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }
}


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

import { ReporteService } from '../../service/reporte.service';
import { AgendaDiaria, VeterinarioAgenda } from '../../models/agenda-diaria';

@Component({
  selector: 'app-agenda-citas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './agenda-citas.html',
  styleUrl: './agenda-citas.css'
})
export class AgendaCitas implements OnInit {

  private reporteService = inject(ReporteService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  fechaSeleccionada = this.obtenerFechaLocal();

  agenda: AgendaDiaria | null = null;
  cargando = false;
  mensajeError = '';

  // Veterinario seleccionado para impresión individual.
  veterinarioImprimir: VeterinarioAgenda | null = null;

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
    if (!this.fechaSeleccionada) {
      this.mensajeError =
        'Selecciona una fecha para consultar la agenda.';
      this.agenda = null;
      return;
    }

    this.cargando = true;
    this.mensajeError = '';
    this.agenda = null;
    this.veterinarioImprimir = null;

    this.reporteService
      .obtenerAgendaDiaria(this.fechaSeleccionada)
      .pipe(
        finalize(() => {
          this.cargando = false;
          this.cdr.detectChanges();

          console.log(
            'Carga finalizada. cargando =',
            this.cargando
          );
        })
      )
      .subscribe({
        next: (resultado: AgendaDiaria) => {
          console.log('Respuesta de la agenda:', resultado);

          // Mostrar únicamente veterinarios con atenciones.
          const veterinariosConConsultas =
            (resultado.veterinarios ?? [])
              .filter(v => (v.atenciones ?? []).length > 0)
              .map(v => ({
                ...v,
                atenciones: v.atenciones ?? []
              }));

          this.agenda = {
            ...resultado,
            veterinarios: veterinariosConConsultas
          };

          this.cdr.detectChanges();
        },

        error: (error) => {
          console.error(
            'Error al consultar la agenda:',
            error
          );

          this.mensajeError =
            error?.error?.mensaje ??
            'No se pudo cargar la agenda. Verifica la conexión con el servidor.';

          this.cdr.detectChanges();
        }
      });
  }

  volverAReportes(): void {
    this.router.navigate(['/reportes']);
  }

  // Imprime la agenda completa.
  imprimir(): void {
    this.veterinarioImprimir = null;

    // Esperar a que Angular actualice la vista.
    this.cdr.detectChanges();

    window.print();
  }

  // Imprime solamente la agenda de un veterinario.
  imprimirVeterinario(veterinario: VeterinarioAgenda): void {
    this.veterinarioImprimir = veterinario;

    // Actualizar la vista antes de abrir la impresión.
    this.cdr.detectChanges();

    window.print();

    // Restaurar la vista normal después de cerrar
    // el diálogo de impresión.
    this.veterinarioImprimir = null;
    this.cdr.detectChanges();
  }
}


import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AgendaDiaria } from '../models/agenda-diaria';
import { ReporteIngresosVeterinarios } from '../models/reporte-ingresos-veterinarios';
import { environment } from '../../../../environments/environmen';

@Injectable({
  providedIn: 'root'
})
export class ReporteService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/reportes`;

  // RF-12: Agenda diaria de atenciones.
  // Se mantiene la lógica existente.
  obtenerAgendaDiaria(fecha?: string): Observable<AgendaDiaria> {
    let params = new HttpParams();

    if (fecha) {
      params = params.set('fecha', fecha);
    }

    return this.http.get<AgendaDiaria>(
      `${this.apiUrl}/agenda-diaria`,
      { params }
    );
  }

  // RF-04: Reporte de ingresos por veterinario.
  obtenerIngresosVeterinarios(
    fechaInicio: string,
    fechaFin: string
  ): Observable<ReporteIngresosVeterinarios> {
    const params = new HttpParams()
      .set('inicio', fechaInicio)
      .set('fin', fechaFin);

    return this.http.get<ReporteIngresosVeterinarios>(
      `${this.apiUrl}/ingresos-veterinarios`,
      { params }
    );
  }
}

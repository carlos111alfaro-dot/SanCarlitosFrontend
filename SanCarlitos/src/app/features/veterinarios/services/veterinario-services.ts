import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environmen';
import { Veterinario } from '../models/veterinario';
import { VeterinarioQuery } from '../models/veterinario-query';
import { Paginacion } from '../../../core/models/paginacion';

@Injectable({
  providedIn: 'root'
})
export class VeterinarioServices {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/veterinarios`;

  listarPaginado(
    consulta: VeterinarioQuery
  ): Observable<Paginacion<Veterinario>> {

    let params = new HttpParams()
      .set('pageNumber', consulta.pageNumber)
      .set('pageSize', consulta.pageSize);

    if (consulta.nombre?.trim()) {
      params = params.set('nombre', consulta.nombre.trim());
    }

    if (consulta.apellido?.trim()) {
      params = params.set('apellido', consulta.apellido.trim());
    }

    if (consulta.especialidad?.trim()) {
      params = params.set('especialidad', consulta.especialidad.trim());
    }

    if (consulta.ordenarPor) {
      params = params.set('ordenarPor', consulta.ordenarPor);
    }

    if (consulta.descendente !== undefined) {
      params = params.set('descendente', consulta.descendente);
    }

    return this.http.get<Paginacion<Veterinario>>(
      `${this.apiUrl}/paginado`,
      { params }
    );
  }

  obtenerPorId(id: number): Observable<Veterinario> {
    return this.http.get<Veterinario>(`${this.apiUrl}/${id}`);
  }

  registrar(
    veterinario: Omit<Veterinario, 'id'>
  ): Observable<Veterinario> {
    return this.http.post<Veterinario>(
      this.apiUrl,
      veterinario
    );
  }

  actualizar(
    id: number,
    veterinario: Omit<Veterinario, 'id'>
  ): Observable<Veterinario> {
    return this.http.put<Veterinario>(
      `${this.apiUrl}/${id}`,
      veterinario
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
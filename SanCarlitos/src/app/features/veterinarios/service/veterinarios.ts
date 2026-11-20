
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Veterinario } from '../models/veterinario';
import { VeterinarioCreate } from '../models/veterinario-create';
import { VeterinariosQuery } from '../models/veterinarios-query';


@Injectable({
  providedIn: 'root'
})
export class VeterinariosService {

  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/veterinarios`;

  // LISTAR VETERINARIOS
  listar(): Observable<Veterinario[]> {
    return this.http.get<Veterinario[]>(this.apiUrl);
  }

  // LISTAR VETERINARIOS PAGINADOS
  listarPaginado(
    consulta: VeterinariosQuery
  ): Observable<PagedResult<Veterinario>> {

    let params = new HttpParams()
      .set('pageNumber', consulta.pageNumber)
      .set('pageSize', consulta.pageSize);

    if (consulta.nombre) {
      params = params.set('nombre', consulta.nombre);
    }

    if (consulta.apellido) {
      params = params.set('apellido', consulta.apellido);
    }

    if (consulta.especialidad) {
      params = params.set('especialidad', consulta.especialidad);
    }

    if (consulta.matriculaProfesional) {
      params = params.set(
        'matriculaProfesional',
        consulta.matriculaProfesional
      );
    }

    if (consulta.ordenarPor) {
      params = params.set('ordenarPor', consulta.ordenarPor);
    }

    if (consulta.descendente !== undefined) {
      params = params.set('descendente', consulta.descendente);
    }

    return this.http.get<PagedResult<Veterinario>>(
      `${this.apiUrl}/paginado`,
      { params }
    );
  }

  // OBTENER VETERINARIO POR ID
  obtenerPorId(id: number): Observable<Veterinario> {
    return this.http.get<Veterinario>(`${this.apiUrl}/${id}`);
  }

  // REGISTRAR VETERINARIO
  registrar(veterinario: VeterinarioCreate): Observable<Veterinario> {
    return this.http.post<Veterinario>(this.apiUrl, veterinario);
  }

  // ACTUALIZAR VETERINARIO
 actualizar(id: number, veterinario: VeterinarioCreate): Observable<void> {
  return this.http.put<void>(`${this.apiUrl}/${id}`, veterinario);
}

  // ELIMINAR VETERINARIO
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

// RESULTADO DE PAGINACIÓN
export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

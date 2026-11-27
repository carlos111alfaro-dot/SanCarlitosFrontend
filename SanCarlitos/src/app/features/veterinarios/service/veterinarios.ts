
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

  listar(): Observable<Veterinario[]> {
    return this.http.get<Veterinario[]>(this.apiUrl);
  }

  listarPaginado(
    consulta: VeterinariosQuery
  ): Observable<PagedResult<Veterinario>> {

    let params = new HttpParams()
      .set('pageNumber', consulta.pageNumber)
      .set('pageSize', consulta.pageSize);

    const texto = (
      consulta.nombre ||
      consulta.apellido ||
      consulta.especialidad ||
      consulta.matriculaProfesional ||
      ''
    ).trim();

    if (texto) {
      params = params
        .set('nombre', texto)
        .set('apellido', texto)
        .set('especialidad', texto)
        .set('matriculaProfesional', texto);
    }

    if (consulta.ordenarPor) {
      params = params.set('ordenarPor', consulta.ordenarPor);
    }

    params = params.set('descendente', consulta.descendente ?? false);

    return this.http.get<PagedResult<Veterinario>>(
      `${this.apiUrl}/paginado`,
      { params }
    );
  }

  obtenerPorId(id: number): Observable<Veterinario> {
    return this.http.get<Veterinario>(`${this.apiUrl}/${id}`);
  }

  registrar(veterinario: VeterinarioCreate): Observable<Veterinario> {
    return this.http.post<Veterinario>(this.apiUrl, veterinario);
  }

  actualizar(
    id: number,
    veterinario: VeterinarioCreate
  ): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/${id}`,
      veterinario
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

export interface PagedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
